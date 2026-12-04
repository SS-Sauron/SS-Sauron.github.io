const fs = require("node:fs");
const path = require("node:path");
const { spawnSync } = require("node:child_process");

const root = path.resolve(__dirname, "..");
const fontInput = path.join(root, "assets/fonts/material-symbols-outlined.woff2");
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
  "north_east"
];

function run(command, args) {
  const result = spawnSync(command, args, { cwd: root, encoding: "utf8" });
  if (result.status !== 0) {
    throw new Error(result.error ? result.error.message : (result.stderr || result.stdout || (command + " exited with " + result.status)));
  }
}

function optimizeIconFont() {
  const output = fontInput + ".tmp";
  try {
    const localPyftsubset = path.join(root, ".venv/bin/pyftsubset");
    const pyftsubset = fs.existsSync(localPyftsubset) ? localPyftsubset : "pyftsubset";
    run(pyftsubset, [
      fontInput,
      "--output-file=" + output,
      "--flavor=woff2",
      "--text=" + iconNames.join(" "),
      "--layout-features=*",
      "--glyph-names"
    ]);
    fs.renameSync(output, fontInput);
  } finally {
    if (fs.existsSync(output)) fs.unlinkSync(output);
  }
}

function optimizePortrait() {
  const imageMagick = spawnSync("magick", ["-version"], { encoding: "utf8" }).status === 0
    ? "magick"
    : "convert";
  [480, 960, 1280].forEach(function (width) {
    const output = path.join(root, "assets/images/youssef-seleem-" + width + ".webp");
    const args = imageMagick === "magick"
      ? [portraitInput, "-resize", width + "x", "-strip", "-quality", "78", output]
      : [portraitInput, "-resize", width + "x", "-strip", "-quality", "78", output];
    run(imageMagick, args);
  });
}

optimizeIconFont();
optimizePortrait();
console.log("Optimized the Material Symbols subset and generated responsive portrait images.");
