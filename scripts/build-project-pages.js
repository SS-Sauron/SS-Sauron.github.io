const fs = require("node:fs");
const path = require("node:path");
const catalog = require("../project-catalog.js");

const root = path.resolve(__dirname, "..");
const detailsDirectory = path.join(root, "project-details");
const allowedPresentations = new Set(["archive", "record", "attempt", "prototype"]);
const downloadableExtensions = new Set([
  ".csv", ".doc", ".docx", ".pdf", ".png", ".jpg", ".jpeg", ".webp",
  ".txt", ".xls", ".xlsx", ".zip"
]);

function escapeHtml(value) {
  return String(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function replaceMarkedBlock(fileName, startMarker, endMarker, content) {
  const filePath = path.join(root, fileName);
  const source = fs.readFileSync(filePath, "utf8");
  const start = source.indexOf(startMarker);
  const end = source.indexOf(endMarker);

  if (start < 0 || end < 0 || end < start) {
    throw new Error("Missing generated-content markers in " + fileName);
  }

  const blockStart = start + startMarker.length;
  const next = source.slice(0, blockStart) + "\n" + content + "\n" + source.slice(end);
  fs.writeFileSync(filePath, next);
}

function externalUrlKind(url) {
  if (/^https?:\/\//i.test(url)) return "new-tab";
  if (/^(mailto|tel):/i.test(url)) return "same-tab";
  if (/^[a-z][a-z0-9+.-]*:/i.test(url) || url.startsWith("//")) {
    throw new Error("Unsupported or unsafe URL scheme: " + url);
  }
  return null;
}

function localFileForUrl(url) {
  const pathname = decodeURIComponent(url.split(/[?#]/, 1)[0]);
  const filePath = path.resolve(root, pathname);
  if (filePath !== root && !filePath.startsWith(root + path.sep)) {
    throw new Error("Local URL escapes the repository: " + url);
  }
  if (!fs.existsSync(filePath) || !fs.statSync(filePath).isFile()) {
    throw new Error("Missing local project resource: " + url);
  }
  return filePath;
}

function imageDimensions(filePath) {
  const bytes = fs.readFileSync(filePath);

  if (bytes.length >= 24 && bytes.subarray(0, 8).equals(Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]))) {
    return { width: bytes.readUInt32BE(16), height: bytes.readUInt32BE(20) };
  }

  if (bytes.length >= 10 && bytes.toString("ascii", 0, 3) === "GIF") {
    return { width: bytes.readUInt16LE(6), height: bytes.readUInt16LE(8) };
  }

  if (bytes.length >= 30 && bytes.toString("ascii", 0, 4) === "RIFF" && bytes.toString("ascii", 8, 12) === "WEBP") {
    let offset = 12;
    while (offset + 8 <= bytes.length) {
      const chunk = bytes.toString("ascii", offset, offset + 4);
      const length = bytes.readUInt32LE(offset + 4);
      const data = offset + 8;

      if (chunk === "VP8X" && length >= 10) {
        return {
          width: bytes.readUIntLE(data + 4, 3) + 1,
          height: bytes.readUIntLE(data + 7, 3) + 1
        };
      }

      if (chunk === "VP8L" && length >= 5 && bytes[data] === 0x2f) {
        const bits = bytes.readUInt32LE(data + 1);
        return {
          width: (bits & 0x3fff) + 1,
          height: ((bits >> 14) & 0x3fff) + 1
        };
      }

      if (chunk === "VP8 " && length >= 10 && bytes[data + 3] === 0x9d && bytes[data + 4] === 0x01 && bytes[data + 5] === 0x2a) {
        return {
          width: bytes.readUInt16LE(data + 6) & 0x3fff,
          height: bytes.readUInt16LE(data + 8) & 0x3fff
        };
      }

      offset = data + length + (length % 2);
    }
  }

  if (bytes.length >= 4 && bytes[0] === 0xff && bytes[1] === 0xd8) {
    let offset = 2;
    while (offset + 9 < bytes.length) {
      if (bytes[offset] !== 0xff) { offset += 1; continue; }
      const marker = bytes[offset + 1];
      const segmentLength = bytes.readUInt16BE(offset + 2);
      if ([0xc0, 0xc1, 0xc2, 0xc3, 0xc5, 0xc6, 0xc7, 0xc9, 0xca, 0xcb, 0xcd, 0xce, 0xcf].includes(marker)) {
        return { height: bytes.readUInt16BE(offset + 5), width: bytes.readUInt16BE(offset + 7) };
      }
      offset += segmentLength + 2;
    }
  }

  throw new Error("Cannot determine image dimensions for " + filePath);
}

function validateCatalog() {
  if (!Array.isArray(catalog.categories) || !Array.isArray(catalog.projects)) {
    throw new Error("The catalog must define categories and projects arrays.");
  }

  const categoryIds = new Set();
  catalog.categories.forEach(function (category) {
    if (!category.id || categoryIds.has(category.id)) throw new Error("Missing or duplicate category id: " + category.id);
    categoryIds.add(category.id);
  });

  const projectIds = new Set();
  const dimensions = new Map();
  catalog.projects.forEach(function (project) {
    if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(project.id || "")) throw new Error("Invalid project id: " + project.id);
    if (projectIds.has(project.id)) throw new Error("Duplicate project id: " + project.id);
    projectIds.add(project.id);
    if (!categoryIds.has(project.category)) throw new Error("Unknown category for project " + project.id + ": " + project.category);
    if (!project.title || !project.description || !project.kind || !project.section) {
      throw new Error("Project is missing its title, description, type, or section: " + project.id);
    }
    if (project.presentation && !allowedPresentations.has(project.presentation)) {
      throw new Error("Unknown presentation style for project " + project.id + ": " + project.presentation);
    }

    if (project.image) {
      if (typeof project.imageAlt !== "string") throw new Error("Project image needs accurate alt text or an empty decorative alt: " + project.id);
      const imagePath = localFileForUrl(project.image);
      dimensions.set(project.image, imageDimensions(imagePath));
    }
    if (project.featured && !project.image) throw new Error("Featured project needs a cover image: " + project.id);

    const links = Array.isArray(project.resources) ? project.resources.slice() : [];
    if (project.url && project.linkLabel) links.push({ label: project.linkLabel, url: project.url, externalProjectLink: true });
    links.forEach(function (resource) {
      if (!resource.label || !resource.url) throw new Error("Project link needs a label and URL: " + project.id);
      const external = externalUrlKind(resource.url);
      if (resource.download) {
        if (external) throw new Error("A download link must be a local file: " + project.id + " / " + resource.url);
        const filePath = localFileForUrl(resource.url);
        if (!downloadableExtensions.has(path.extname(filePath).toLowerCase())) {
          throw new Error("Download attribute is not appropriate for this resource: " + project.id + " / " + resource.url);
        }
      } else if (!external) {
        localFileForUrl(resource.url);
      }
    });
  });

  return dimensions;
}

function detailUrl(project) {
  return "project-details/" + encodeURIComponent(project.id) + ".html";
}

function localHref(url, pagePrefix) {
  return (externalUrlKind(url) ? url : pagePrefix + url);
}

function renderHomeCategory(category, index) {
  const url = "landing_page_projects.html?category=" + encodeURIComponent(category.id) + "#project-list";
  const sequence = String(index + 1).padStart(2, "0") + "/" + String(catalog.categories.length).padStart(2, "0");
  return [
    "            <li>",
    '              <a class="group flex min-w-0 items-center justify-between gap-3 p-4 sm:p-5 border-l-2 border-l-transparent hover:border-l-teal-accent hover:bg-nested focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-accent focus-visible:ring-inset transition-colors" href="' + escapeHtml(url) + '">',
    '                <span class="flex min-w-0 items-start gap-3.5 sm:items-center">',
    '                  <span class="font-mono text-xs font-semibold text-teal-hover px-2 py-1 bg-paper rounded border border-hairline shrink-0">' + sequence + "</span>",
    '                  <span class="min-w-0">',
    '                    <span class="block font-display font-semibold text-sm sm:text-base text-ink-primary group-hover:text-teal-hover transition-colors">' + escapeHtml(category.name) + "</span>",
    '                    <span class="block text-xs text-ink-secondary mt-0.5 leading-relaxed">' + escapeHtml(category.description) + "</span>",
    "                  </span>",
    "                </span>",
    '                <span class="material-symbols-outlined text-base text-ink-muted group-hover:text-teal-hover group-hover:translate-x-1 transition-all shrink-0" aria-hidden="true">arrow_forward</span>',
    "              </a>",
    "            </li>"
  ].join("\n");
}

function renderProjectImage(project, category, pagePrefix, detailPage) {
  if (!project.image) {
    return '<figure class="project-art project-art--' + escapeHtml(project.category) + '" aria-hidden="true"><div class="project-art-frame"><span class="material-symbols-outlined">' + escapeHtml(project.icon || category.icon) + "</span></div></figure>";
  }

  const dimensions = imageDimensions(localFileForUrl(project.image));
  const className = detailPage ? "project-art project-detail-art project-art--" : "project-art project-art--";
  return [
    '<figure class="' + className + escapeHtml(project.category) + ' has-image">',
    '  <img class="project-art-image" src="' + escapeHtml(localHref(project.image, pagePrefix)) + '" alt="' + escapeHtml(project.imageAlt) + '" width="' + dimensions.width + '" height="' + dimensions.height + '" loading="' + (detailPage ? "eager" : "lazy") + '" decoding="async">',
    "</figure>"
  ].join("\n");
}

function renderExternalLink(project) {
  if (!project.url || !project.linkLabel) return "";
  return '<a class="project-card-external-link" href="' + escapeHtml(project.url) + '" target="_blank" rel="noopener noreferrer">' + escapeHtml(project.linkLabel) + ' <span class="project-link-context">(opens in a new tab)</span></a>';
}

function renderProject(project, category) {
  const tags = (project.tags || []).map(function (tag) {
    return "<span>" + escapeHtml(tag) + "</span>";
  }).join("");
  const detail = detailUrl(project);
  const kindClass = project.presentation ? " project-kind--" + project.presentation : "";
  const projectLink = '<a class="project-card-link" href="' + escapeHtml(detail) + '">View project <span class="material-symbols-outlined" aria-hidden="true">arrow_forward</span></a>';

  return [
    '        <li class="project-item" data-project-entry data-project-categories="' + escapeHtml(project.category) + '">',
    "          <article class=\"project-card\">",
    '            <div class="project-card-copy">',
    '              <div class="project-card-meta">',
    '                <span class="project-category-label">' + escapeHtml(category.name) + "</span>",
    '                <span class="project-kind' + kindClass + '">' + escapeHtml(project.section + " · " + project.kind) + "</span>",
    "              </div>",
    '              <h2><a href="' + escapeHtml(detail) + '">' + escapeHtml(project.title) + "</a></h2>",
    "              <p>" + escapeHtml(project.description) + "</p>",
    '              <div class="project-tags">' + tags + "</div>",
    "              " + projectLink,
    renderExternalLink(project) ? "              " + renderExternalLink(project) : "",
    "            </div>",
    "            " + renderProjectImage(project, category, "", false),
    "          </article>",
    "        </li>"
  ].join("\n");
}

function renderFeaturedProject(project, category, dimensions) {
  const detail = detailUrl(project);
  const imageDimensionsForCard = dimensions.get(project.image);
  const kindClass = project.presentation ? " project-kind--" + project.presentation : "";
  return [
    '        <li class="project-feature-item">',
    '          <article class="project-feature-card">',
    '            <img class="project-feature-image" src="' + escapeHtml(project.image) + '" alt="' + escapeHtml(project.imageAlt) + '" width="' + imageDimensionsForCard.width + '" height="' + imageDimensionsForCard.height + '" loading="lazy" decoding="async">',
    '            <div class="project-feature-copy">',
    '              <span class="project-category-label">' + escapeHtml(category.name) + "</span>",
    '              <h3><a href="' + escapeHtml(detail) + '">' + escapeHtml(project.title) + "</a></h3>",
    '              <p class="project-feature-kind project-kind' + kindClass + '">' + escapeHtml(project.kind) + "</p>",
    '              <a class="project-card-link" href="' + escapeHtml(detail) + '">View project <span class="material-symbols-outlined" aria-hidden="true">arrow_forward</span></a>',
    "            </div>",
    "          </article>",
    "        </li>"
  ].join("\n");
}

function renderFilterButtons() {
  const all = '<button class="project-filter-button" type="button" data-project-filter="all" aria-pressed="true">All projects</button>';
  return [all].concat(catalog.categories.map(function (category) {
    return '<button class="project-filter-button" type="button" data-project-filter="' + escapeHtml(category.id) + '" aria-pressed="false">' + escapeHtml(category.name) + "</button>";
  })).join("\n          ");
}

function resourcesFor(project) {
  const resources = Array.isArray(project.resources) ? project.resources.slice() : [];
  if (project.url && project.linkLabel) {
    resources.push({ label: project.linkLabel, url: project.url });
  }
  return resources;
}

function renderResource(resource, pagePrefix) {
  const external = externalUrlKind(resource.url);
  const attributes = [];
  if (external === "new-tab") attributes.push('target="_blank"', 'rel="noopener noreferrer"');
  if (resource.download) attributes.push("download");
  const context = resource.download
    ? '<span class="project-link-context">download</span>'
    : (external === "new-tab" ? '<span class="project-link-context">opens in a new tab</span>' : "");
  return '<li><a class="project-resource-link" href="' + escapeHtml(localHref(resource.url, pagePrefix)) + '" ' + attributes.join(" ") + '>' + escapeHtml(resource.label) + (context ? " " + context : "") + "</a></li>";
}

function renderProjectDetail(project, category) {
  const resources = resourcesFor(project);
  const kindClass = project.presentation ? " project-kind--" + project.presentation : "";
  const focusAreas = (project.tags || []).map(function (tag) {
    return "<li>" + escapeHtml(tag) + "</li>";
  }).join("");
  const resourcesSection = resources.length
    ? [
      '<section class="project-detail-resources" aria-labelledby="project-resources-title">',
      '  <h2 id="project-resources-title">Resources and related links</h2>',
      '  <ul>' + resources.map(function (resource) { return renderResource(resource, "../"); }).join("") + "</ul>",
      "</section>"
    ].join("\n")
    : "";

  return [
    '<nav class="project-breadcrumb" aria-label="Breadcrumb">',
    '  <a href="../index.html">Home</a><span aria-hidden="true">/</span>',
    '  <a href="../landing_page_projects.html?category=' + encodeURIComponent(category.id) + '#project-list">' + escapeHtml(category.name) + '</a><span aria-hidden="true">/</span>',
    '  <span aria-current="page">' + escapeHtml(project.title) + "</span>",
    "</nav>",
    '<article class="project-card project-detail-card">',
    '  <div class="project-card-copy">',
    '    <div class="project-card-meta">',
    '      <span class="project-category-label">' + escapeHtml(category.name) + "</span>",
    '      <span class="project-kind' + kindClass + '">' + escapeHtml(project.section + " · " + project.kind) + "</span>",
    "    </div>",
    '    <h1 class="project-detail-title" id="project-detail-title">' + escapeHtml(project.title) + "</h1>",
    '    <section class="project-detail-overview" aria-labelledby="project-overview-title">',
    '      <h2 id="project-overview-title">Overview</h2>',
    '      <p class="project-detail-summary">' + escapeHtml(project.description) + "</p>",
    "    </section>",
    '    <dl class="project-detail-facts">',
    '      <div><dt>Collection</dt><dd>' + escapeHtml(category.name) + "</dd></div>",
    '      <div><dt>Section</dt><dd>' + escapeHtml(project.section) + "</dd></div>",
    '      <div><dt>Project type</dt><dd>' + escapeHtml(project.kind) + "</dd></div>",
    "    </dl>",
    '    <section class="project-detail-focus" aria-labelledby="project-focus-title">',
    '      <h2 id="project-focus-title">Focus areas</h2>',
    '      <ul class="project-tags" aria-label="Focus areas">' + focusAreas + "</ul>",
    "    </section>",
    "  </div>",
    "  " + renderProjectImage(project, category, "../", true),
    "</article>",
    resourcesSection,
    '<div class="project-detail-actions">',
    '  <a class="project-card-link" href="../landing_page_projects.html?category=' + encodeURIComponent(category.id) + '#project-list">Back to ' + escapeHtml(category.name) + '</a>',
    '  <a class="project-card-link" href="../landing_page_projects.html">All projects</a>',
    "</div>"
  ].filter(Boolean).join("\n");
}

function renderLegacyProjectLinks(categoryById) {
  return catalog.categories.map(function (category) {
    const links = catalog.projects.filter(function (project) { return project.category === category.id; }).map(function (project) {
      return '        <li><a data-legacy-project-id="' + escapeHtml(project.id) + '" href="' + escapeHtml(detailUrl(project)) + '">' + escapeHtml(project.title) + "</a></li>";
    }).join("\n");
    if (!links) return "";
    return [
      '      <section class="legacy-project-group" aria-labelledby="legacy-' + escapeHtml(category.id) + '">',
      '        <h2 id="legacy-' + escapeHtml(category.id) + '">' + escapeHtml(category.name) + "</h2>",
      "        <ul>",
      links,
      "        </ul>",
      "      </section>"
    ].join("\n");
  }).filter(Boolean).join("\n");
}

function writeProjectDetails() {
  const templatePath = path.join(root, "project-details-template.html");
  const template = fs.readFileSync(templatePath, "utf8");
  fs.mkdirSync(detailsDirectory, { recursive: true });
  catalog.projects.forEach(function (project) {
    const category = catalog.categories.find(function (item) { return item.id === project.category; });
    const page = template
      .replaceAll("{{TITLE}}", escapeHtml(project.title + " | Youssef Hesham"))
      .replaceAll("{{DESCRIPTION}}", escapeHtml(project.description))
      .replace("{{PROJECT_CONTENT}}", renderProjectDetail(project, category));
    if (/\{\{[A-Z_]+\}\}/.test(page)) throw new Error("Unreplaced project page marker: " + project.id);
    fs.writeFileSync(path.join(detailsDirectory, project.id + ".html"), page);
  });
}

const imageSizeByUrl = validateCatalog();
const categoryById = new Map(catalog.categories.map(function (category) { return [category.id, category]; }));

replaceMarkedBlock(
  "index.html",
  "<!-- PROJECT_CATEGORIES_START -->",
  "<!-- PROJECT_CATEGORIES_END -->",
  catalog.categories.map(renderHomeCategory).join("\n")
);
replaceMarkedBlock(
  "index.html",
  "<!-- PROJECT_CATEGORY_COUNT_START -->",
  "<!-- PROJECT_CATEGORY_COUNT_END -->",
  escapeHtml(catalog.projects.length + " Items · " + String(catalog.categories.length).padStart(2, "0") + " Collections")
);

replaceMarkedBlock(
  "landing_page_projects.html",
  "<!-- FEATURED_PROJECTS_START -->",
  "<!-- FEATURED_PROJECTS_END -->",
  catalog.projects.filter(function (project) { return project.featured; }).map(function (project) {
    return renderFeaturedProject(project, categoryById.get(project.category), imageSizeByUrl);
  }).join("\n")
);
replaceMarkedBlock(
  "landing_page_projects.html",
  "<!-- PROJECT_FILTERS_START -->",
  "<!-- PROJECT_FILTERS_END -->",
  renderFilterButtons()
);
replaceMarkedBlock(
  "landing_page_projects.html",
  "<!-- PROJECT_CARDS_START -->",
  "<!-- PROJECT_CARDS_END -->",
  catalog.projects.map(function (project) { return renderProject(project, categoryById.get(project.category)); }).join("\n")
);
replaceMarkedBlock(
  "landing_page_projects.html",
  "<!-- PROJECT_STATUS_START -->",
  "<!-- PROJECT_STATUS_END -->",
  escapeHtml("All " + catalog.projects.length + " projects are listed below. Collection filters require JavaScript.")
);

replaceMarkedBlock(
  "project-detail.html",
  "<!-- LEGACY_PROJECT_LINKS_START -->",
  "<!-- LEGACY_PROJECT_LINKS_END -->",
  renderLegacyProjectLinks(categoryById)
);
writeProjectDetails();

console.log("Generated " + catalog.projects.length + " static project detail pages and refreshed catalog pages.");
