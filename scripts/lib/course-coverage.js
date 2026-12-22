"use strict";

const fs = require("node:fs");
const path = require("node:path");
const { inspectCourseHtml } = require("./course-html-inspector.js");

/**
 * Verifies a course's coverage.json manifest against its lesson HTML files.
 * Works for any course directory that provides coverage.json.
 * @param {string} courseDir - Path to courses/<slug>
 * @param {object} manifest - Parsed coverage.json
 */
function inspectCourseCoverage(courseDir, manifest) {
  const lessonsDir = path.join(courseDir, "lessons");
  const cache = new Map();

  function loadLesson(file) {
    if (!cache.has(file)) {
      const html = fs.readFileSync(path.join(lessonsDir, file), "utf8");
      cache.set(file, inspectCourseHtml(html));
    }
    return cache.get(file);
  }

  const missingBySection = {};
  const missingVisuals = [];

  for (const section of ["sheets", "exams", "lecturesOnly"]) {
    const entries = manifest[section] || [];
    const missing = [];
    for (const item of entries) {
      const page = loadLesson(item.lesson);
      const card = page.cards.find((c) => c.html.includes(item.match));
      if (!card) {
        missing.push(`${item.id} (${item.lesson}): expected "${item.match}" — ${item.label}`);
        continue;
      }
      if (item.requiresVisual && !/(?:<img\b|<svg\b|drill-diagram|source-crop)/.test(card.html)) {
        missingVisuals.push(`${item.id} (${item.lesson}): expected diagram/visual for "${item.label}"`);
      }
    }
    missingBySection[section] = missing;
  }

  return { missingBySection, missingVisuals, loadLesson };
}

/**
 * Verifies that every written-recall card in a course's lessons has a valid
 * recall key in its recall dictionary and loads the required scripts,
 * without relying on brittle positional index arrays.
 * @param {string} courseDir - Path to courses/<slug>
 * @param {object} recallAnswers - Exported map from courses/<slug>/recall.js
 */
function inspectCourseRecallKeys(courseDir, recallAnswers) {
  const lessonsDir = path.join(courseDir, "lessons");
  const files = fs.readdirSync(lessonsDir).filter((f) => f.endsWith(".html")).sort();
  const problems = [];

  for (const f of files) {
    const html = fs.readFileSync(path.join(lessonsDir, f), "utf8");
    const page = inspectCourseHtml(html);
    const recallCards = page.cards.filter((c) => c.recall);
    if (recallCards.length === 0) continue;

    if (!page.scripts.some((s) => s && s.endsWith("written-recall.js"))) {
      problems.push(`${f}: missing written-recall.js script`);
    }
    if (!page.scripts.some((s) => s && s.endsWith("recall.js"))) {
      problems.push(`${f}: missing recall.js script`);
    }

    for (const card of recallCards) {
      const groups = recallAnswers[card.recall];
      const valid =
        Array.isArray(groups) &&
        groups.length > 0 &&
        groups.every(
          (g) =>
            Array.isArray(g) &&
            g.length >= 2 &&
            Array.isArray(g[1]) &&
            g[1].length > 0 &&
            g[1].every((line) => typeof line === "string" && !line.replace(/\[[^\]]+\]/g, "").match(/[A-Za-z0-9]/))
        );
      if (!valid) {
        problems.push(`${f}: missing or malformed recall answer "${card.recall}"`);
      }
      const isMixed = /data-num-check/.test(card.html);
      if (!isMixed && card.hasStepsContainer) {
        problems.push(`${f}: recall="${card.recall}" should not keep duplicate steps`);
      }
    }
  }

  return problems;
}

module.exports = { inspectCourseCoverage, inspectCourseRecallKeys };
