"use strict";

const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");
const { execFileSync } = require("node:child_process");

function resolveSourcesDir(repoRoot, course) {
  const sourcesRoot = path.join(repoRoot, "Sources");
  if (course.sourcesDir) {
    return path.resolve(sourcesRoot, course.sourcesDir);
  }
  if (!fs.existsSync(sourcesRoot)) return null;
  const entries = fs.readdirSync(sourcesRoot, { withFileTypes: true }).filter((e) => e.isDirectory());
  const normalizedSlug = course.slug.toLowerCase().replace(/[^a-z0-9]/g, "");
  const normalizedTitle = (course.title || "").toLowerCase().replace(/[^a-z0-9]/g, "");
  const match = entries.find((e) => {
    const n = e.name.toLowerCase().replace(/[^a-z0-9]/g, "");
    return n === normalizedSlug || n === normalizedTitle || normalizedTitle.includes(n);
  });
  return match ? path.join(sourcesRoot, match.name) : null;
}

function discoverCoursesWithCrops(repoRoot, registry) {
  const out = [];
  for (const course of registry) {
    if (course.status !== "active") continue;
    const courseDir = path.join(repoRoot, "courses", course.slug);
    const figuresDir = path.join(courseDir, "figures");
    const cropsPath = path.join(figuresDir, "crops.json");
    if (!fs.existsSync(cropsPath)) continue;
    const sourcesDir = resolveSourcesDir(repoRoot, course);
    if (!sourcesDir) continue;
    const crops = JSON.parse(fs.readFileSync(cropsPath, "utf8"));
    out.push({ slug: course.slug, title: course.title, courseDir, figuresDir, sourcesDir, cropsPath, crops });
  }
  return out;
}

function renderCrop({ source, page, scaleTo, box }, sourcesDir) {
  const resolvedSources = path.resolve(sourcesDir);
  const pdf = path.resolve(resolvedSources, source);
  if (!pdf.startsWith(resolvedSources + path.sep) || !/\.pdf$/i.test(pdf)) {
    throw new Error(`Expected a PDF under ${resolvedSources}`);
  }
  if (
    !Array.isArray(box) ||
    box.length !== 4 ||
    ![page, scaleTo, ...box].every(Number.isSafeInteger) ||
    page < 1 || scaleTo < 1 || box[0] < 0 || box[1] < 0 || box[2] < 1 || box[3] < 1
  ) {
    throw new Error("Invalid page, scale or crop rectangle");
  }
  const [x, y, width, height] = box;
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "course-crop-"));
  let png;
  try {
    const output = path.join(dir, "render");
    execFileSync(
      "pdftoppm",
      ["-singlefile", "-f", page, "-scale-to", scaleTo, "-x", x, "-y", y, "-W", width, "-H", height, "-png", pdf, output].map(String),
      { stdio: "inherit" }
    );
    png = fs.readFileSync(output + ".png");
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
  if (png.length < 24 || png.readUInt32BE(16) !== width || png.readUInt32BE(20) !== height) {
    throw new Error("Crop extends outside the rendered PDF page");
  }
  return png;
}

function verifyCrop(spec, image, sourcesDir) {
  if (!renderCrop(spec, sourcesDir).equals(image)) {
    throw new Error(`PNG differs from ${spec.source}, page ${spec.page}`);
  }
}

function checkCourseCrops(courseInfo, { write = false } = {}) {
  const { figuresDir, sourcesDir, crops } = courseInfo;
  const images = new Map();
  for (const [name, spec] of Object.entries(crops)) {
    if (!/^[a-z0-9-]+$/i.test(name)) throw new Error("Invalid crop name: " + name);
    const file = path.join(figuresDir, name + ".png");
    try {
      if (write) images.set(file, renderCrop(spec, sourcesDir));
      else verifyCrop(spec, fs.readFileSync(file), sourcesDir);
    } catch (error) {
      if (error.code === "ENOENT" && error.path === "pdftoppm") {
        throw new Error("Install Poppler (pdftoppm) to verify or regenerate figures.");
      }
      throw new Error(`${courseInfo.slug}/${name}: ${error.message}`);
    }
  }
  for (const [file, png] of images) fs.writeFileSync(file, png);
  return Object.keys(crops).length;
}

function checkAllCoursesCrops(repoRoot, registry, { write = false } = {}) {
  const courses = discoverCoursesWithCrops(repoRoot, registry);
  let total = 0;
  for (const info of courses) {
    total += checkCourseCrops(info, { write });
  }
  return { courses: courses.length, crops: total };
}

module.exports = {
  resolveSourcesDir,
  discoverCoursesWithCrops,
  renderCrop,
  verifyCrop,
  checkCourseCrops,
  checkAllCoursesCrops
};
