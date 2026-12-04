const fs = require("node:fs");
const path = require("node:path");
const { spawnSync } = require("node:child_process");

const root = path.resolve(__dirname, "..");
const fontInput = path.join(root, "assets/fonts/material-symbols-outlined.woff2");
const iconFontOutput = path.join(root, "assets/fonts/material-symbols-ui.woff2");
const quoteFontInput = path.join(root, "assets/fonts/newsreader-italic-latin.woff2");
const quoteFontOutput = path.join(root, "assets/fonts/newsreader-italic-quote.woff2");
const portraitInput = path.join(root, "assets/images/youssef-seleem.webp");
const iconNames = [
  "arrow_back",
  "arrow_forward",
  "arrow_upward",
  "call",
  "chat",
  "description",
  "format_quote",
  "keyboard_arrow_down",
  "mail",
  "menu",
  "north_east",
  "close"
];
const projectCardVariants = [
  {
    input: "assets/projects/roi-sheet/images/roi-calculators-cover.webp",
    output: "assets/projects/roi-sheet/images/roi-calculators-cover-card.webp"
  },
  {
    input: "assets/projects/network-utilities-notes/images/network-utilities.webp",
    output: "assets/projects/network-utilities-notes/images/network-utilities-card.webp"
  }
];

function run(command, args) {
  const result = spawnSync(command, args, { cwd: root, encoding: "utf8" });
  if (result.status !== 0) {
    throw new Error(result.error ? result.error.message : (result.stderr || result.stdout || (command + " exited with " + result.status)));
  }
}

function optimizeIconFont() {
  const output = iconFontOutput + ".tmp";
  try {
    const localPyftsubset = path.join(root, ".venv/bin/pyftsubset");
    const pyftsubset = fs.existsSync(localPyftsubset) ? localPyftsubset : "pyftsubset";
    run(pyftsubset, [
      fontInput,
      "--output-file=" + output,
      "--flavor=woff2",
      "--glyphs=" + iconNames.join(","),
      "--text=" + iconNames.join(" "),
      "--layout-features=rlig",
      "--no-layout-closure",
      "--glyph-names"
    ]);
    fs.renameSync(output, iconFontOutput);
  } finally {
    if (fs.existsSync(output)) fs.unlinkSync(output);
  }
}

function optimizeQuoteFont() {
  const html = fs.readFileSync(path.join(root, "index.html"), "utf8");
  const match = html.match(/<blockquote\b[^>]*>([\s\S]*?)<\/blockquote>/i);
  if (!match) throw new Error("Could not find the homepage quote used by the Newsreader italic font.");
  const quote = match[1]
    .replace(/<[^>]*>/g, "")
    .replace(/&(#x[\da-f]+|#\d+|amp|apos|gt|lt|quot);/gi, function (_entity, value) {
      if (value[0] === "#") {
        const codePoint = value[1].toLowerCase() === "x"
          ? parseInt(value.slice(2), 16)
          : parseInt(value.slice(1), 10);
        return String.fromCodePoint(codePoint);
      }
      return { amp: "&", apos: "'", gt: ">", lt: "<", quot: '"' }[value.toLowerCase()];
    })
    .replace(/\s+/g, " ")
    .trim();
  const output = quoteFontOutput + ".tmp";
  try {
    const localPyftsubset = path.join(root, ".venv/bin/pyftsubset");
    const pyftsubset = fs.existsSync(localPyftsubset) ? localPyftsubset : "pyftsubset";
    run(pyftsubset, [
      quoteFontInput,
      "--output-file=" + output,
      "--flavor=woff2",
      "--text=" + quote,
      "--layout-features=*",
      "--glyph-names"
    ]);
    fs.renameSync(output, quoteFontOutput);
  } finally {
    if (fs.existsSync(output)) fs.unlinkSync(output);
  }
}

function optimizePortrait() {
  const imageMagick = spawnSync("magick", ["-version"], { encoding: "utf8" }).status === 0
    ? "magick"
    : "convert";
  [480, 720, 960, 1280].forEach(function (width) {
    const output = path.join(root, "assets/images/youssef-seleem-" + width + ".webp");
    const args = imageMagick === "magick"
      ? [portraitInput, "-resize", width + "x", "-strip", "-quality", "78", output]
      : [portraitInput, "-resize", width + "x", "-strip", "-quality", "78", output];
    run(imageMagick, args);
  });
}

function optimizeProjectCardImages() {
  const imageMagick = spawnSync("magick", ["-version"], { encoding: "utf8" }).status === 0
    ? "magick"
    : "convert";
  projectCardVariants.forEach(function (variant) {
    run(imageMagick, [
      path.join(root, variant.input),
      "-resize", "840x",
      "-strip",
      "-quality", "78",
      path.join(root, variant.output)
    ]);
  });
}

optimizeIconFont();
optimizeQuoteFont();
optimizePortrait();
optimizeProjectCardImages();
console.log("Subsetted the UI fonts and generated responsive portrait and project-card images.");
