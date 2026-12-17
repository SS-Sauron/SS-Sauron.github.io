/**
 * Overview -> Log FIFO sync
 *
 * IMPORTANT:
 * - Keep this script in one central Apps Script project (for example, the Overview spreadsheet project).
 * - Do NOT rely on Overview edits as the trigger because Overview is formula-driven.
 * - Instead, run installAgentEditTriggers() once to create installable edit triggers
 * on each agent spreadsheet listed below, plus one time-based recovery trigger.
 *
 * What this script does:
 * - Watches manual edits in Date, Client Name, Agent, and Notes columns on Jan-Dec tabs in each agent spreadsheet.
 * - Ignores multi-cell pastes, non-month tabs, and rows that are not ready to sync yet.
 * - Reads the edited row's Date, Client Name, Agent, Notes, and sync marker.
 * - Opens the Distribution Log spreadsheet and routes the update to the matching full month tab.
 * - Finds the FIRST row that matches Agent + Date + pending status + blank client name.
 * - Writes the client name there, appends a timestamped note, and marks the source row as synced.
 * - Queues a small row window for recovery so very fast adjacent edits can still be picked up.
 * - Uses ScriptLock so simultaneous agent edits are processed one at a time.
 */

const CONFIG = {
  IS_ACTIVE: false, // 🟢 Set to true to run automatically, 🔴 set to false to pause completely
  HANDLER_FUNCTION: 'syncClientNameToLog',
  RECOVERY_FUNCTION: 'recoverPendingAgentSyncs',
  LOG_SPREADSHEET_ID: 'YOUR_DISTRIBUTION_LOG_SPREADSHEET_ID',

  // Agent spreadsheets that should fire the installable edit trigger.
  AGENT_FILES: {
    'AGENT_SPREADSHEET_ID_1': { agent: 'Agent 1' },
    'AGENT_SPREADSHEET_ID_2': { agent: 'Agent 2' },
    'AGENT_SPREADSHEET_ID_3': { agent: 'Agent 3' },
    'AGENT_SPREADSHEET_ID_4': { agent: 'Agent 4' },
    'AGENT_SPREADSHEET_ID_5': { agent: 'Agent 5' },
    'AGENT_SPREADSHEET_ID_6': { agent: 'Agent 6' }
  },

  SOURCE: {
    HEADER_ROW: 1,
    DATE_COL: 1,    // A
    NAME_COL: 2,    // B
    AGENT_COL: 11,        // K
    NOTES_COL: 16,        // P
    SYNC_MARKER_COL: 17,  // Q
    SYNC_MARKER_HEADER: 'Distribution Log Sync'
  },

  LOG: {
    HEADER_ROW: 1,
    DATE_COL: 1,    // A
    AGENT_COL: 3,   // C
    NAME_COL: 4,    // D
    STATUS_COL: 5,  // E
    NOTES_COL: 7    // G
  },

  ALLOWED_MONTH_TABS: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'],
  FULL_MONTH_TABS: ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'],
  LOCK_TIMEOUT_MS: 30000,
  MAX_RECOVERY_ACTIONS_PER_RUN: 20,
  RECOVERY_ROW_WINDOW: 5,
  RECOVERY_QUEUE_MAX_ATTEMPTS: 5,
  RECOVERY_QUEUE_PROPERTY: 'pendingAgentSyncRecoveryQueue',
  STATUS_PENDING: 'pending',
  STATUS_VOID: 'Void'
};

/**
 * Optimized pattern to catch various spellings/typos of referrals.
 */
const REFERRAL_PATTERN = /\brefe?r{1,2}a?l\b|\breferred?\b|\bref\s?by\b|\bref\.\b/i;

/**
 * Debug mode switch.
 *
 * Set to true when you want extra logs in Apps Script > Executions.
 * Set to false for normal daily use.
 */
const DEBUG = false;

/**
 * Run this ONCE manually after pasting or updating the script in the central Apps Script project.
 */
function installAgentEditTriggers() {
  removeAgentEditTriggers();
  removeRecoveryTrigger();

  Object.keys(CONFIG.AGENT_FILES).forEach(function (spreadsheetId) {
    const agentSpreadsheet = SpreadsheetApp.openById(spreadsheetId);

    ScriptApp.newTrigger(CONFIG.HANDLER_FUNCTION)
      .forSpreadsheet(agentSpreadsheet)
      .onEdit()
      .create();

    console.log('Created edit trigger for spreadsheet: ' + spreadsheetId);
  });

  ScriptApp.newTrigger(CONFIG.RECOVERY_FUNCTION)
    .timeBased()
    .everyMinutes(1)
    .create();

  console.log('Created time-based recovery trigger: ' + CONFIG.RECOVERY_FUNCTION);
}

function debugLog_(label, data) {
  if (!DEBUG) return;
  if (typeof data === 'undefined') {
    console.log(label);
    return;
  }
  console.log(label + ' | ' + JSON.stringify(data));
}

/**
 * Optional helper to clean up existing installable triggers for this project.
 */
function removeAgentEditTriggers() {
  ScriptApp.getProjectTriggers().forEach(function (trigger) {
    if (trigger.getHandlerFunction() === CONFIG.HANDLER_FUNCTION) {
      ScriptApp.deleteTrigger(trigger);
      console.log('Deleted existing trigger for handler: ' + CONFIG.HANDLER_FUNCTION);
    }
  });
}

/**
 * Optional helper to clean up the time-based recovery trigger for this project.
 */
