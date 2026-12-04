function absoluteUrl(origin, pathname) {
  return new URL(pathname, new URL(origin)).href;
}

function absoluteAssetUrl(origin, assetPath) {
  const encodedPath = assetPath.split("/").map(encodeURIComponent).join("/");
  return absoluteUrl(origin, "/" + encodedPath);
}

function buildProjectPageMetadata(project, siteConfig) {
  const imagePath = project.image || siteConfig.socialPreviewImage;
  return {
    title: project.title + " | " + siteConfig.ownerName,
    description: project.description,
    canonicalUrl: absoluteUrl(siteConfig.origin, "/project-details/" + encodeURIComponent(project.id) + ".html"),
    imageUrl: absoluteAssetUrl(siteConfig.origin, imagePath),
    imageAlt: project.image ? project.imageAlt : siteConfig.socialPreviewAlt
  };
}

module.exports = { buildProjectPageMetadata };
