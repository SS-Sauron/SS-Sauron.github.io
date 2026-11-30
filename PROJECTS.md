# Project catalog workflow

project-catalog.js is the public source of truth for project titles, categories, summaries, tags, and optional cover images. Both index.html and landing_page_projects.html read it, so the home-page collection links and project cards stay in sync.

## Add or update an entry

Edit the matching record in project-catalog.js or add a new record using one of the five category IDs already defined there. Give each project a stable lowercase id, title, subsection, kind, summary, tags, and a Material Symbols icon. Every catalog card links to its project detail page. Add image and imageAlt when a public cover is ready. Add resources as an array of public file links when you have reviewed them. Spreadsheet and document resources should be sanitized public copies with private sample inputs, identifiers, and metadata removed.

Run npm run build after changing catalog data. It regenerates the static HTML fallback from the shared catalog and rebuilds the stylesheet. Commit the catalog, generated HTML, and CSS together.

## Add a project image

Create assets/projects/<project-id>/, add a web-ready image, then set image to its relative path from the website root and write an accurate imageAlt. Add reviewed downloadable files to resources using relative paths. See assets/projects/README.md.

Do not copy the local Personal projects staging folder wholesale into the public website repository. Publish only selected descriptions and media that are ready to be public.
