# Project media for the public website

The build reads project descriptions, categories, images, and resources from `project-catalog.js`. It generates static project pages and confirms that referenced assets exist. Put only reviewed, publishable media and files in this folder.

For a project's cover image:

1. Create a folder named for its id, such as `assets/projects/personal-pc-build/`.
2. Add a compressed JPG, PNG, or WebP image.
3. Set that project's `image` field in `project-catalog.js` to the relative path and add a short, accurate `imageAlt` description. Use an empty `imageAlt` only when the image is decorative. The build reads the actual dimensions and writes width and height attributes.
4. If a large image is being scaled down in list cards, add an appropriately sized WebP derivative as `cardImage`. Cards use this derivative; detail pages and social previews keep using `image`.

For a public project file, place the reviewed copy in that project's `files/` folder and add a resource entry to `project-catalog.js`. Mark a local file as a download only when visitors should download it; external links open safely in a new tab. Publish reviewed copies of documents and remove author metadata, personal identifiers, and private examples. Public workbook copies in this repository have personal sample inputs cleared and recalculate when opened.

Use the exact project id from project-catalog.js for the folder name. The local Personal projects folder is a staging area and is not read by GitHub Pages. Original documents and spreadsheets should stay out of this folder unless you deliberately prepare and approve a public version.
