function absoluteUrl(origin, pathname) {
  return new URL(pathname, new URL(origin)).href;
}

function absoluteAssetUrl(origin, assetPath) {
  const encodedPath = assetPath.split("/").map(encodeURIComponent).join("/");
  return absoluteUrl(origin, "/" + encodedPath);
}

function safeJsonLd(value) {
  return JSON.stringify(value).replace(/</g, "\\u003c");
}

function buildProjectPageMetadata(project, siteConfig) {
  const imagePath = project.image || siteConfig.socialPreviewImage;
  const canonicalUrl = absoluteUrl(siteConfig.origin, "/project-details/" + encodeURIComponent(project.id) + ".html");
  const imageUrl = absoluteAssetUrl(siteConfig.origin, imagePath);
  const schema = {
    "@context": "https://schema.org",
    "@type": "CreativeWork",
    name: project.title,
    description: project.description,
    url: canonicalUrl,
    image: imageUrl,
    genre: project.kind,
    keywords: Array.isArray(project.tags) ? project.tags.join(", ") : undefined,
    author: {
      "@type": "Person",
      name: siteConfig.ownerName,
      url: absoluteUrl(siteConfig.origin, "/")
    }
  };

  return {
    title: project.title + " | " + siteConfig.ownerName,
    description: project.description,
    canonicalUrl,
    imageUrl,
    imageAlt: project.image ? project.imageAlt : siteConfig.socialPreviewAlt,
    schemaJson: safeJsonLd(schema)
  };
}

module.exports = { buildProjectPageMetadata, safeJsonLd };