function removeRecoveryTrigger() {
  ScriptApp.getProjectTriggers().forEach(function (trigger) {
    if (trigger.getHandlerFunction() === CONFIG.RECOVERY_FUNCTION) {
      ScriptApp.deleteTrigger(trigger);
      console.log('Deleted existing trigger for handler: ' + CONFIG.RECOVERY_FUNCTION);
    }
  });
}

/**
 * Main installable edit trigger entry point.
 */
function syncClientNameToLog(e) {
  // 1. Check the master switch first
  if (!CONFIG.IS_ACTIVE) {
    console.log('syncClientNameToLog exited: Script is currently deactivated via CONFIG.IS_ACTIVE.');
    return;
  }
  // 2. Existing event validation checks continue below...
  if (!e || !e.range || !e.source) {
    console.log('syncClientNameToLog exited: missing edit event object.');
    return;
  }

  const editedRange = e.range;
  const editedSheet = editedRange.getSheet();
  const editedSheetName = editedSheet.getName();

  if (editedRange.getNumRows() !== 1 || editedRange.getNumColumns() !== 1) {
    console.log('syncClientNameToLog exited: multi-cell edits are ignored.');
    return;
  }

  if (!isAllowedSourceMonthTab_(editedSheetName)) {
    console.log('syncClientNameToLog exited: tab "' + editedSheetName + '" is not a tracked month tab.');
    return;
  }

  if (!isRelevantSourceColumnEdit_(editedRange.getColumn())) {
    console.log('syncClientNameToLog exited: edited column is not tracked for row sync.');
    return;
  }

  if (editedRange.getRow() <= CONFIG.SOURCE.HEADER_ROW) {
    console.log('syncClientNameToLog exited: header row edits are ignored.');
    return;
  }

  const lock = LockService.getScriptLock();

  try {
    lock.waitLock(CONFIG.LOCK_TIMEOUT_MS);
    
    // Flush to ensure all external writes are resolved before our reads begin
    SpreadsheetApp.flush();
    queueRecoveryWindow_(e.source.getId(), editedSheetName, editedRange.getRow());

    if (isClientNameClearEdit_(e)) {
      const voidContext = buildVoidContextFromSourceClear_(e);
      if (voidContext) {
        voidSyncedLogRowFromSourceClear_(voidContext);
      }
      return;
    }

    const syncContext = buildSyncContextFromEdit_(e);

    if (!syncContext) {
      console.log('syncClientNameToLog exited: source row did not pass validation.');
      return;
    }

    const syncResult = writeFirstPendingMatchToLog_(syncContext);
    if (syncResult) {
      markSourceRowSynced_(editedSheet, editedRange.getRow(), syncResult);
    }
  } catch (error) {
    console.error('syncClientNameToLog failed: ' + (error && error.stack ? error.stack : error));
    
    // Notify admin safely, falling back to log if email isn't available
    const adminEmail = Session.getEffectiveUser().getEmail();
    if (adminEmail) {
      MailApp.sendEmail(
        adminEmail,
        'Sync Failed — Distribution Log',
        'syncClientNameToLog failed at ' + new Date() + '\n\n' + error.toString()
      );
    } else {
      console.error('Could not send failure alert: Effective user email is unavailable.');
    }
    throw error;
  } finally {
    // Force write completion before releasing lock to prevent race conditions
    SpreadsheetApp.flush(); 
    if (lock && lock.hasLock()) {
      lock.releaseLock();
    }
  }
}

/**
 * Time-based recovery job that catches ready rows if a fast edit event was skipped.
 */
function recoverPendingAgentSyncs() {
  if (!CONFIG.IS_ACTIVE) {
    console.log('recoverPendingAgentSyncs exited: Script is currently deactivated via CONFIG.IS_ACTIVE.');
    return;
  }

  const lock = LockService.getScriptLock();

  try {
    lock.waitLock(CONFIG.LOCK_TIMEOUT_MS);
    SpreadsheetApp.flush();

    let actionCount = 0;
    const recoveryQueue = getRecoveryQueue_();
    const queueKeys = Object.keys(recoveryQueue);

    if (!queueKeys.length) {
      console.log('recoverPendingAgentSyncs exited: recovery queue is empty.');
      return;
    }

    for (let queueIndex = 0; queueIndex < queueKeys.length; queueIndex += 1) {
      const queueKey = queueKeys[queueIndex];
      const queuedWindow = recoveryQueue[queueKey];

      if (!queuedWindow || !CONFIG.AGENT_FILES[queuedWindow.spreadsheetId]) {
        delete recoveryQueue[queueKey];
        continue;
      }

      const sourceSpreadsheet = SpreadsheetApp.openById(queuedWindow.spreadsheetId);
      const sourceSheet = sourceSpreadsheet.getSheetByName(queuedWindow.sheetName);

      if (!sourceSheet) {
        delete recoveryQueue[queueKey];
        continue;
      }

      actionCount += recoverPendingSourceSheet_(
        sourceSpreadsheet,
        sourceSheet,
        CONFIG.MAX_RECOVERY_ACTIONS_PER_RUN - actionCount,
        queuedWindow.startRow,
        queuedWindow.endRow
      );

      queuedWindow.attempts = Number(queuedWindow.attempts || 0) + 1;

      if (queuedWindow.attempts >= CONFIG.RECOVERY_QUEUE_MAX_ATTEMPTS) {
        delete recoveryQueue[queueKey];
      }

      if (actionCount >= CONFIG.MAX_RECOVERY_ACTIONS_PER_RUN) {
        console.log('recoverPendingAgentSyncs stopped after reaching action limit: ' + actionCount);
        saveRecoveryQueue_(recoveryQueue);
        return;
      }
    }

    saveRecoveryQueue_(recoveryQueue);

    console.log('recoverPendingAgentSyncs completed with action count: ' + actionCount);
  } catch (error) {
    console.error('recoverPendingAgentSyncs failed: ' + (error && error.stack ? error.stack : error));
    throw error;
  } finally {
    SpreadsheetApp.flush();
    if (lock && lock.hasLock()) {
      lock.releaseLock();
    }
  }
}

