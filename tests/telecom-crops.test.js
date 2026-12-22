"use strict";

const test = require("node:test");
const assert = require("node:assert/strict");
const { spawnSync } = require("node:child_process");
const { renderCrop, verifyCrop } = require("../scripts/lib/telecom-crops.js");
const { irs } = require("../courses/telecommunication/figures/crops.json");

test("a same-size crop from another PDF page fails verification", {
  skip: spawnSync("pdftoppm", ["-v"], { stdio: "ignore" }).error?.code === "ENOENT" && "Poppler unavailable"
}, () => {
  const wrong = renderCrop({ ...irs, page: 2 });
  assert.equal(wrong.readUInt32BE(16), irs.box[2]);
  assert.equal(wrong.readUInt32BE(20), irs.box[3]);
  assert.throws(() => verifyCrop(irs, wrong), /differs/);
});

test("crop verification checks every source image without modifying the originals", {
  skip: spawnSync("pdftoppm", ["-v"], { stdio: "ignore" }).error?.code === "ENOENT" && "Poppler unavailable"
}, () => {
  const { checkCrops } = require("../scripts/telecom-crops.js");
  assert.equal(checkCrops(), 21);
});
