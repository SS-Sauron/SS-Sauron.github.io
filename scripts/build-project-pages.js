const fs = require("node:fs");
const path = require("node:path");
const catalog = require("../project-catalog.js");
const siteConfig = require("../site-config.json");
const { buildProjectPageMetadata, safeJsonLd } = require("./project-page-metadata.js");

const root = path.resolve(__dirname, "..");
const detailsDirectory = path.join(root, "project-details");
const siteOrigin = new URL(siteConfig.origin);
const allowedPresentations = new Set(["archive", "record", "attempt", "prototype"]);
const downloadableExtensions = new Set([
  ".csv", ".doc", ".docx", ".gs", ".pdf", ".png", ".jpg", ".jpeg", ".py", ".webp",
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

function escapeXml(value) {
  return String(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

function absoluteSiteUrl(pathname) {
  return new URL(pathname, siteOrigin).href;
}

function validateSiteConfig() {
  if (siteOrigin.protocol !== "https:" || siteOrigin.pathname !== "/" || siteOrigin.search || siteOrigin.hash) {
    throw new Error("site-config.json origin must be an HTTPS site origin without a path, query, or fragment.");
  }
  if (!siteConfig.ownerName || !siteConfig.socialPreviewImage || !siteConfig.socialPreviewAlt) {
    throw new Error("site-config.json must define the owner name and fallback social preview image metadata.");
  }
  localFileForUrl(siteConfig.socialPreviewImage);
  if (!Array.isArray(siteConfig.sitemapPages) || siteConfig.sitemapPages.length === 0) {
    throw new Error("site-config.json must list the public main pages for the sitemap.");
  }

  const seen = new Set();
  siteConfig.sitemapPages.forEach(function (pageUrl) {
    if (typeof pageUrl !== "string" || !pageUrl.startsWith("/") || pageUrl.startsWith("//") || /[?#]/.test(pageUrl)) {
      throw new Error("Invalid sitemap page URL: " + pageUrl);
    }
    if (seen.has(pageUrl)) throw new Error("Duplicate sitemap page URL: " + pageUrl);
    seen.add(pageUrl);
    const relativePath = pageUrl === "/" ? "index.html" : decodeURIComponent(pageUrl.slice(1));
    localFileForUrl(relativePath);
  });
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
    if (project.caseStudy) {
      const caseStudyFields = ["purpose", "approach", "disciplines", "outcome", "lessonsLearned"];
      caseStudyFields.forEach(function (field) {
        const value = project.caseStudy[field];
        if (value !== undefined && value !== null && typeof value !== "string" && !(Array.isArray(value) && value.every(function (item) { return typeof item === "string"; }))) {
          throw new Error("Invalid case-study field " + field + " for project " + project.id);
        }
      });
      if (Object.keys(project.caseStudy).some(function (field) { return !caseStudyFields.includes(field); })) {
        throw new Error("Unknown case-study field for project " + project.id);
      }
    }

    if (project.image) {
      if (typeof project.imageAlt !== "string") throw new Error("Project image needs accurate alt text or an empty decorative alt: " + project.id);
      const imagePath = localFileForUrl(project.image);
      dimensions.set(project.image, imageDimensions(imagePath));
    }
    if (project.cardImage) {
      if (!project.image) throw new Error("A project card image needs its full project image: " + project.id);
      const cardImagePath = localFileForUrl(project.cardImage);
      const cardDimensions = imageDimensions(cardImagePath);
      const fullDimensions = dimensions.get(project.image);
      if (cardDimensions.width > fullDimensions.width || cardDimensions.height > fullDimensions.height) {
        throw new Error("Project card image must not exceed the full image dimensions: " + project.id);
      }
      dimensions.set(project.cardImage, cardDimensions);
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
    '              <a class="group flex min-w-0 items-center justify-between gap-3 p-4 sm:p-5 border-l-2 border-l-transparent hover:border-l-teal-accent hover:bg-nested focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-hover focus-visible:ring-inset transition-colors" href="' + escapeHtml(url) + '">',
    '                <span class="flex min-w-0 items-start gap-3.5 sm:items-center">',
    '                  <span class="font-mono text-xs font-semibold text-teal-hover px-2 py-1 bg-paper rounded border border-hairline shrink-0">' + sequence + "</span>",
    '                  <span class="min-w-0">',
    '                    <span class="block font-display font-semibold text-sm sm:text-base text-ink-primary group-hover:text-teal-hover transition-colors">' + escapeHtml(category.name) + "</span>",
    '                    <span class="block text-xs text-ink-secondary mt-0.5 leading-relaxed">' + escapeHtml(category.description) + "</span>",
    "                  </span>",
    "                </span>",
    '                <svg class="w-4 h-4 text-ink-muted group-hover:text-teal-hover group-hover:translate-x-1 transition-all shrink-0" aria-hidden="true" focusable="false" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14"/><path d="m12 5 7 7-7 7"/></svg>',
    "              </a>",
    "            </li>"
  ].join("\n");
}

function renderProjectImage(project, category, pagePrefix, detailPage) {
  if (!project.image) {
    return '<figure class="project-art project-art--' + escapeHtml(project.category) + '" aria-hidden="true"><div class="project-art-frame"><span class="material-symbols-outlined">' + escapeHtml(project.icon || category.icon) + "</span></div></figure>";
  }

  const imageUrl = project.cardImage || project.image;
  const dimensions = imageDimensions(localFileForUrl(imageUrl));
  const className = detailPage ? "project-art project-detail-art project-art--" : "project-art project-art--";
  const srcset = detailPage && project.cardImage
    ? ' srcset="' + escapeHtml(localHref(project.cardImage, pagePrefix)) + " " + dimensions.width + 'w, ' + escapeHtml(localHref(project.image, pagePrefix)) + " " + imageDimensions(localFileForUrl(project.image)).width + 'w" sizes="(max-width: 767px) calc(100vw - 4.5rem), 35vw"'
    : "";
  return [
    '<figure class="' + className + escapeHtml(project.category) + ' has-image">',
    '  <img class="project-art-image" src="' + escapeHtml(localHref(imageUrl, pagePrefix)) + '"' + srcset + ' alt="' + escapeHtml(project.imageAlt) + '" width="' + dimensions.width + '" height="' + dimensions.height + '" loading="lazy" decoding="async">',
    "</figure>"
  ].join("\n");
}

const arrowForwardSvg = '<svg class="w-3.5 h-3.5 shrink-0" aria-hidden="true" focusable="false" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14"/><path d="m12 5 7 7-7 7"/></svg>';

function renderProject(project, category) {
  const tags = (project.tags || []).map(function (tag) {
    return "<span>" + escapeHtml(tag) + "</span>";
  }).join("");
  const detail = detailUrl(project);
  const kindClass = project.presentation ? " project-kind--" + project.presentation : "";
  const projectLink = '<a class="project-card-link" href="' + escapeHtml(detail) + '"><span>View project</span> ' + arrowForwardSvg + "</a>";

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
    "            </div>",
    "            " + renderProjectImage(project, category, "", false),
    "          </article>",
    "        </li>"
  ].join("\n");
}

function renderFeaturedProject(project, category, dimensions, index) {
  const detail = detailUrl(project);
  const imageUrl = project.cardImage || project.image;
  const imageDimensionsForCard = dimensions.get(imageUrl);
  const kindClass = project.presentation ? " project-kind--" + project.presentation : "";
  return [
    '        <li class="project-feature-item">',
    '          <article class="project-feature-card">',
    '            <img class="project-feature-image" src="' + escapeHtml(imageUrl) + '" alt="' + escapeHtml(project.imageAlt) + '" width="' + imageDimensionsForCard.width + '" height="' + imageDimensionsForCard.height + '" loading="' + (index === 0 ? 'eager' : 'lazy') + '" decoding="async"' + (index === 0 ? ' fetchpriority="high"' : "") + ">",
    '            <div class="project-feature-copy">',
    '              <span class="project-category-label">' + escapeHtml(category.name) + "</span>",
    '              <h3><a href="' + escapeHtml(detail) + '">' + escapeHtml(project.title) + "</a></h3>",
    '              <p class="project-feature-kind project-kind' + kindClass + '">' + escapeHtml(project.kind) + "</p>",
    '              <a class="project-card-link" href="' + escapeHtml(detail) + '"><span>View project</span> ' + arrowForwardSvg + "</a>",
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

function renderCaseStudy(project) {
  if (!project.caseStudy) return "";
  const fields = [
    ["Purpose", project.caseStudy.purpose],
    ["Approach", project.caseStudy.approach],
    ["Tools & disciplines", project.caseStudy.disciplines],
    ["Outcome", project.caseStudy.outcome],
    ["Lessons learned", project.caseStudy.lessonsLearned]
  ].filter(function (entry) {
    return Array.isArray(entry[1]) ? entry[1].length > 0 : Boolean(entry[1]);
  });
  if (fields.length === 0) return "";

  return [
    '<section class="project-detail-case-study" aria-labelledby="project-case-study-title">',
    '  <h2 id="project-case-study-title">Project notes</h2>',
    '  <dl>',
    fields.map(function (entry) {
      const content = Array.isArray(entry[1])
        ? "<ul>" + entry[1].map(function (item) { return "<li>" + escapeHtml(item) + "</li>"; }).join("") + "</ul>"
        : "<p>" + escapeHtml(entry[1]) + "</p>";
      return "    <div><dt>" + escapeHtml(entry[0]) + "</dt><dd>" + content + "</dd></div>";
    }).join("\n"),
    "  </dl>",
    "</section>"
  ].join("\n");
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
    renderCaseStudy(project),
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
  const generatedNames = new Set(catalog.projects.map(function (project) { return project.id + ".html"; }));
  fs.readdirSync(detailsDirectory, { withFileTypes: true }).forEach(function (entry) {
    if (entry.isFile() && entry.name.endsWith(".html") && !generatedNames.has(entry.name)) {
      fs.unlinkSync(path.join(detailsDirectory, entry.name));
    }
  });
  catalog.projects.forEach(function (project) {
    const category = catalog.categories.find(function (item) { return item.id === project.category; });
    const metadata = buildProjectPageMetadata(project, siteConfig);
    const page = template
      .replaceAll("{{OWNER_NAME}}", escapeHtml(siteConfig.ownerName))
      .replaceAll("{{TITLE}}", escapeHtml(metadata.title))
      .replaceAll("{{DESCRIPTION}}", escapeHtml(metadata.description))
      .replaceAll("{{CANONICAL_URL}}", escapeHtml(metadata.canonicalUrl))
      .replaceAll("{{IMAGE_URL}}", escapeHtml(metadata.imageUrl))
      .replaceAll("{{IMAGE_ALT}}", escapeHtml(metadata.imageAlt))
      .replace("{{SCHEMA_JSON}}", metadata.schemaJson)
      .replace("{{PROJECT_CONTENT}}", renderProjectDetail(project, category));
    if (/\{\{[A-Z_]+\}\}/.test(page)) throw new Error("Unreplaced project page marker: " + project.id);
    fs.writeFileSync(path.join(detailsDirectory, project.id + ".html"), page);
  });
}

function writeSitemap() {
  const mainPages = siteConfig.sitemapPages.map(function (page) { return absoluteSiteUrl(page); });
  const projectPages = catalog.projects.map(function (project) {
    return absoluteSiteUrl("/" + detailUrl(project));
  });
  const urls = mainPages.concat(projectPages);
  if (new Set(urls).size !== urls.length) throw new Error("Duplicate URL in sitemap source.");

  const xml = [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
    urls.map(function (url) { return "  <url><loc>" + escapeXml(url) + "</loc></url>"; }).join("\n"),
    "</urlset>",
    ""
  ].join("\n");
  fs.writeFileSync(path.join(root, "sitemap.xml"), xml);
  fs.writeFileSync(path.join(root, "robots.txt"), "User-agent: *\nAllow: /\nSitemap: " + absoluteSiteUrl("/sitemap.xml") + "\n");
}

function buildProjectPages() {
  validateSiteConfig();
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
    "<!-- PROJECT_SCHEMA_START -->",
    "<!-- PROJECT_SCHEMA_END -->",
    '  <script type="application/ld+json">' + safeJsonLd({
      "@context": "https://schema.org",
      "@type": "CollectionPage",
      name: "Projects & Field Notes | " + siteConfig.ownerName,
      url: absoluteSiteUrl("/landing_page_projects.html"),
      numberOfItems: catalog.projects.length,
      author: {
        "@type": "Person",
        name: siteConfig.ownerName,
        url: absoluteSiteUrl("/")
      }
    }) + "</script>"
  );
  replaceMarkedBlock(
    "landing_page_projects.html",
    "<!-- FEATURED_PROJECTS_START -->",
    "<!-- FEATURED_PROJECTS_END -->",
    catalog.projects.filter(function (project) { return project.featured; }).map(function (project, index) {
      return renderFeaturedProject(project, categoryById.get(project.category), imageSizeByUrl, index);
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
  writeSitemap();

  console.log("Generated " + catalog.projects.length + " static project detail pages, sitemap.xml, robots.txt, and refreshed catalog pages.");
}

if (require.main === module) buildProjectPages();

module.exports = { buildProjectPages, imageDimensions };