/**
 * Recovers missed sync or void work for one source month sheet.
 */
function recoverPendingSourceSheet_(sourceSpreadsheet, sourceSheet, remainingActionLimit, startRow, endRow) {
  if (remainingActionLimit <= 0) return 0;

  ensureSourceSyncMarkerColumn_(sourceSheet);

  const lastRow = sourceSheet.getLastRow();
  if (lastRow <= CONFIG.SOURCE.HEADER_ROW) return 0;

  const firstDataRow = Math.max(Number(startRow || CONFIG.SOURCE.HEADER_ROW + 1), CONFIG.SOURCE.HEADER_ROW + 1);
  const lastDataRow = Math.min(Number(endRow || lastRow), lastRow);

  if (firstDataRow > lastDataRow) return 0;

  const rowCount = lastDataRow - firstDataRow + 1;
  const rows = sourceSheet
    .getRange(firstDataRow, 1, rowCount, CONFIG.SOURCE.SYNC_MARKER_COL)
    .getValues();

  let actionCount = 0;

  for (let index = 0; index < rows.length; index += 1) {
    const rowNumber = firstDataRow + index;
    const rowData = rows[index];
    const clientName = cleanText_(rowData[CONFIG.SOURCE.NAME_COL - 1]);
    const syncMarker = cleanText_(rowData[CONFIG.SOURCE.SYNC_MARKER_COL - 1]);

    if (syncMarker && !clientName) {
      const voidContext = buildVoidContextFromSourceClearRow_(sourceSpreadsheet, sourceSheet, rowNumber, syncMarker);
      if (voidContext) {
        voidSyncedLogRowFromSourceClear_(voidContext);
        actionCount += 1;
      }
    } else if (!syncMarker && clientName) {
      const syncContext = buildSyncContextFromSourceRow_(
        sourceSpreadsheet,
        sourceSheet,
        rowNumber,
        rowData,
        'recoverPendingSourceSheet_'
      );

      if (syncContext) {
        const syncResult = writeFirstPendingMatchToLog_(syncContext);
        if (syncResult) {
          markSourceRowSynced_(sourceSheet, rowNumber, syncResult);
          actionCount += 1;
        }
      }
    }

    if (actionCount >= remainingActionLimit) {
      return actionCount;
    }
  }

  return actionCount;
}

/**
 * Queues a small row window for the time-based recovery job.
 */
function queueRecoveryWindow_(spreadsheetId, sheetName, rowNumber) {
  const recoveryQueue = getRecoveryQueue_();
  const queueKey = buildRecoveryQueueKey_(spreadsheetId, sheetName);
  const rowWindow = CONFIG.RECOVERY_ROW_WINDOW;
  const startRow = Math.max(CONFIG.SOURCE.HEADER_ROW + 1, rowNumber - rowWindow);
  const endRow = rowNumber + rowWindow;
  const existingWindow = recoveryQueue[queueKey];

  if (existingWindow) {
    existingWindow.startRow = Math.min(Number(existingWindow.startRow || startRow), startRow);
    existingWindow.endRow = Math.max(Number(existingWindow.endRow || endRow), endRow);
    existingWindow.attempts = 0;
  } else {
    recoveryQueue[queueKey] = {
      spreadsheetId: spreadsheetId,
      sheetName: sheetName,
      startRow: startRow,
      endRow: endRow,
      attempts: 0
    };
  }

  saveRecoveryQueue_(recoveryQueue);
}

/**
 * Loads queued recovery windows from script properties.
 */
function getRecoveryQueue_() {
  const rawQueue = PropertiesService.getScriptProperties().getProperty(CONFIG.RECOVERY_QUEUE_PROPERTY);
  if (!rawQueue) return {};

  try {
    const parsedQueue = JSON.parse(rawQueue);
    return parsedQueue && typeof parsedQueue === 'object' ? parsedQueue : {};
  } catch (error) {
    console.error('getRecoveryQueue_ failed to parse queue; clearing corrupt value: ' + error);
    PropertiesService.getScriptProperties().deleteProperty(CONFIG.RECOVERY_QUEUE_PROPERTY);
    return {};
  }
}

/**
 * Saves queued recovery windows to script properties.
 */
function saveRecoveryQueue_(recoveryQueue) {
  const queueKeys = Object.keys(recoveryQueue || {});
  const scriptProperties = PropertiesService.getScriptProperties();

  if (!queueKeys.length) {
    scriptProperties.deleteProperty(CONFIG.RECOVERY_QUEUE_PROPERTY);
    return;
  }

  scriptProperties.setProperty(CONFIG.RECOVERY_QUEUE_PROPERTY, JSON.stringify(recoveryQueue));
}

/**
 * Builds a stable queue key for one source month tab.
 */
function buildRecoveryQueueKey_(spreadsheetId, sheetName) {
  return spreadsheetId + '|' + sheetName;
}

/**
 * Converts the raw edit event into one validated "sync context" object.
 */
