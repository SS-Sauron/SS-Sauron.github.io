const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const test = require("node:test");
const vm = require("node:vm");

const root = path.resolve(__dirname, "..");
const catalog = require("../project-catalog.js");
const siteConfig = require("../site-config.json");
const { buildProjectPageMetadata } = require("../scripts/project-page-metadata.js");
const { imageDimensions } = require("../scripts/build-project-pages.js");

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

function decodeHtmlEntities(value) {
  return value.replace(/&#x([0-9a-f]+);/gi, function (_match, hex) {
    return String.fromCharCode(parseInt(hex, 16));
  });
}

function assertImageDimensions(tag, imagePath) {
  const actual = imageDimensions(path.join(root, imagePath));
  const width = tag.match(/\bwidth="(\d+)"/);
  const height = tag.match(/\bheight="(\d+)"/);
  assert.ok(width && height, `missing intrinsic image dimensions for ${imagePath}`);
  assert.equal(Number(width[1]), actual.width, `incorrect image width for ${imagePath}`);
  assert.equal(Number(height[1]), actual.height, `incorrect image height for ${imagePath}`);
}

function getTimelineScript() {
  const scripts = Array.from(read("timeline.html").matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/g));
  const match = scripts.find(function (script) { return script[2].includes("const list = document.querySelector('.timeline-list')"); });
  assert.ok(match, "timeline animation script should be present before shared navigation code");
  return match[2];
}

function runTimelineScript(document, window) {
  vm.runInNewContext(getTimelineScript(), { document, window });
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
    const title = project.title + " | " + siteConfig.ownerName;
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
    const jsonLdMatch = html.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/);
    assert.ok(jsonLdMatch, `missing CreativeWork JSON-LD on ${project.id}`);
    const parsedSchema = JSON.parse(jsonLdMatch[1]);
    assert.equal(parsedSchema["@type"], "CreativeWork");
    assert.equal(parsedSchema.url, expectedUrl);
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
  const staleName = ["Youssef", "Hesham"].join(" ");
  htmlFiles.forEach(function (file) {
    const html = read(file);
    assert.ok(!html.includes(staleName), `stale owner name in ${file}`);
    assert.doesNotMatch(html, /Youssef(?:%20| )Seleem(?:%20| )CSR(?:%20| )CV\.pdf/i);
    if (html.includes("Youssef-Seleem-Resume-2026.pdf")) {
      assert.match(html, /href="[^"]*Youssef-Seleem-Resume-2026\.pdf"/);
    }
  });
  assert.ok(fs.existsSync(path.join(root, "Youssef-Seleem-Resume-2026.pdf")));
  assert.equal(require("../package.json").name, "youssef-seleem-portfolio");
  assert.equal(siteConfig.ownerName, "Youssef Seleem");
  const homepage = read("index.html");
  assert.match(homepage, /<title>Youssef Seleem\b/);
  assert.match(homepage, /<meta name="author" content="Youssef Seleem">/);
  assert.match(homepage, /<meta property="og:title" content="Youssef Seleem\b/);
  assert.match(homepage, /<meta name="twitter:title" content="Youssef Seleem\b/);
});

