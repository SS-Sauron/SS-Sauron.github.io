# Youssef Seleem portfolio

Static portfolio hosted with GitHub Pages.

The shared project catalog lives in `project-catalog.js`. `npm run build` generates static homepage collection links, Projects page cards and filters, one indexable detail page per project, social metadata, `sitemap.xml`, and `robots.txt`. The project index and details remain available without JavaScript; client-side code adds filtering and browser-history support. Run `npm test` to check generated metadata, sitemap entries, resource paths, static fallback, and filter URL/history behavior.

Run `npm run optimize:assets` when replacing the portrait or Material Symbols font. It creates responsive portrait widths (480, 960, and 1280 pixels) and subsets the icon font to ligatures used by the public HTML. It requires ImageMagick with WebP support and the FontTools `pyftsubset` command to be installed; generated files are committed with the site.

See [PROJECTS.md](PROJECTS.md) for adding catalog entries and public cover images. Keep original work files in the local Personal projects staging area and publish only selected, reviewed summaries and media.