function buildSyncContextFromEdit_(e) {
  const sourceSpreadsheet = e.source;
  const sourceSheet = e.range.getSheet();
  const rowNumber = e.range.getRow();

  ensureSourceSyncMarkerColumn_(sourceSheet);

  // Single batch read to pull columns A through Q in one API call.
  const rowData = sourceSheet.getRange(rowNumber, 1, 1, CONFIG.SOURCE.SYNC_MARKER_COL).getValues()[0];

  return buildSyncContextFromSourceRow_(sourceSpreadsheet, sourceSheet, rowNumber, rowData, 'buildSyncContextFromEdit_');
}

/**
 * Converts source row data into one validated "sync context" object.
 */
function buildSyncContextFromSourceRow_(sourceSpreadsheet, sourceSheet, rowNumber, rowData, logPrefix) {
  const sourceSpreadsheetId = sourceSpreadsheet.getId();
  const configuredAgentFile = CONFIG.AGENT_FILES[sourceSpreadsheetId];
  const sourceTimeZone = sourceSpreadsheet.getSpreadsheetTimeZone() || Session.getScriptTimeZone();
  const prefix = logPrefix || 'buildSyncContextFromSourceRow_';

  if (!configuredAgentFile) {
    console.log(prefix + ' exited: spreadsheet is not in CONFIG.AGENT_FILES.');
    return null;
  }

  const rawDateValue = rowData[CONFIG.SOURCE.DATE_COL - 1];
  const rawClientNameValue = rowData[CONFIG.SOURCE.NAME_COL - 1];
  const rawAgentValue = rowData[CONFIG.SOURCE.AGENT_COL - 1];
  const rawNotesValue = rowData[CONFIG.SOURCE.NOTES_COL - 1];
  const rawSyncMarkerValue = rowData[CONFIG.SOURCE.SYNC_MARKER_COL - 1];

  const clientName = cleanText_(rawClientNameValue);
  const sourceDate = coerceToDate_(rawDateValue);
  const fallbackAgent = configuredAgentFile.agent || '';
  const agentName = cleanText_(rawAgentValue) || fallbackAgent;

  if (hasSourceSyncMarker_(rawSyncMarkerValue)) {
    console.log(prefix + ' exited: source row ' + rowNumber + ' is already marked as synced.');
    return null;
  }

  if (!clientName) {
    console.log(prefix + ' exited: client name is blank after cleaning.');
    return null;
  }

  if (containsReferralKeyword_(rawNotesValue)) {
    console.log(prefix + ' exited: notes contain referral keyword on row ' + rowNumber + '.');
    return null;
  }

  if (!sourceDate) {
    console.log(prefix + ' exited: row date is missing or invalid on row ' + rowNumber + '; waiting for a later row edit.');
    return null;
  }

  if (!agentName) {
    console.log(prefix + ' exited: agent name is missing on row ' + rowNumber + '.');
    return null;
  }

  const expectedShortMonthTab = getShortMonthTabFromDate_(sourceDate, sourceTimeZone);
  if (sourceSheet.getName() !== expectedShortMonthTab) {
    console.log(
      prefix + ' exited: source row date month (' +
        expectedShortMonthTab +
        ') does not match the edited tab (' +
        sourceSheet.getName() +
        ').'
    );
    return null;
  }

  debugLog_('Validated source row', {
    sourceSpreadsheetId: sourceSpreadsheetId,
    sourceSheetName: sourceSheet.getName(),
    rowNumber: rowNumber,
    clientName: clientName,
    rawDateValue: rawDateValue,
    rawNotesValue: rawNotesValue,
    normalizedDateKey: toDateKey_(sourceDate, sourceTimeZone),
    agentName: agentName
  });

  return {
    sourceSpreadsheetId: sourceSpreadsheetId,
    sourceSpreadsheetName: sourceSpreadsheet.getName(),
    sourceSheetName: sourceSheet.getName(),
    rowNumber: rowNumber,
    clientName: clientName,
    agentName: agentName,
    sourceDate: sourceDate
  };
}

/**
 * Performs the FIFO search and, if a match is found, writes the client name to the log.
 */