test("contact details are obfuscated in source and links retain accessible labels", function () {
  const html = read("index.html");
  const emailPattern = /[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/i;
  assert.doesNotMatch(html, emailPattern);
  const mailto = html.match(/mailto:([^"]+)/);
  assert.ok(mailto, "missing email link");
  assert.match(mailto[1], /^(?:&#x[0-9a-f]{2};)+$/i);
  const decodedEmail = decodeHtmlEntities(mailto[1]);
  assert.match(decodedEmail, emailPattern);
  assert.match(html, new RegExp('>' + mailto[1].replace(/[.*+?^${}()|[\]\\]/g, "\\$&") + '<'));

  const phoneLinks = Array.from(html.matchAll(/<a\b[^>]*data-phone-contact="([^"]+)"[^>]*>/g), function (match) { return match[0]; });
  assert.ok(phoneLinks.length >= 2);
  phoneLinks.forEach(function (tag) {
    const kind = tag.match(/data-phone-contact="([^"]+)"/)[1];
    const values = ["country", "part-a", "part-b", "part-c"].map(function (part) {
      const match = tag.match(new RegExp(`data-phone-${part}="(\\d+)"`));
      assert.ok(match, `missing phone part ${part}`);
      return match[1];
    });
    const phone = values.join("");
    assert.doesNotMatch(html, new RegExp(phone));
    const href = tag.match(/href="([^"]+)"/)[1];
    const decodedHref = decodeHtmlEntities(href);
    assert.equal(decodedHref, kind === "whatsapp" ? "https://wa.me/" + phone : "tel:+" + phone);
  });
  const phoneDisplays = Array.from(html.matchAll(/<span data-phone-display[^>]*>([^<]+)<\/span>/g), function (match) {
    return decodeHtmlEntities(match[1]);
  });
  assert.deepEqual(phoneDisplays, ["+20 120 461 2138", "+20 108 036 2535"], "both phone numbers should be readable without JavaScript");
  const secondaryWhatsapp = phoneLinks.some(function (tag) {
    return tag.includes('data-phone-contact="whatsapp"') && tag.includes('data-phone-part-a="108"');
  });
  assert.equal(secondaryWhatsapp, false, "secondary CV phone number must be call-only");
  assert.match(html, /parts\.join\(''\)/);
  assert.match(read("favicon.svg"), />YS<\/text>/);
  assert.doesNotMatch(read("favicon.svg"), />YH<\/text>/);

  ["LinkedIn", "GitHub", "Instagram"].forEach(function (label) {
    assert.equal((html.match(new RegExp(`aria-label="${label}"`, "g")) || []).length, 2);
    assert.equal((html.match(new RegExp(`<span>${label}<\\/span>`, "g")) || []).length, 2);
  });
});

test("main navigation links consistently include Contact before Timeline and timeline routes to the Projects catalog", function () {
  const indexHtml = read("index.html");
  assert.match(indexHtml, /href="#contact"\s+data-section="contact">Contact<\/a>/);
  assert.doesNotMatch(indexHtml, /max-w-\[90rem\]/);

  const timelineHtml = read("timeline.html");
  assert.match(timelineHtml, /href="landing_page_projects\.html">Projects<\/a>/);
  assert.match(timelineHtml, /href="index\.html#contact">Contact<\/a>/);
  assert.match(timelineHtml, /id="mobile-nav"[\s\S]*?Youssef-Seleem-Resume-2026\.pdf/);

  const projectsHtml = read("landing_page_projects.html");
  assert.match(projectsHtml, /href="index\.html#contact">Contact<\/a>/);

  ["index.html", "landing_page_projects.html", "timeline.html", "project-detail.html", "project-details/roi-sheet.html"].forEach(function (file) {
    const html = read(file);
    assert.match(html, /Projects<\/a>[\s\S]*?Contact<\/a>[\s\S]*?Timeline<\/a>/, `expected Contact before Timeline in ${file}`);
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
  assert.match(css, /font-family:\s*"Material Symbols Outlined";[\s\S]*?font-display:\s*swap/);
  assert.doesNotMatch(read("main.js"), /document\.fonts\.load\s*\(/);
  assert.doesNotMatch(htmlFiles.map(read).join("\n"), /preload[^\n]+material-symbols-outlined/);
  ["index.html", "landing_page_projects.html", "timeline.html", "project-detail.html", "project-details/roi-sheet.html"].forEach(function (file) {
    assert.doesNotMatch(read(file), /class="[^"]*\bmaterial-symbols-outlined\b/, `UI chrome should use inline SVGs in ${file}`);
  });
});

test("timeline script handles missing elements and optional APIs, and respects reduced motion", function () {
  const emptyWindow = { addEventListener() { } };
  assert.doesNotThrow(function () {
    runTimelineScript({ querySelector() { return null; } }, emptyWindow);
  });

  const list = { querySelectorAll() { return []; } };
  const wrapperWithoutSvg = { querySelector() { return null; } };
  assert.doesNotThrow(function () {
    runTimelineScript({ querySelector(selector) { return selector === ".timeline-list" ? list : wrapperWithoutSvg; } }, emptyWindow);
  });

  const scrollListeners = new Map();
  let trackDrawCount = 0;
  const track = { setAttribute() { trackDrawCount += 1; }, getTotalLength() { return 120; } };
  const progress = { setAttribute() { }, style: {} };
  const svg = {
    setAttribute() { },
    querySelector(selector) { return selector === ".timeline-spine__track" ? track : progress; }
  };
  const node = { getBoundingClientRect() { return { left: 30, top: 40, width: 32, height: 32 }; } };
  const item = {
    getBoundingClientRect() { return { top: 40, bottom: 300 }; },
    querySelector() { return node; },
    classList: { toggle() { } }
  };
  const completeList = { querySelectorAll() { return [item]; } };
  const wrapper = {
    clientWidth: 100,
    offsetHeight: 400,
    getBoundingClientRect() { return { left: 0, top: 0 }; },
    querySelector() { return svg; }
  };
  const window = {
    scrollY: 0,
    innerHeight: 800,
    addEventListener(type, callback) { scrollListeners.set(type, callback); },
    matchMedia() { return { matches: true }; }
  };
  const document = {
    documentElement: { clientHeight: 800 },
    querySelector(selector) { return selector === ".timeline-list" ? completeList : wrapper; }
  };

  assert.doesNotThrow(function () { runTimelineScript(document, window); });
  assert.equal(progress.style.display, "none");
  const geometryDraws = trackDrawCount;
  assert.doesNotThrow(function () { scrollListeners.get("scroll")(); });
  assert.equal(trackDrawCount, geometryDraws, "scroll updates should not rebuild the SVG path");

  const optionalApiListeners = new Map();
  const olderWindow = {
    scrollY: 0,
    innerHeight: 800,
    addEventListener(type, callback) { optionalApiListeners.set(type, callback); },
    setTimeout(callback) { callback(); return 0; }
  };
  assert.doesNotThrow(function () { runTimelineScript(document, olderWindow); });
  const olderBrowserDraws = trackDrawCount;
  assert.doesNotThrow(function () { optionalApiListeners.get("scroll")(); });
  assert.equal(trackDrawCount, olderBrowserDraws, "fallback scroll scheduling should update progress without redrawing geometry");
  assert.match(read("tailwind.input.css"), /prefers-reduced-motion:\s*reduce/);
  assert.match(read("tailwind.input.css"), /\.no-js \.timeline-list-wrap::before/);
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

test("project-card and generated detail images use measured dimensions and appropriate loading", function () {
  const projectPage = read("landing_page_projects.html");
  const cardImages = Array.from(projectPage.matchAll(/<img\b[^>]*class="project-art-image"[^>]*>/g), function (match) { return match[0]; });
  const featureImages = Array.from(projectPage.matchAll(/<img\b[^>]*class="project-feature-image"[^>]*>/g), function (match) { return match[0]; });
  const imageProjects = catalog.projects.filter(function (project) { return Boolean(project.image); });
  const featuredProjects = catalog.projects.filter(function (project) { return project.featured; });
  assert.equal(cardImages.length, imageProjects.length);
  assert.equal(featureImages.length, featuredProjects.length);

  featureImages.forEach(function (tag, index) {
    assert.match(tag, index === 0 ? /\bloading="eager"/ : /\bloading="lazy"/);
    assert.match(tag, /\bdecoding="async"/);
    if (index === 0) assert.match(tag, /\bfetchpriority="high"/);
    else assert.doesNotMatch(tag, /\bfetchpriority=/);
    const project = featuredProjects[index];
    const imagePath = project.cardImage || project.image;
    assert.ok(tag.includes(`src="${imagePath}"`));
    assertImageDimensions(tag, imagePath);
  });

  imageProjects.forEach(function (project) {
    const cardImagePath = project.cardImage || project.image;
    const cardImage = cardImages.find(function (tag) { return tag.includes(`src="${cardImagePath}"`); });
    assert.ok(cardImage, `missing static card image: ${project.id}`);
    assert.match(cardImage, /\bloading="lazy"/);
    assert.match(cardImage, /\bdecoding="async"/);
    assertImageDimensions(cardImage, cardImagePath);

    const detailHtml = read(`project-details/${project.id}.html`);
    const detailImage = detailHtml.match(/<img\b[^>]*class="project-art-image"[^>]*>/);
    assert.ok(detailImage, `missing detail image: ${project.id}`);
    assert.match(detailImage[0], /\bloading="lazy"/);
    assert.doesNotMatch(detailImage[0], /\bfetchpriority=/);
    assert.match(detailImage[0], /\bdecoding="async"/);
    const detailSource = project.cardImage || project.image;
    assert.ok(detailImage[0].includes(`src="../${detailSource}"`), `detail page should use its responsive source: ${project.id}`);
    assertImageDimensions(detailImage[0], detailSource);
    if (project.cardImage) {
      const cardWidth = imageDimensions(path.join(root, project.cardImage)).width;
      const fullWidth = imageDimensions(path.join(root, project.image)).width;
      assert.ok(detailImage[0].includes(`srcset="../${project.cardImage} ${cardWidth}w, ../${project.image} ${fullWidth}w"`));
      assert.match(detailImage[0], /\bsizes="\(max-width: 767px\) calc\(100vw - 4\.5rem\), 35vw"/);
    }
  });

  const portrait = read("index.html").match(/<img\b[^>]*class="portrait-placeholder__image"[^>]*>/);
  assert.ok(portrait, "homepage portrait should exist");
  assertImageDimensions(portrait[0], "assets/images/youssef-seleem.webp");
  assert.match(portrait[0], /\bloading="eager"/);
  assert.match(portrait[0], /\bfetchpriority="high"/);
  assert.match(portrait[0], /\bsrcset="[^"]*youssef-seleem-480\.webp 480w[^"]*youssef-seleem-720\.webp 720w[^"]*youssef-seleem-960\.webp 960w[^"]*youssef-seleem-1280\.webp 1280w[^"]*"/);
  assert.match(portrait[0], /\bsizes="\(min-width: 1024px\) 30rem, \(min-width: 576px\) 34rem, calc\(100vw - 4rem\)"/);
  assert.doesNotMatch(read("index.html"), /<body[\s\S]*<style>/, "homepage should not inline <style> inside <body>");
  const timelineHtml = read("timeline.html");
  const timelineImages = Array.from(timelineHtml.matchAll(/<img\b[^>]*src="(assets\/projects\/timeline\/[^"]+)"[^>]*>/g));
  assert.equal(timelineImages.length, 4, "timeline milestones should include all 4 local photos");
  timelineImages.forEach(function (match) {
    assertImageDimensions(match[0], match[1]);
    assert.doesNotMatch(match[0], /\bloading="lazy"/);
  });
  [480, 720, 960, 1280].forEach(function (width) {
    const responsivePortrait = path.join(root, `assets/images/youssef-seleem-${width}.webp`);
    assert.ok(fs.existsSync(responsivePortrait), `missing responsive portrait: ${width}px`);
    assert.equal(imageDimensions(responsivePortrait).width, width);
  });
  const sourceCss = read("tailwind.input.css");
  assert.match(sourceCss, /assets\/fonts\/material-symbols-ui\.woff2/);
  assert.match(sourceCss, /assets\/fonts\/newsreader-italic-quote\.woff2/);
  assert.equal((sourceCss.match(/@media\s*\(prefers-reduced-motion:\s*reduce\)/g) || []).length, 1, "reduced-motion media query should be consolidated");
  assert.match(sourceCss, /@media print\b/);
  assert.ok(fs.statSync(path.join(root, "assets/fonts/material-symbols-ui.woff2")).size < 10 * 1024, "icon font should only contain the symbols used by the UI");
  assert.ok(fs.statSync(path.join(root, "assets/fonts/newsreader-italic-quote.woff2")).size < 16 * 1024, "quote font should only contain glyphs used by its homepage text");
  catalog.projects.forEach(function (project) {
    if (!project.image) return;
    assert.ok(project.cardImage, `expected optimized cardImage for ${project.id}`);
    assert.ok(fs.statSync(path.join(root, project.cardImage)).size < fs.statSync(path.join(root, project.image)).size, `responsive project card should be smaller than its original: ${project.cardImage}`);
    assert.ok(imageDimensions(path.join(root, project.cardImage)).width <= 840, `expected <= 840px card width for ${project.cardImage}`);
  });

  assert.doesNotMatch(read("main.js"), /(?:innerHTML|outerHTML)\s*=|replaceChildren\s*\(|insertAdjacentHTML\s*\(/);
});

test("filter initialization preserves the static project card nodes", function () {
  const page = createProjectPage("https://ss-sauron.github.io/landing_page_projects.html");
  const cardNodes = page.entries.slice();
  page.buttons[2].click();
  page.buttons[1].click();
  assert.equal(page.entries.length, cardNodes.length);
  cardNodes.forEach(function (node, index) { assert.equal(page.entries[index], node); });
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

test("homepage scrollspy highlights Contact at page bottom and mobile nav closes on outside click", async function () {
  function makeClassList(initial = []) {
    const classes = new Set(initial);
    return {
      add(name) { classes.add(name); },
      remove(name) { classes.delete(name); },
      toggle(name, force) {
        if (force === undefined) {
          if (classes.has(name)) classes.delete(name);
          else classes.add(name);
        } else if (force) classes.add(name);
        else classes.delete(name);
      },
      has(name) { return classes.has(name); }
    };
  }

  function makeNavLink(section) {
    return {
      dataset: { section },
      attributes: {},
      classList: makeClassList(["nav-link"]),
      setAttribute(name, value) { this.attributes[name] = value; },
      removeAttribute(name) { delete this.attributes[name]; }
    };
  }

  const navLinks = ["hero", "about", "projects", "contact"].map(makeNavLink);
  const tops = { hero: 0, about: 900, projects: 1800, contact: 2500 };
  const sections = new Map(Object.keys(tops).map(function (id) {
    return [id, { id, getBoundingClientRect() { return { top: tops[id] - windowState.scrollY }; } }];
  }));

  const docListeners = new Map();
  const winListeners = new Map();
  const windowState = { scrollY: 0, innerHeight: 900 };
  const headerEl = { contains(target) { return target === menuBtn || target === mobileNav; } };
  const menuListeners = new Map();
  const menuBtn = {
    attributes: { "aria-expanded": "false" },
    setAttribute(name, value) { this.attributes[name] = value; },
    getAttribute(name) { return this.attributes[name]; },
    addEventListener(type, cb) { menuListeners.set(type, cb); },
    closest() { return headerEl; },
    focus() {}
  };
  const mobileNav = {
    dataset: { open: "false" },
    querySelectorAll() { return []; },
    contains(target) { return target === mobileNav; }
  };

  let copiedValue = "";
  const copyLabel = { textContent: "Copy" };
  const copyStatus = { textContent: "" };
  const copyListeners = new Map();
  const copyButton = {
    hidden: true,
    dataset: { emailUser: "Youssefseleem47", emailDomain: "gmail.com" },
    attributes: {},
    querySelector(sel) { return sel === "[data-copy-label]" ? copyLabel : null; },
    addEventListener(type, cb) { copyListeners.set(type, cb); },
    setAttribute(name, value) { this.attributes[name] = value; }
  };

  const document = {
    documentElement: { dataset: {}, classList: makeClassList(["js"]), clientHeight: 900, scrollHeight: 2800 },
    getElementById(id) {
      if (id === "mobile-menu-btn") return menuBtn;
      if (id === "mobile-nav") return mobileNav;
      return sections.get(id) || null;
    },
    querySelector(sel) { return sel === "[data-copy-status]" ? copyStatus : null; },
    querySelectorAll(sel) {
      if (sel === "[data-copy-email]") return [copyButton];
      if (sel === ".nav-link[data-section]") return navLinks;
      return [];
    },
    addEventListener(type, cb) { docListeners.set(type, cb); }
  };

  const window = {
    get scrollY() { return windowState.scrollY; },
    get innerHeight() { return windowState.innerHeight; },
    location: { hash: "" },
    addEventListener(type, cb) { winListeners.set(type, cb); },
    requestAnimationFrame(cb) { cb(); },
    setTimeout() { return 1; },
    clearTimeout() {}
  };

  const navigator = {
    clipboard: {
      writeText(value) {
        copiedValue = value;
        return Promise.resolve();
      }
    }
  };

  vm.runInNewContext(read("main.js"), { document, window, navigator, URL });

  assert.equal(navLinks[0].attributes["aria-current"], "location");
  windowState.scrollY = 1900;
  winListeners.get("scroll")();
  assert.equal(navLinks[3].attributes["aria-current"], "location");
  assert.equal(navLinks[2].attributes["aria-current"], undefined);

  menuListeners.get("click")();
  assert.equal(mobileNav.dataset.open, "true");
  docListeners.get("click")({ target: { outside: true } });
  assert.equal(mobileNav.dataset.open, "false");

  assert.equal(copyButton.hidden, false);
  copyListeners.get("click")();
  await Promise.resolve();
  assert.equal(copiedValue, "Youssefseleem47@gmail.com");
  assert.equal(copyLabel.textContent, "Copied");
  assert.equal(copyStatus.textContent, "Email address copied to clipboard.");
});

test("requested catalog and copy updates stay synchronized across built pages", function () {
  const indexHtml = read("index.html");
  assert.match(indexHtml, /There is an opportunity[\s\S]*success[\s\S]*failure/);
  assert.doesNotMatch(indexHtml, /Hi, I'm/);

  const projectsHtml = read("landing_page_projects.html");
  assert.doesNotMatch(projectsHtml, /Military Days Photo Archive|military-days-photo/);
  assert.doesNotMatch(projectsHtml, /project-card-external-link/);
  assert.doesNotMatch(projectsHtml, /Examples spanning a reusable workbook/);
  assert.doesNotMatch(projectsHtml, /Open a project for its overview, type, focus areas, images, and available materials\./);

  const githubDetail = read("project-details/github-repositories.html");
  assert.match(githubDetail, /https:\/\/github\.com\/SS-Sauron/);

  const phoneDetail = read("project-details/custom-phone-os-flashing.html");
  assert.match(phoneDetail, /assets\/projects\/custom-phone-os-flashing\/images\/flashing-steps\.webp/);
  assert.equal(fs.existsSync(path.join(root, "project-details/military-days-photo.html")), false);

  ["index.html", "timeline.html", "landing_page_projects.html"].forEach(function (page) {
    const html = read(page);
    const jsonLdMatch = html.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/);
    assert.ok(jsonLdMatch, `missing JSON-LD on ${page}`);
    assert.doesNotThrow(function () { JSON.parse(jsonLdMatch[1]); }, `invalid JSON-LD on ${page}`);
  });
  ["timeline.html", "landing_page_projects.html", "project-detail.html"].forEach(function (page) {
    const html = read(page);
    assert.ok(metaContent(html, "property", "og:image:width") === "1200", `missing og:image:width on ${page}`);
    assert.ok(metaContent(html, "name", "twitter:image:alt").length > 0, `missing twitter:image:alt on ${page}`);
  });

  const plannerPath = "assets/projects/credit-card-reference-guide/files/credit-card-billing-installment-planner.html";
  const plannerHtml = read(plannerPath);
  assert.match(plannerHtml, /rel="canonical" href="https:\/\/ss-sauron\.github\.io\/assets\/projects\/credit-card-reference-guide\/files\/credit-card-billing-installment-planner\.html"/);
  assert.match(plannerHtml, /class="portfolio-back-link" href="\.\.\/\.\.\/\.\.\/\.\.\/project-details\/credit-card-reference-guide\.html"/);
  assert.match(plannerHtml, /class="portfolio-back-secondary" href="\.\.\/\.\.\/\.\.\/\.\.\/landing_page_projects\.html"/);
  assert.match(plannerHtml, /backGuide:\s*"Back to Credit Card Reference Guide"/);
  assert.match(plannerHtml, /backGuide:\s*"العودة إلى دليل البطاقات الائتمانية"/);
  assert.match(plannerHtml, /gantt-today-pin--clear/);
  assert.ok(siteConfig.sitemapPages.includes("/" + plannerPath), "planner should be listed in site-config.json sitemapPages");
});
