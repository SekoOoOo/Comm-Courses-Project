"use strict";

const path = require("node:path");
const { COURSES_REGISTRY } = require("../assets/drills.js");
const { checkAllCoursesCrops } = require("./lib/course-crops.js");

if (require.main === module) {
  const write = process.argv[2] === "--write";
  const repoRoot = path.resolve(__dirname, "..");
  const { courses, crops } = checkAllCoursesCrops(repoRoot, COURSES_REGISTRY, { write });
  console.log(`${write ? "Regenerated" : "Verified"} ${crops} crop(s) across ${courses} course(s).`);
}

module.exports = { checkAllCoursesCrops };