function writeFirstPendingMatchToLog_(syncContext) {
  const logSpreadsheet = SpreadsheetApp.openById(CONFIG.LOG_SPREADSHEET_ID);

  const logTimeZone = logSpreadsheet.getSpreadsheetTimeZone() || Session.getScriptTimeZone();
  const targetLogMonthTab = getFullMonthTabFromDate_(syncContext.sourceDate, logTimeZone);
  const targetSheet = logSpreadsheet.getSheetByName(targetLogMonthTab);

  if (!targetSheet) {
    console.log('writeFirstPendingMatchToLog_ exited: target tab "' + targetLogMonthTab + '" was not found.');
    return;
  }

  const lastRow = targetSheet.getLastRow();
  if (lastRow <= CONFIG.LOG.HEADER_ROW) {
    console.log('writeFirstPendingMatchToLog_ exited: target tab "' + targetLogMonthTab + '" has no data rows.');
    return;
  }

  const rowCount = lastRow - CONFIG.LOG.HEADER_ROW;
  const dataRange = targetSheet.getRange(CONFIG.LOG.HEADER_ROW + 1, 1, rowCount, CONFIG.LOG.NOTES_COL);
  const logRows = dataRange.getValues();
  
  const sourceDateKey = toDateKey_(syncContext.sourceDate, logTimeZone);
  const sourceAgentKey = toCompareKey_(syncContext.agentName);

  debugLog_('Searching log', {
    targetLogMonthTab: targetLogMonthTab,
    sourceDateKey: sourceDateKey,
    sourceAgentKey: sourceAgentKey
  });

  let matchedRowNumber = null;
  let matchedRowIndex = null;

  for (let index = 0; index < logRows.length; index += 1) {
    const logRow = logRows[index];

    // Short-circuit evaluations to improve scanning performance
    const logDateKey = toDateKey_(logRow[CONFIG.LOG.DATE_COL - 1], logTimeZone);
    if (logDateKey !== sourceDateKey) continue;

    const logAgentKey = toCompareKey_(logRow[CONFIG.LOG.AGENT_COL - 1]);
    if (logAgentKey !== sourceAgentKey) continue;

    // Both Agent and Date match — check remaining conditions
    const logStatusKey = toCompareKey_(logRow[CONFIG.LOG.STATUS_COL - 1]);
    const logClientName = cleanText_(logRow[CONFIG.LOG.NAME_COL - 1]);

    if (DEBUG) {
      debugLog_('Candidate log row', {
        rowNumber: CONFIG.LOG.HEADER_ROW + 1 + index,
        logDateKey: logDateKey,
        logAgentKey: logAgentKey,
        logStatusKey: logStatusKey,
        logClientName: logClientName
      });
    }

    if (logStatusKey !== CONFIG.STATUS_PENDING) continue;
    if (logClientName) continue;

    // We found our FIFO match
    matchedRowNumber = CONFIG.LOG.HEADER_ROW + 1 + index;
    matchedRowIndex = index;
    break;
  }

  if (!matchedRowNumber) {
    console.log(
      'writeFirstPendingMatchToLog_ exited: no pending blank row found for agent "' +
        syncContext.agentName +
        '" on ' +
        sourceDateKey +
        '.'
    );
    return null;
  }

  const targetNameCell = targetSheet.getRange(matchedRowNumber, CONFIG.LOG.NAME_COL);
  const targetNotesCell = targetSheet.getRange(matchedRowNumber, CONFIG.LOG.NOTES_COL);
  
  // Read existing notes from memory to save an expensive API call
  const existingNotes = cleanTextPreserveBreaks_(logRows[matchedRowIndex][CONFIG.LOG.NOTES_COL - 1]);
  const syncNote = buildSyncNote_(syncContext, logTimeZone);
  const combinedNotes = existingNotes ? existingNotes + '\n' + syncNote : syncNote;

  targetNameCell.setValue(syncContext.clientName);
  targetNotesCell.setValue(combinedNotes);

  console.log(
    'Synced client "' +
      syncContext.clientName +
      '" to log tab "' +
      targetLogMonthTab +
      '" row ' +
      matchedRowNumber +
      '.'
  );

  return {
    targetLogMonthTab: targetLogMonthTab,
    matchedRowNumber: matchedRowNumber
  };
}

/**
 * Builds a context for voiding a previously synced log row after the source name is cleared.
 */
function buildVoidContextFromSourceClear_(e) {
  const sourceSpreadsheet = e.source;
  const sourceSpreadsheetId = sourceSpreadsheet.getId();
  const sourceSheet = e.range.getSheet();
  const rowNumber = e.range.getRow();

  if (!CONFIG.AGENT_FILES[sourceSpreadsheetId]) {
    console.log('buildVoidContextFromSourceClear_ exited: spreadsheet is not in CONFIG.AGENT_FILES.');
    return null;
  }

  ensureSourceSyncMarkerColumn_(sourceSheet);

  const rowData = sourceSheet.getRange(rowNumber, 1, 1, CONFIG.SOURCE.SYNC_MARKER_COL).getValues()[0];
  const clientName = cleanText_(rowData[CONFIG.SOURCE.NAME_COL - 1]);
  const syncMarker = cleanText_(rowData[CONFIG.SOURCE.SYNC_MARKER_COL - 1]);

  if (clientName) {
    console.log('buildVoidContextFromSourceClear_ exited: client name is not blank on row ' + rowNumber + '.');
    return null;
  }

  if (!syncMarker) {
    console.log('buildVoidContextFromSourceClear_ exited: source row ' + rowNumber + ' was not previously synced.');
    return null;
  }

  return buildVoidContextFromSourceClearRow_(sourceSpreadsheet, sourceSheet, rowNumber, syncMarker);
}

/**
 * Builds a void context from an already-read source marker.
 */
function buildVoidContextFromSourceClearRow_(sourceSpreadsheet, sourceSheet, rowNumber, syncMarker) {
  const syncMarkerDetails = parseSourceSyncMarker_(syncMarker);
  if (!syncMarkerDetails) {
    throw new Error('Could not parse source sync marker on row ' + rowNumber + ': "' + syncMarker + '"');
  }

  return {
    sourceSpreadsheetName: sourceSpreadsheet.getName(),
    sourceSheetName: sourceSheet.getName(),
    rowNumber: rowNumber,
    targetLogMonthTab: syncMarkerDetails.targetLogMonthTab,
    matchedRowNumber: syncMarkerDetails.matchedRowNumber
  };
}

/**
 * Voids the original log row and appends an audit note after the source name is cleared.
 */
