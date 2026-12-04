const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const test = require("node:test");
const vm = require("node:vm");

const root = path.resolve(__dirname, "..");
const catalog = require("../project-catalog.js");
const siteConfig = require("../site-config.json");
const { buildProjectPageMetadata } = require("../scripts/project-page-metadata.js");

function read(relativePath) {
  return fs.readFileSync(path.join(root, relativePath), "utf8");
}

function listHtmlFiles(directory = root, relativeDirectory = "") {
  return fs.readdirSync(directory, { withFileTypes: true }).flatMap(function (entry) {
    if (entry.isDirectory()) {
      if (entry.name === ".git" || entry.name === "node_modules") return [];
      return listHtmlFiles(path.join(directory, entry.name), path.join(relativeDirectory, entry.name));
    }
    return entry.isFile() && entry.name.endsWith(".html")
      ? [path.join(relativeDirectory, entry.name)]
      : [];
  });
}

function htmlEscape(value) {
  return String(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function metaContent(html, attribute, key) {
  const escapedKey = key.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const match = html.match(new RegExp(`<meta\\s+${attribute}="${escapedKey}"\\s+content="([^"]*)"\\s*/?>`, "i"));
  assert.ok(match, `missing meta ${attribute}=${key}`);
  return match[1];
}

function createProjectPage(startUrl) {
  function createButton(category, label) {
    const listeners = new Map();
    return {
      dataset: { projectFilter: category },
      textContent: label,
      attributes: {},
      addEventListener(type, callback) { listeners.set(type, callback); },
      setAttribute(name, value) { this.attributes[name] = value; },
      click() { listeners.get("click")(); }
    };
  }

  const buttons = [
    createButton("all", "All projects"),
    createButton("spreadsheets-tools-guides", "Spreadsheets, Tools & Guides"),
    createButton("hardware-tinkering-mods", "Hardware, Tinkering & Mods")
  ];
  const entries = [
    { dataset: { projectCategories: "spreadsheets-tools-guides" }, hidden: false },
    { dataset: { projectCategories: "hardware-tinkering-mods" }, hidden: false },
    { dataset: { projectCategories: "hardware-tinkering-mods" }, hidden: false }
  ];
  const filterBar = { hidden: true };
  const filterList = { querySelectorAll() { return buttons; } };
  const projectList = { querySelectorAll() { return entries; } };
  const status = { textContent: "" };
  const featured = { hidden: false };
  const selectors = new Map([
    ["[data-project-filters]", filterBar],
    ["[data-project-filter-list]", filterList],
    ["[data-project-list]", projectList],
    ["[data-project-status]", status],
    ["[data-featured-projects]", featured]
  ]);
  const document = {
    documentElement: { dataset: {} },
    getElementById() { return null; },
    querySelector(selector) { return selectors.get(selector) || null; },
    querySelectorAll() { return []; }
  };
  const historyEntries = [{ url: new URL(startUrl), state: null }];
  let historyIndex = 0;
  const windowListeners = new Map();
  const window = {
    get location() { return { get href() { return historyEntries[historyIndex].url.href; } }; },
    history: {
      get state() { return historyEntries[historyIndex].state; },
      pushState(state, _title, nextUrl) {
        historyEntries.splice(historyIndex + 1);
        historyEntries.push({ url: new URL(nextUrl, historyEntries[historyIndex].url), state });
        historyIndex += 1;
      },
      replaceState(state, _title, nextUrl) {
        historyEntries[historyIndex] = { url: new URL(nextUrl, historyEntries[historyIndex].url), state };
      },
      go(delta) {
        historyIndex = Math.max(0, Math.min(historyEntries.length - 1, historyIndex + delta));
        const listener = windowListeners.get("popstate");
        if (listener) listener();
      }
    },
    addEventListener(type, callback) { windowListeners.set(type, callback); }
  };

  vm.runInNewContext(read("main.js"), { document, window, URL });
  return { buttons, entries, filterBar, status, featured, window };
}

test("every generated project page has unique, escaped canonical and social metadata", function () {
  const titles = new Set();
  const descriptions = new Set();
  const canonicals = new Set();

  catalog.projects.forEach(function (project) {
    const relativeUrl = `/project-details/${encodeURIComponent(project.id)}.html`;
    const expectedUrl = new URL(relativeUrl, siteConfig.origin).href;
    const title = project.title + " | Youssef Seleem";
    const imagePath = project.image || siteConfig.socialPreviewImage;
    const imageUrl = new URL("/" + imagePath.split("/").map(encodeURIComponent).join("/"), siteConfig.origin).href;
    const html = read(`project-details/${project.id}.html`);
    const description = project.description;

    assert.match(html, new RegExp(`<title>${htmlEscape(title)}<\\/title>`));
    assert.equal(metaContent(html, "name", "description"), htmlEscape(description));
    assert.match(html, new RegExp(`<link\\s+rel="canonical"\\s+href="${expectedUrl.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}"\\s*/?>`));
    assert.equal(metaContent(html, "property", "og:url"), expectedUrl);
    assert.equal(metaContent(html, "property", "og:title"), htmlEscape(title));
    assert.equal(metaContent(html, "property", "og:description"), htmlEscape(description));
    assert.equal(metaContent(html, "property", "og:image"), imageUrl);
    assert.equal(metaContent(html, "property", "og:image:alt"), htmlEscape(project.image ? project.imageAlt : siteConfig.socialPreviewAlt));
    assert.equal(metaContent(html, "name", "twitter:card"), "summary_large_image");
    assert.equal(metaContent(html, "name", "twitter:title"), htmlEscape(title));
    assert.equal(metaContent(html, "name", "twitter:description"), htmlEscape(description));
    assert.equal(metaContent(html, "name", "twitter:image"), imageUrl);
    assert.equal(metaContent(html, "name", "twitter:image:alt"), htmlEscape(project.image ? project.imageAlt : siteConfig.socialPreviewAlt));
    assert.doesNotMatch(html, /\{\{[A-Z_]+\}\}/);
    assert.ok(fs.existsSync(path.join(root, imagePath)));
    assert.ok(!titles.has(title), `duplicate title: ${title}`);
    assert.ok(!descriptions.has(description), `duplicate description: ${description}`);
    assert.ok(!canonicals.has(expectedUrl), `duplicate canonical URL: ${expectedUrl}`);
    titles.add(title);
    descriptions.add(description);
    canonicals.add(expectedUrl);
  });
});

test("generated detail-page files stay synchronized with the catalog", function () {
  const actual = fs.readdirSync(path.join(root, "project-details")).filter(function (file) { return file.endsWith(".html"); }).sort();
  const expected = catalog.projects.map(function (project) { return project.id + ".html"; }).sort();
  assert.deepEqual(actual, expected);
});

test("HTML uses the canonical name and the renamed CV file", function () {
  const htmlFiles = listHtmlFiles();
  htmlFiles.forEach(function (file) {
    const html = read(file);
    assert.doesNotMatch(html, /Youssef Hesham/);
    assert.doesNotMatch(html, /Youssef(?:%20| )Seleem(?:%20| )CSR(?:%20| )CV\.pdf/i);
    if (html.includes("Youssef-Seleem-Resume-2026.pdf")) {
      assert.match(html, /href="[^"]*Youssef-Seleem-Resume-2026\.pdf"/);
    }
  });
  assert.ok(fs.existsSync(path.join(root, "Youssef-Seleem-Resume-2026.pdf")));
});

test("contact details are obfuscated in source and links retain accessible labels", function () {
  const html = read("index.html");
  const emailPattern = /[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/i;
  assert.doesNotMatch(html, emailPattern);
  const mailto = html.match(/mailto:([^"]+)/);
  assert.ok(mailto, "missing email link");
  assert.match(mailto[1], /^(?:&#x[0-9a-f]{2};)+$/i);
  const decodedEmail = mailto[1].replace(/&#x([0-9a-f]{2});/gi, function (_match, hex) {
    return String.fromCharCode(parseInt(hex, 16));
  });
  assert.match(decodedEmail, emailPattern);

  const phoneLinks = Array.from(html.matchAll(/<a\b[^>]*data-phone-contact="([^"]+)"[^>]*>/g), function (match) { return match[0]; });
  assert.ok(phoneLinks.length >= 2);
  phoneLinks.forEach(function (tag) {
    const values = ["country", "part-a", "part-b", "part-c"].map(function (part) {
      const match = tag.match(new RegExp(`data-phone-${part}="(\\d+)"`));
      assert.ok(match, `missing phone part ${part}`);
      return match[1];
    });
    assert.doesNotMatch(html, new RegExp(values.join("")));
  });
  assert.match(html, /parts\.join\(''\)/);

  ["LinkedIn", "GitHub", "Instagram"].forEach(function (label) {
    assert.equal((html.match(new RegExp(`aria-label="${label}"`, "g")) || []).length, 2);
    assert.equal((html.match(new RegExp(`<span>${label}<\\/span>`, "g")) || []).length, 2);
  });
});

test("mobile nav is hidden before deferred JavaScript and icon ligatures cannot flash as text", function () {
  const htmlFiles = listHtmlFiles();
  const navPages = htmlFiles.filter(function (file) { return read(file).includes('id="mobile-menu-btn"'); });
  assert.ok(navPages.length >= 5);
  navPages.forEach(function (file) {
    const html = read(file);
    const bootstrap = html.indexOf("document.documentElement.classList.replace('no-js', 'js')");
    const stylesheet = html.indexOf('rel="stylesheet"');
    assert.ok(bootstrap >= 0 && stylesheet > bootstrap, `early JS class bootstrap missing from ${file}`);
  });
  const css = read("tailwind.input.css");
  assert.match(css, /\.no-js \.material-symbols-outlined[\s\S]*?visibility:\s*hidden/);
  assert.match(css, /\.js:not\(\.icons-ready\) \.material-symbols-outlined[\s\S]*?visibility:\s*hidden/);
});

test("projects without a cover use the existing site social-preview image", function () {
  const project = { id: "no-cover-project", title: "No Cover", description: "A test entry." };
  const metadata = buildProjectPageMetadata(project, siteConfig);
  assert.equal(metadata.imageUrl, new URL("/og-card.png", siteConfig.origin).href);
  assert.equal(metadata.imageAlt, siteConfig.socialPreviewAlt);
});

test("sitemap contains real main pages and every project page, and omits templates and staging", function () {
  const xml = read("sitemap.xml");
  const urls = Array.from(xml.matchAll(/<loc>([^<]+)<\/loc>/g), function (match) {
    return match[1].replace(/&amp;/g, "&").replace(/&apos;/g, "'");
  });
  const expected = siteConfig.sitemapPages.map(function (page) { return new URL(page, siteConfig.origin).href; })
    .concat(catalog.projects.map(function (project) {
      return new URL(`/project-details/${encodeURIComponent(project.id)}.html`, siteConfig.origin).href;
    }));

  assert.deepEqual(urls, expected);
  assert.equal(new Set(urls).size, urls.length);
  urls.forEach(function (url) {
    const pathname = new URL(url).pathname;
    const file = pathname === "/" ? "index.html" : decodeURIComponent(pathname.slice(1));
    assert.ok(fs.existsSync(path.join(root, file)), `sitemap points to missing page: ${url}`);
    assert.doesNotMatch(url, /\/project-details-template\.html|\/_INBOX\/|\/Personal%20projects\//i);
  });
  assert.match(read("robots.txt"), new RegExp(`^Sitemap: ${siteConfig.origin.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}/sitemap\\.xml$`, "m"));
});

test("the static catalog keeps all project cards and links available without JavaScript", function () {
  const html = read("landing_page_projects.html");
  const cardCount = Array.from(html.matchAll(/<li class="project-item"[^>]*data-project-entry/g)).length;
  assert.equal(cardCount, catalog.projects.length);
  assert.match(html, /<div class="project-filter-bar[^>]*data-project-filters hidden>/);
  assert.match(html, /data-project-status role="status" aria-live="polite"/);
  assert.match(html, /All project cards and detail links remain available without JavaScript\./);
  assert.doesNotMatch(html, /<li class="project-item"[^>]*\shidden(?:\s|>)/);

  catalog.projects.forEach(function (project) {
    assert.match(html, new RegExp(`href="project-details/${project.id}\\.html"`));
    if (project.image) assert.ok(fs.existsSync(path.join(root, project.image)));
    (project.resources || []).forEach(function (resource) {
      if (/^https?:\/\//i.test(resource.url)) return;
      const localPath = decodeURIComponent(resource.url.split(/[?#]/, 1)[0]);
      assert.ok(fs.existsSync(path.join(root, localPath)), `missing resource for ${project.id}: ${resource.url}`);
    });
  });
});

test("project-card and generated detail images lazy-load and decode asynchronously", function () {
  const projectPage = read("landing_page_projects.html");
  const cardImages = Array.from(projectPage.matchAll(/<img\b[^>]*class="project-art-image"[^>]*>/g), function (match) { return match[0]; });
  const pageImages = Array.from(projectPage.matchAll(/<img\b[^>]*class="(?:project-art-image|project-feature-image)"[^>]*>/g), function (match) { return match[0]; });
  const imageProjects = catalog.projects.filter(function (project) { return Boolean(project.image); });
  assert.equal(cardImages.length, imageProjects.length);
  assert.equal(pageImages.length, imageProjects.length + catalog.projects.filter(function (project) { return project.featured; }).length);
  pageImages.forEach(function (tag) {
    assert.match(tag, /\bloading="lazy"/);
    assert.match(tag, /\bdecoding="async"/);
  });

  imageProjects.forEach(function (project) {
    const cardImage = cardImages.find(function (tag) { return tag.includes(`src="${project.image}"`); });
    assert.ok(cardImage, `missing static card image: ${project.id}`);
    assert.match(cardImage, /\bloading="lazy"/);
    assert.match(cardImage, /\bdecoding="async"/);

    const detailHtml = read(`project-details/${project.id}.html`);
    const detailImage = detailHtml.match(/<img\b[^>]*class="project-art-image"[^>]*>/);
    assert.ok(detailImage, `missing detail image: ${project.id}`);
    assert.match(detailImage[0], /\bloading="lazy"/);
    assert.match(detailImage[0], /\bdecoding="async"/);
  });

  assert.doesNotMatch(read("main.js"), /(?:innerHTML|outerHTML)\s*=|replaceChildren\s*\(|insertAdjacentHTML\s*\(/);
});

test("a bookmarked valid category loads and restores the project-list anchor", function () {
  const page = createProjectPage("https://ss-sauron.github.io/landing_page_projects.html?category=hardware-tinkering-mods");
  assert.equal(new URL(page.window.location.href).hash, "#project-list");
  assert.equal(page.buttons[0].attributes["aria-pressed"], "false");
  assert.equal(page.buttons[2].attributes["aria-pressed"], "true");
  assert.deepEqual(page.entries.map(function (entry) { return entry.hidden; }), [true, false, false]);
  assert.equal(page.featured.hidden, true);
  assert.equal(page.status.textContent, "Showing 2 projects in Hardware, Tinkering & Mods.");
});

test("invalid category values safely reset to all projects and preserve an existing anchor", function () {
  const page = createProjectPage("https://ss-sauron.github.io/landing_page_projects.html?category=unknown#project-list");
  const url = new URL(page.window.location.href);
  assert.equal(url.searchParams.has("category"), false);
  assert.equal(url.hash, "#project-list");
  assert.equal(page.buttons[0].attributes["aria-pressed"], "true");
  assert.deepEqual(page.entries.map(function (entry) { return entry.hidden; }), [false, false, false]);
  assert.equal(page.featured.hidden, false);
  assert.equal(page.status.textContent, "Showing all 3 projects.");
});

test("filter buttons update URL, aria state, visible count, and browser Back/Forward state", function () {
  const page = createProjectPage("https://ss-sauron.github.io/landing_page_projects.html");
  page.buttons[1].click();
  assert.equal(new URL(page.window.location.href).searchParams.get("category"), "spreadsheets-tools-guides");
  assert.equal(new URL(page.window.location.href).hash, "#project-list");
  assert.equal(page.buttons[1].attributes["aria-pressed"], "true");
  assert.equal(page.status.textContent, "Showing 1 project in Spreadsheets, Tools & Guides.");

  page.buttons[2].click();
  assert.equal(page.buttons[2].attributes["aria-pressed"], "true");
  page.window.history.go(-1);
  assert.equal(page.buttons[1].attributes["aria-pressed"], "true");
  assert.equal(page.status.textContent, "Showing 1 project in Spreadsheets, Tools & Guides.");
  page.window.history.go(-1);
  assert.equal(page.buttons[0].attributes["aria-pressed"], "true");
  assert.equal(page.status.textContent, "Showing all 3 projects.");
  page.window.history.go(1);
  assert.equal(page.buttons[1].attributes["aria-pressed"], "true");

  page.buttons[0].click();
  assert.equal(new URL(page.window.location.href).searchParams.has("category"), false);
  assert.equal(new URL(page.window.location.href).hash, "#project-list");
  assert.deepEqual(page.entries.map(function (entry) { return entry.hidden; }), [false, false, false]);
});
