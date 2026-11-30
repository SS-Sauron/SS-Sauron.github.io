const fs = require("node:fs");
const path = require("node:path");
const catalog = require("../project-catalog.js");

const root = path.resolve(__dirname, "..");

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

function renderHomeCategory(category, index) {
  const url = "landing_page_projects.html?category=" + encodeURIComponent(category.id) + "#project-list";
  const sequence = String(index + 1).padStart(2, "0") + "/" + String(catalog.categories.length).padStart(2, "0");
  return [
    '            <li>',
    '              <a class="group flex items-center justify-between gap-3 p-4 sm:p-5 border-l-2 border-l-transparent hover:border-l-teal-accent hover:bg-nested focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-accent focus-visible:ring-inset transition-colors" href="' + escapeHtml(url) + '">',
    '                <span class="flex items-start sm:items-center gap-3.5 min-w-0">',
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

function renderProject(project, category) {
  const tags = project.tags.map(function (tag) {
    return "<span>" + escapeHtml(tag) + "</span>";
  }).join("");

  const detailUrl = "project-detail.html?id=" + encodeURIComponent(project.id);
  const projectLink = '<a class="project-card-link" href="' + escapeHtml(detailUrl) + '">View project <span class="material-symbols-outlined" aria-hidden="true">arrow_forward</span></a>';
  const externalLink = project.url && project.linkLabel
    ? '<a class="project-card-external-link" href="' + escapeHtml(project.url) + '" target="_blank" rel="noopener noreferrer">' + escapeHtml(project.linkLabel) + "</a>"
    : "";
  const imageClass = project.image ? " has-image" : "";
  const imageLabel = project.image ? " project image" : " image placeholder";
  const image = project.image
    ? '<img class="project-art-image" src="' + escapeHtml(project.image) + '" alt="' + escapeHtml(project.imageAlt || "") + '" loading="lazy" decoding="async">'
    : "";

  return [
    '        <li class="project-item" data-project-entry data-project-categories="' + escapeHtml(project.category) + '">',
    '          <article class="project-card">',
    '            <div class="project-card-copy">',
    '              <div class="project-card-meta">',
    '                <span class="project-category-label">' + escapeHtml(category.name) + "</span>",
    '                <span class="project-kind">' + escapeHtml(project.section + " · " + project.kind) + "</span>",
    "              </div>",
    '              <h2><a href="' + escapeHtml(detailUrl) + '">' + escapeHtml(project.title) + "</a></h2>",
    "              <p>" + escapeHtml(project.description) + "</p>",
    '              <div class="project-tags">' + tags + "</div>",
    "              " + projectLink,
    externalLink ? "              " + externalLink : "",
    "            </div>",
    '            <figure class="project-art project-art--' + escapeHtml(project.category) + imageClass + '" aria-label="' + escapeHtml(project.title + imageLabel) + '">',
    image ? "              " + image : "",
    '              <div class="project-art-frame" aria-hidden="true"><span class="material-symbols-outlined">' + escapeHtml(project.icon || category.icon) + "</span></div>",
    "              <figcaption>" + (project.image ? "PROJECT PHOTO" : "PHOTO / SCAN TO ADD") + "</figcaption>",
    "            </figure>",
    "          </article>",
    "        </li>"
  ].join("\n");
}

const categoryById = new Map(catalog.categories.map(function (category) {
  return [category.id, category];
}));
const counts = new Map(catalog.categories.map(function (category) {
  return [category.id, 0];
}));

catalog.projects.forEach(function (project) {
  if (!categoryById.has(project.category)) {
    throw new Error("Unknown category for project " + project.id + ": " + project.category);
  }
  counts.set(project.category, counts.get(project.category) + 1);
});

const homeCategories = catalog.categories.map(function (category, index) {
  return renderHomeCategory(category, index);
}).join("\n");

replaceMarkedBlock(
  "index.html",
  "<!-- PROJECT_CATEGORIES_START -->",
  "<!-- PROJECT_CATEGORIES_END -->",
  homeCategories
);

const categoryCount = catalog.projects.length + " Items · " + String(catalog.categories.length).padStart(2, "0") + " Collections";
const homePath = path.join(root, "index.html");
let homeHtml = fs.readFileSync(homePath, "utf8");
homeHtml = homeHtml.replace(
  /(<p class="font-mono text-xs text-ink-muted" data-project-category-count>)[\s\S]*?(<\/p>)/,
  "$1" + escapeHtml(categoryCount) + "$2"
);
fs.writeFileSync(homePath, homeHtml);

const cards = catalog.projects.map(function (project) {
  return renderProject(project, categoryById.get(project.category));
}).join("\n");

replaceMarkedBlock(
  "landing_page_projects.html",
  "<!-- PROJECT_CARDS_START -->",
  "<!-- PROJECT_CARDS_END -->",
  cards
);

const statusText = catalog.projects.length + " projects across " + catalog.categories.length + " collections";
const projectPath = path.join(root, "landing_page_projects.html");
let projectHtml = fs.readFileSync(projectPath, "utf8");
projectHtml = projectHtml.replace(
  /(<p class="font-mono text-xs text-ink-muted" data-project-status aria-live="polite">)[\s\S]*?(<\/p>)/,
  "$1" + escapeHtml(statusText) + "$2"
);
fs.writeFileSync(projectPath, projectHtml);