function voidSyncedLogRowFromSourceClear_(voidContext) {
  const logSpreadsheet = SpreadsheetApp.openById(CONFIG.LOG_SPREADSHEET_ID);
  const logTimeZone = logSpreadsheet.getSpreadsheetTimeZone() || Session.getScriptTimeZone();
  const targetSheet = logSpreadsheet.getSheetByName(voidContext.targetLogMonthTab);

  if (!targetSheet) {
    throw new Error('Could not void synced row because log tab "' + voidContext.targetLogMonthTab + '" was not found.');
  }

  if (voidContext.matchedRowNumber <= CONFIG.LOG.HEADER_ROW || voidContext.matchedRowNumber > targetSheet.getLastRow()) {
    throw new Error(
      'Could not void synced row because log row ' +
        voidContext.matchedRowNumber +
        ' is outside tab "' +
        voidContext.targetLogMonthTab +
        '".'
    );
  }

  const statusCell = targetSheet.getRange(voidContext.matchedRowNumber, CONFIG.LOG.STATUS_COL);
  const notesCell = targetSheet.getRange(voidContext.matchedRowNumber, CONFIG.LOG.NOTES_COL);
  const currentStatus = cleanText_(statusCell.getValue());
  const existingNotes = cleanTextPreserveBreaks_(notesCell.getValue());
  const isAlreadyVoid = toCompareKey_(currentStatus) === toCompareKey_(CONFIG.STATUS_VOID);
  const isAlreadyNoted = hasAgentVoidNoteForSource_(existingNotes, voidContext);

  if (!isAlreadyVoid) {
    statusCell.setValue(CONFIG.STATUS_VOID);
  }

  if (!isAlreadyNoted) {
    const voidNote = buildAgentVoidNote_(voidContext, logTimeZone, currentStatus);
    notesCell.setValue(existingNotes ? existingNotes + '\n' + voidNote : voidNote);
  }

  console.log(
    'Voided log tab "' +
      voidContext.targetLogMonthTab +
      '" row ' +
      voidContext.matchedRowNumber +
      ' after source client name was cleared.'
  );
}

/**
 * Manual debug helper for one specific source row.
 */
function debugOneRow() {
  const spreadsheetId = 'ADD_AGENT_SHEET_ID_HERE';
  const sheetName = 'Apr';
  const rowNumber = 2;

  if (spreadsheetId === 'ADD_AGENT_SHEET_ID_HERE') {
    console.log('debugOneRow exited: replace spreadsheetId with a real agent spreadsheet ID before running this helper.');
    return;
  }

  const sourceSpreadsheet = SpreadsheetApp.openById(spreadsheetId);
  const sourceSheet = sourceSpreadsheet.getSheetByName(sheetName);

  const fakeEvent = {
    source: sourceSpreadsheet,
    range: sourceSheet.getRange(rowNumber, CONFIG.SOURCE.NAME_COL),
    value: sourceSheet.getRange(rowNumber, CONFIG.SOURCE.NAME_COL).getDisplayValue(),
    oldValue: ''
  };

  const syncContext = buildSyncContextFromEdit_(fakeEvent);
  debugLog_('Manual debug syncContext', syncContext);

  if (!syncContext) {
    console.log('debugOneRow exited: syncContext could not be built.');
    return;
  }

  inspectMatchingLogRows_(syncContext);
}

/**
 * Manual helper to make one previously synced source row eligible for sync again.
 */
function clearSourceSyncMarkerForRow() {
  const spreadsheetId = 'ADD_AGENT_SHEET_ID_HERE';
  const sheetName = 'Apr';
  const rowNumber = 2;

  if (spreadsheetId === 'ADD_AGENT_SHEET_ID_HERE') {
    console.log('clearSourceSyncMarkerForRow exited: replace spreadsheetId with a real agent spreadsheet ID before running this helper.');
    return;
  }

  clearSourceSyncMarker_(spreadsheetId, sheetName, rowNumber);
}

/**
 * Clears the hidden source sync marker for one configured agent row.
 */
function clearSourceSyncMarker_(spreadsheetId, sheetName, rowNumber) {
  if (!CONFIG.AGENT_FILES[spreadsheetId]) {
    throw new Error('Cannot clear sync marker: spreadsheet is not in CONFIG.AGENT_FILES.');
  }

  const sourceSpreadsheet = SpreadsheetApp.openById(spreadsheetId);
  const sourceSheet = sourceSpreadsheet.getSheetByName(sheetName);

  if (!sourceSheet) {
    throw new Error('Cannot clear sync marker: source sheet "' + sheetName + '" was not found.');
  }

  if (rowNumber <= CONFIG.SOURCE.HEADER_ROW) {
    throw new Error('Cannot clear sync marker: rowNumber must be below the header row.');
  }

  ensureSourceSyncMarkerColumn_(sourceSheet);

  const markerCell = sourceSheet.getRange(rowNumber, CONFIG.SOURCE.SYNC_MARKER_COL);
  const existingMarker = cleanText_(markerCell.getValue());

  if (!existingMarker) {
    console.log('clearSourceSyncMarker_ exited: row ' + rowNumber + ' does not have a sync marker.');
    return;
  }

  markerCell.clearContent();
  console.log(
    'Cleared sync marker for ' +
      sourceSpreadsheet.getName() +
      ' / ' +
      sheetName +
      ' row ' +
      rowNumber +
      '. Previous marker: ' +
      existingMarker
  );
}

/**
 * Debug-only helper used by debugOneRow().
 */
