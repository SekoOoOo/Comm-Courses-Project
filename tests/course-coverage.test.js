"use strict";

const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const { COURSES_REGISTRY } = require("../assets/drills.js");
const { inspectCourseCoverage } = require("../scripts/lib/course-coverage.js");

const REPO_ROOT = path.resolve(__dirname, "..");
const activeCourses = COURSES_REGISTRY.filter((c) => c.status === "active");
const coveredCourses = activeCourses
  .map((course) => {
    const courseDir = path.join(REPO_ROOT, "courses", course.slug);
    const manifestPath = path.join(courseDir, "coverage.json");
    if (!fs.existsSync(manifestPath)) return null;
    return { course, courseDir, manifest: JSON.parse(fs.readFileSync(manifestPath, "utf8")) };
  })
  .filter(Boolean);

for (const { course, courseDir, manifest } of coveredCourses) {
  const { missingBySection, missingVisuals, loadLesson } = inspectCourseCoverage(courseDir, manifest);

  for (const section of ["sheets", "exams", "lecturesOnly"]) {
    test(`${course.slug} coverage: every ${section} item is included in its lesson drills`, () => {
      const missing = missingBySection[section];
      assert.deepEqual(missing, [], `Missing ${section} drills:\n  - ${missing.join("\n  - ")}`);
    });
  }

  test(`${course.slug} coverage: every drill marked requiresVisual has a figure or inline SVG`, () => {
    assert.deepEqual(missingVisuals, [], `Missing visuals:\n  - ${missingVisuals.join("\n  - ")}`);
  });

  test(`${course.slug}: every non-exam drill has a unified .badge.loc and no extra descriptor text`, () => {
    const lessonsDir = path.join(courseDir, "lessons");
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

  test(`${course.slug}: core lesson hero badges match COURSES_REGISTRY counts`, () => {
    const lessonsDir = path.join(courseDir, "lessons");
    const issues = [];
    for (const lesson of course.lessons.filter((l) => !l.isExam && !l.isRefresher)) {
      const html = fs.readFileSync(path.join(lessonsDir, lesson.file), "utf8");
      const hasReg = new RegExp(`>${lesson.regular}\\s+Regular drills<`, "i").test(html);
      const hasStar = new RegExp(`>${lesson.starred}\\s+Starred drills<`, "i").test(html);
      if (/Regular drills/i.test(html) && !hasReg) {
        issues.push(`${lesson.file}: expected "${lesson.regular} Regular drills"`);
      }
      if (/Starred drills/i.test(html) && !hasStar) {
        issues.push(`${lesson.file}: expected "${lesson.starred} Starred drills"`);
      }
    }
    assert.deepEqual(issues, [], `Hero badge mismatches:\n  - ${issues.join("\n  - ")}`);
  });
}

// Keep specific exam spec regression guarded on the course existing.
const telecomEntry = coveredCourses.find((c) => c.course.slug === "telecommunication");
if (telecomEntry) {
  test("telecommunication: Midterm B59 Q3 numeric checks match the source PDF specs", () => {
    const { loadLesson } = inspectCourseCoverage(telecomEntry.courseDir, telecomEntry.manifest);
    const l11 = loadLesson("0011-dtv-standards-bandwidth.html");
    const l11Card = l11.cards.find((c) => c.html.includes("Midterm B59"));
    assert.ok(l11Card, "Lesson 11 should have the Midterm B59 bandwidth card");
    const l11Answers = [...l11Card.html.matchAll(/data-answer="([^"]+)"/g)].map((m) => Number(m[1]));
    assert.deepEqual(l11Answers, [330.75, 3.732, 143.33]);

    const exam = loadLesson("0016-exam-mid-b59.html");
    const q3 = exam.cards.find((c) => c.id === "q3");
    assert.ok(q3, "Midterm B59 should have #q3");
    const q3Answers = [...q3.html.matchAll(/data-answer="([^"]+)"/g)].map((m) => Number(m[1]));
    assert.deepEqual(q3Answers, [330.75, 3732.5, 143327]);
  });
}
