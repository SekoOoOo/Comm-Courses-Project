"use strict";

const test = require("node:test");
const assert = require("node:assert/strict");
const path = require("node:path");
const { spawnSync } = require("node:child_process");
const { COURSES_REGISTRY } = require("../assets/drills.js");
const { discoverCoursesWithCrops, renderCrop, verifyCrop, checkCourseCrops } = require("../scripts/lib/course-crops.js");

const REPO_ROOT = path.resolve(__dirname, "..");
const hasPoppler = spawnSync("pdftoppm", ["-v"], { stdio: "ignore" }).error?.code !== "ENOENT";
const coursesWithCrops = discoverCoursesWithCrops(REPO_ROOT, COURSES_REGISTRY);

for (const info of coursesWithCrops) {
  const firstEntry = Object.values(info.crops)[0];
  if (firstEntry) {
    test(`${info.slug}: a same-size crop from another PDF page fails verification`, {
      skip: !hasPoppler && "Poppler unavailable"
    }, () => {
      const wrong = renderCrop({ ...firstEntry, page: firstEntry.page + 1 }, info.sourcesDir);
      assert.equal(wrong.readUInt32BE(16), firstEntry.box[2]);
      assert.equal(wrong.readUInt32BE(20), firstEntry.box[3]);
      assert.throws(() => verifyCrop(firstEntry, wrong, info.sourcesDir), /differs/);
    });
  }

  test(`${info.slug}: crop verification checks every source image without modifying the originals`, {
    skip: !hasPoppler && "Poppler unavailable"
  }, () => {
    assert.equal(checkCourseCrops(info), Object.keys(info.crops).length);
  });
}