function inspectMatchingLogRows_(syncContext) {
  const logSpreadsheet = SpreadsheetApp.openById(CONFIG.LOG_SPREADSHEET_ID);
  const logTimeZone = logSpreadsheet.getSpreadsheetTimeZone() || Session.getScriptTimeZone();
  const targetLogMonthTab = getFullMonthTabFromDate_(syncContext.sourceDate, logTimeZone);
  const targetSheet = logSpreadsheet.getSheetByName(targetLogMonthTab);

  if (!targetSheet) {
    console.log('inspectMatchingLogRows_ exited: target tab not found: ' + targetLogMonthTab);
    return;
  }

  const lastRow = targetSheet.getLastRow();
  if (lastRow <= CONFIG.LOG.HEADER_ROW) {
    console.log('inspectMatchingLogRows_ exited: target tab has no data rows.');
    return;
  }

  const rowCount = lastRow - CONFIG.LOG.HEADER_ROW;
  const logRows = targetSheet.getRange(CONFIG.LOG.HEADER_ROW + 1, 1, rowCount, CONFIG.LOG.NOTES_COL).getValues();

  const sourceDateKey = toDateKey_(syncContext.sourceDate, logTimeZone);
  const sourceAgentKey = toCompareKey_(syncContext.agentName);

  for (let index = 0; index < logRows.length; index += 1) {
    const logRow = logRows[index];
    const rowNumber = CONFIG.LOG.HEADER_ROW + 1 + index;

    // Short-circuit evaluates for debug logging speed
    const logDateKey = toDateKey_(logRow[CONFIG.LOG.DATE_COL - 1], logTimeZone);
    if (logDateKey !== sourceDateKey) continue;

    const logAgentKey = toCompareKey_(logRow[CONFIG.LOG.AGENT_COL - 1]);
    if (logAgentKey !== sourceAgentKey) continue;

    const logStatusKey = toCompareKey_(logRow[CONFIG.LOG.STATUS_COL - 1]);
    const logClientName = cleanText_(logRow[CONFIG.LOG.NAME_COL - 1]);

    debugLog_('Inspect log row', {
      rowNumber: rowNumber,
      logDateKey: logDateKey,
      logAgentKey: logAgentKey,
      logStatusKey: logStatusKey,
      logClientName: logClientName
    });
  }
}

/**
 * Returns true when the edited cell is the source client name and it is now blank.
 */
function isClientNameClearEdit_(e) {
  if (e.range.getColumn() !== CONFIG.SOURCE.NAME_COL) return false;

  const currentValue = cleanText_(
    typeof e.value !== 'undefined'
      ? e.value
      : e.range.getDisplayValue()
  );

  return !currentValue;
}

/**
 * Returns true for source columns that can make a row ready, or disqualify it as a referral.
 */
function isRelevantSourceColumnEdit_(columnNumber) {
  return [
    CONFIG.SOURCE.DATE_COL,
    CONFIG.SOURCE.NAME_COL,
    CONFIG.SOURCE.AGENT_COL,
    CONFIG.SOURCE.NOTES_COL
  ].includes(columnNumber);
}

/**
 * Ensures the hidden source marker column exists before duplicate checks or marker writes.
 */
function ensureSourceSyncMarkerColumn_(sheet) {
  const markerColumn = CONFIG.SOURCE.SYNC_MARKER_COL;

  if (sheet.getMaxColumns() < markerColumn) {
    sheet.insertColumnsAfter(sheet.getMaxColumns(), markerColumn - sheet.getMaxColumns());
  }

  const headerCell = sheet.getRange(CONFIG.SOURCE.HEADER_ROW, markerColumn);
  const existingHeader = cleanText_(headerCell.getValue());

  if (existingHeader && existingHeader !== CONFIG.SOURCE.SYNC_MARKER_HEADER) {
    throw new Error(
      'Source sync marker column ' +
        columnToLetter_(markerColumn) +
        ' already has header "' +
        existingHeader +
        '". Clear that header or change CONFIG.SOURCE.SYNC_MARKER_COL before running the sync.'
    );
  }

  if (!existingHeader) {
    headerCell.setValue(CONFIG.SOURCE.SYNC_MARKER_HEADER);
  }

  if (!sheet.isColumnHiddenByUser(markerColumn)) {
    sheet.hideColumns(markerColumn);
  }
}

/**
 * Returns true when this source row already completed a sync.
 */
function hasSourceSyncMarker_(value) {
  return Boolean(cleanText_(value));
}

/**
 * Marks the source row after a successful log write so later row edits do not sync again.
 */
function markSourceRowSynced_(sourceSheet, rowNumber, syncResult) {
  ensureSourceSyncMarkerColumn_(sourceSheet);
  sourceSheet
    .getRange(rowNumber, CONFIG.SOURCE.SYNC_MARKER_COL)
    .setValue(buildSourceSyncMarker_(syncResult));
}

/**
 * Builds the source-row marker value for auditability.
 */
function buildSourceSyncMarker_(syncResult) {
  const timestamp = Utilities.formatDate(new Date(), Session.getScriptTimeZone(), 'M/d/yyyy h:mm:ss a');

  return (
    'Synced on ' +
    timestamp +
    ' to ' +
    syncResult.targetLogMonthTab +
    ' row ' +
    syncResult.matchedRowNumber
  );
}

/**
 * Reads the target log tab and row back out of the hidden source sync marker.
 */
function parseSourceSyncMarker_(syncMarker) {
  const markerText = cleanText_(syncMarker);
  const markerMatch = markerText.match(/\bto\s+(.+)\s+row\s+(\d+)\s*$/i);

  if (!markerMatch) return null;

  const matchedRowNumber = Number(markerMatch[2]);
  if (!matchedRowNumber || matchedRowNumber <= CONFIG.LOG.HEADER_ROW) return null;

  return {
    targetLogMonthTab: cleanText_(markerMatch[1]),
    matchedRowNumber: matchedRowNumber
  };
}

/**
 * Builds the log note appended when an agent clears a synced source client name.
 */
function buildAgentVoidNote_(voidContext, timeZone, previousStatus) {
  const effectiveTimeZone = timeZone || Session.getScriptTimeZone();
  const timestamp = Utilities.formatDate(new Date(), effectiveTimeZone, 'M/d/yyyy h:mm:ss a');
  const cleanPreviousStatus = cleanText_(previousStatus) || 'blank';

  return (
    'Voided by agent on ' +
    timestamp +
    ' because the source client name was cleared from ' +
    buildSourceRowReference_(voidContext) +
    '. Previous status: ' +
    cleanPreviousStatus +
    '.'
  );
}

