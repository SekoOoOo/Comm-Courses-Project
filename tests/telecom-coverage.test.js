"use strict";

const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const { inspectCourseCoverage } = require("../scripts/lib/course-coverage.js");
const manifest = require("../courses/telecommunication/coverage.json");

const COURSE_DIR = path.join(__dirname, "../courses/telecommunication");
const { missingBySection, missingVisuals, loadLesson } = inspectCourseCoverage(COURSE_DIR, manifest);

for (const section of ["sheets", "exams", "lecturesOnly"]) {
  test(`telecom coverage: every ${section} item is included in its lesson drills`, () => {
    const missing = missingBySection[section];
    assert.deepEqual(missing, [], `Missing ${section} drills:\n  - ${missing.join("\n  - ")}`);
  });
}

test("telecom coverage: every drill marked requiresVisual has a figure or inline SVG", () => {
  assert.deepEqual(missingVisuals, [], `Missing visuals:\n  - ${missingVisuals.join("\n  - ")}`);
});

test("every non-exam Telecom drill has a unified .badge.loc (Predicted drill if no sheet/exam) and no extra descriptor text", () => {
  const lessonsDir = path.join(COURSE_DIR, "lessons");
  const files = fs.readdirSync(lessonsDir).filter((f) => f.endsWith(".html") && !f.includes("exam-")).sort();
  const issues = [];
  for (const f of files) {
    const page = loadLesson(f);
    page.cards.forEach((card, i) => {
      const badges = card.badges || [];
      const hasLoc = badges.some((b) => b.cls.split(/\s+/).includes("loc"));
      if (!hasLoc) {
        issues.push(`${f} D${i + 1}: missing .badge.loc (expected sheet/exam source or "Predicted drill")`);
      }
      for (const b of badges) {
        if (b.text.includes("·")) {
          issues.push(`${f} D${i + 1}: badge contains extra descriptor text: "${b.text}"`);
        }
      }
    });
  }
  assert.deepEqual(issues, [], `Badge issues:\n  - ${issues.join("\n  - ")}`);
});

test("Midterm B59 Q3 numeric checks match the source PDF specs", () => {
  const l6 = loadLesson("0006-dtv-standards-bandwidth.html");
  const l6Card = l6.cards.find((c) => c.html.includes("Midterm B59"));
  assert.ok(l6Card, "Lesson 6 should have the Midterm B59 bandwidth card");
  const l6Answers = [...l6Card.html.matchAll(/data-answer="([^"]+)"/g)].map((m) => Number(m[1]));
  assert.deepEqual(l6Answers, [330.75, 3.732, 143.33]);

  const exam = loadLesson("0011-exam-mid-b59.html");
  const q3 = exam.cards.find((c) => c.id === "q3");
  assert.ok(q3, "Midterm B59 should have #q3");
  const q3Answers = [...q3.html.matchAll(/data-answer="([^"]+)"/g)].map((m) => Number(m[1]));
  assert.deepEqual(q3Answers, [330.75, 3732.5, 143327]);
});
