# Project catalog workflow

`project-catalog.js` is the single content source for the project index. The build reads it to generate the homepage collection links, the featured and full project lists, category filter buttons, a static detail page for each project, and the directory used by older project links. Optional `caseStudy` fields add only documented purpose, approach, tools or disciplines, outcome, and lessons to selected detail pages.

The generated project cards and detail pages are plain HTML. They remain readable and navigable without JavaScript. `main.js` only enhances the category filters, mobile navigation, and redirects old `project-detail.html?id=...` links to the new static pages.

## Add or update an entry

Edit `project-catalog.js`. Give each project a stable lowercase id, title, category id, subsection, kind, description, tags, and icon. Keep descriptions factual and use the kind and optional `presentation` value to distinguish guides, builds, experiments, repair attempts, photo records, and archives. Use `featured: true` only for projects selected for the short featured section; every project still appears in the full catalog.

Add an `image` and accurate `imageAlt` when a public cover is ready. `image` is used on the project detail page and for social previews. Optionally add a smaller `cardImage` WebP for the featured and full project lists when the detail image is much larger than its card display; the build measures each file and writes the matching dimensions. Use an empty `imageAlt` only for a decorative image. Add public resources with clear labels and repository-relative paths. Use `download: true` only for downloadable local files. External links open in a new tab with safe `rel` attributes and are labeled accordingly.

Run `npm run build` after changing catalog data. The build checks category and project IDs, image dimensions, image alt text, local resources, and download targets before generating pages. Featured images and detail-page cover images load eagerly because they appear above the fold at desktop widths. The full catalog uses lazy images, while the homepage portrait loads with high priority. The build writes canonical and social metadata into detail pages, rebuilds `sitemap.xml` and `robots.txt`, and rebuilds `styles.css`. `site-config.json` is the source for the owner name, deployed site origin, social-preview fallback, and the explicit list of public main pages. The sitemap includes the `project-detail.html` directory as a public fallback but omits query-based legacy URLs. Templates and local staging files are excluded.

Do not edit generated project cards, sitemap files, or files under `project-details/` directly; change the catalog, `project-details-template.html`, or `site-config.json`, then rebuild. The build removes obsolete generated detail files whose project IDs are no longer in the catalog. `npm test` runs dependency-free Node tests for generated SEO metadata, sitemap entries, static fallback, resources, and filter URL/history behavior. A browser check with JavaScript disabled remains useful when changing the page markup. Commit source files and regenerated HTML, sitemap, robots, and CSS together.

## Add a project image or file

Create `assets/projects/<project-id>/`, add the reviewed web-ready image or file, then reference it from the matching catalog entry. The build reads image dimensions from the actual asset and writes them to the generated `<img>` element. See [assets/projects/README.md](assets/projects/README.md).

Do not copy the local `Personal projects` staging folder wholesale into the public website repository. Publish only selected descriptions and media that are ready to be public.
