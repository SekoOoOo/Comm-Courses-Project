"use strict";

const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");
const { execFileSync } = require("node:child_process");
const sources = path.resolve(__dirname, "../../Sources/Telecommunication");

function renderCrop({ source, page, scaleTo, box }) {
  const pdf = path.resolve(sources, source);
  if (!pdf.startsWith(sources + path.sep) || !/\.pdf$/i.test(pdf)) {
    throw new Error("Expected a PDF under Sources/Telecommunication");
  }
  if (!Array.isArray(box) || box.length !== 4 || ![page, scaleTo, ...box].every(Number.isSafeInteger)
      || page < 1 || scaleTo < 1 || box[0] < 0 || box[1] < 0 || box[2] < 1 || box[3] < 1) {
    throw new Error("Invalid page, scale or crop rectangle");
  }
  const [x, y, width, height] = box;
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "telecom-crop-"));
  let png;
  try {
    const output = path.join(dir, "render");
    execFileSync("pdftoppm", [
      "-singlefile", "-f", page, "-scale-to", scaleTo, "-x", x, "-y", y,
      "-W", width, "-H", height, "-png", pdf, output
    ].map(String), { stdio: "inherit" });
    png = fs.readFileSync(output + ".png");
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
  if (png.length < 24 || png.readUInt32BE(16) !== width || png.readUInt32BE(20) !== height) {
    throw new Error("Crop extends outside the rendered PDF page");
  }
  return png;
}

function verifyCrop(spec, image) {
  if (!renderCrop(spec).equals(image)) {
    throw new Error(`PNG differs from ${spec.source}, page ${spec.page}`);
  }
}

module.exports = { renderCrop, verifyCrop };