/**
 * Prevents duplicate void notes for the same source row.
 */
function hasAgentVoidNoteForSource_(existingNotes, voidContext) {
  const notes = cleanTextPreserveBreaks_(existingNotes);
  if (!notes) return false;

  return notes.indexOf('Voided by agent') !== -1 &&
    notes.indexOf('source client name was cleared from ' + buildSourceRowReference_(voidContext)) !== -1;
}

/**
 * Builds a stable source row label used in log audit notes.
 */
function buildSourceRowReference_(context) {
  return context.sourceSpreadsheetName + ' / ' + context.sourceSheetName + ' row ' + context.rowNumber;
}

/**
 * Converts a 1-based column number to its spreadsheet letter.
 */
function columnToLetter_(columnNumber) {
  let remainingColumnNumber = columnNumber;
  let columnLetter = '';

  while (remainingColumnNumber > 0) {
    const remainder = (remainingColumnNumber - 1) % 26;
    columnLetter = String.fromCharCode(65 + remainder) + columnLetter;
    remainingColumnNumber = Math.floor((remainingColumnNumber - 1) / 26);
  }

  return columnLetter;
}

/**
 * Checks whether a sheet is one of the tracked source month tabs.
 */
function isAllowedSourceMonthTab_(sheetName) {
  return CONFIG.ALLOWED_MONTH_TABS.includes(sheetName);
}

/**
 * Builds a month tab name from a Date object using an explicit timezone.
 */
function getMonthTabFromDate_(dateValue, timeZone, format) {
  const dateObject = coerceToDate_(dateValue);
  if (!dateObject) return '';

  const effectiveTimeZone = timeZone || Session.getScriptTimeZone();
  return Utilities.formatDate(dateObject, effectiveTimeZone, format);
}

/**
 * Builds a short month tab name from a Date object.
 */
function getShortMonthTabFromDate_(dateValue, timeZone) {
  return getMonthTabFromDate_(dateValue, timeZone, 'MMM');
}

/**
 * Builds a full month tab name from a Date object.
 */
function getFullMonthTabFromDate_(dateValue, timeZone) {
  return getMonthTabFromDate_(dateValue, timeZone, 'MMMM');
}

/**
 * Creates a normalized date key that ignores time-of-day formatting differences.
 */
function toDateKey_(dateValue, timeZone) {
  const dateObject = coerceToDate_(dateValue);
  if (!dateObject) return '';

  const effectiveTimeZone = timeZone || Session.getScriptTimeZone();
  return Utilities.formatDate(dateObject, effectiveTimeZone, 'yyyy-MM-dd');
}

/**
 * Normalizes free text for comparisons.
 */
function toCompareKey_(value) {
  return String(value == null ? '' : value)
    .trim()
    .replace(/\s+/g, ' ')
    .toLowerCase();
}

/**
 * Cleans a value into a simple single-line string.
 */
function cleanText_(value) {
  return String(value == null ? '' : value).trim();
}

/**
 * Returns true when the source Notes cell indicates the row is a referral.
 */
function containsReferralKeyword_(value) {
  return REFERRAL_PATTERN.test(String(value == null ? '' : value));
}

/**
 * Cleans text while preserving internal line breaks.
 */
function cleanTextPreserveBreaks_(value) {
  return String(value == null ? '' : value)
    .replace(/\r\n/g, '\n')
    .replace(/\r/g, '\n')
    .trim();
}

/**
 * Creates the audit note that gets appended to the log row.
 */
function buildSyncNote_(syncContext, timeZone) {
  const effectiveTimeZone = timeZone || Session.getScriptTimeZone();
  const timestamp = Utilities.formatDate(new Date(), effectiveTimeZone, 'M/d/yyyy h:mm:ss a');

  return (
    'Synced via Overview workflow on ' +
    timestamp +
    ' from ' +
    syncContext.sourceSpreadsheetName +
    ' / ' +
    syncContext.sourceSheetName +
    ' row ' +
    syncContext.rowNumber
  );
}

/**
 * Safely turns different sheet date formats into a Date object.
 */
function coerceToDate_(value) {
  if (Object.prototype.toString.call(value) === '[object Date]' && !isNaN(value.getTime())) {
    return new Date(value.getTime());
  }

  if (typeof value === 'number' && !isNaN(value)) {
    const milliseconds = Date.UTC(1899, 11, 30, 12, 0, 0, 0) + value * 24 * 60 * 60 * 1000;
    const serialDate = new Date(milliseconds);
    return isNaN(serialDate.getTime()) ? null : serialDate;
  }

  if (typeof value === 'string') {
    const trimmed = value.trim();
    if (!trimmed) return null;

    const slashDateMatch = trimmed.match(/^(\d{1,2})\/(\d{1,2})\/(\d{2}|\d{4})$/);

    if (slashDateMatch) {
      const month = Number(slashDateMatch[1]);
      const day = Number(slashDateMatch[2]);
      let year = Number(slashDateMatch[3]);

      if (year < 100) year += 2000;

      const parsedSlashDate = new Date(year, month - 1, day, 12, 0, 0, 0);
      return isNaN(parsedSlashDate.getTime()) ? null : parsedSlashDate;
    }

    const parsedGenericDate = new Date(trimmed);
    return isNaN(parsedGenericDate.getTime()) ? null : parsedGenericDate;
  }

  return null;
}
