"use strict";

const fs = require("node:fs");
const path = require("node:path");
const { renderCrop, verifyCrop } = require("./lib/telecom-crops.js");

const figures = path.resolve(__dirname, "../courses/telecommunication/figures");
const crops = require("../courses/telecommunication/figures/crops.json");

function checkCrops({ write = false } = {}) {
  const images = new Map();
  for (const [name, spec] of Object.entries(crops)) {
    if (!/^[a-z0-9-]+$/i.test(name)) throw new Error("Invalid crop name: " + name);
    const file = path.join(figures, name + ".png");
    try {
      if (write) images.set(file, renderCrop(spec));
      else verifyCrop(spec, fs.readFileSync(file));
    } catch (error) {
      if (error.code === "ENOENT" && error.path === "pdftoppm") throw new Error("Install Poppler (pdftoppm) to verify or regenerate figures.");
      throw new Error(name + ": " + error.message);
    }
  }
  // Do not replace any images until every source has rendered successfully.
  for (const [file, png] of images) fs.writeFileSync(file, png);
  return Object.keys(crops).length;
}

if (require.main === module) {
  const write = process.argv[2] === "--write";
  const count = checkCrops({ write });
  console.log(`${write ? "Regenerated" : "Verified"} ${count} crops.`);
}
module.exports = { checkCrops };
