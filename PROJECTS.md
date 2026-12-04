# Project catalog workflow

`project-catalog.js` is the single content source for the project index. The build reads it to generate the homepage collection links, the featured and full project lists, the category filter buttons, a static detail page for each project, and the directory used by older project links.

The generated project cards and detail pages are plain HTML. They remain readable and navigable without JavaScript. `main.js` only enhances the category filters, mobile navigation, and redirects old `project-detail.html?id=...` links to the new static pages.

## Add or update an entry

Edit `project-catalog.js`. Give each project a stable lowercase id, title, category id, subsection, kind, description, tags, and icon. Keep descriptions factual and use the kind and optional `presentation` value to distinguish guides, builds, experiments, repair attempts, photo records, and archives. Use `featured: true` only for projects selected for the short featured section; every project still appears in the full catalog.

Add an `image` and accurate `imageAlt` when a public cover is ready. Use an empty `imageAlt` only for a decorative image. Add public resources with clear labels and repository-relative paths. Use `download: true` only for downloadable local files. External links open in a new tab with safe `rel` attributes and are labeled accordingly.

Run `npm run build` after changing catalog data. The build checks category and project IDs, image dimensions, image alt text, local resources, and download targets before generating the pages. It also rebuilds `styles.css`. Do not edit generated project cards or files under `project-details/` directly; change the catalog or `project-details-template.html`, then rebuild. Commit the catalog, generated HTML, CSS, and any public assets together.

## Add a project image or file

Create `assets/projects/<project-id>/`, add the reviewed web-ready image or file, then reference it from the matching catalog entry. The build reads image dimensions from the actual asset and writes them to the generated `<img>` element. See [assets/projects/README.md](assets/projects/README.md).

Do not copy the local `Personal projects` staging folder wholesale into the public website repository. Publish only selected descriptions and media that are ready to be public.
