"use strict";

const test = require("node:test");
const assert = require("node:assert/strict");
const { inspectCourseHtml } = require("../scripts/lib/course-html-inspector.js");

test("inspectCourseHtml parses valid lesson page metadata, cards, and playbook", () => {
  const html = `<!doctype html>
<html>
<head>
  <link rel="stylesheet" href="../../../assets/course.css">
</head>
<body data-course="fields-theory" data-page="lesson">
  <div id="course-progress-panel" class="progress-panel"></div>
  <div id="playbook" class="playbook-block"></div>
  <article class="card" id="d1" data-star="true" data-q="Q1" data-marks="10" data-refs="L1, L2"></article>
  <article class="card" id="d2"></article>
  <script src="../../../assets/drills.js"></script>
</body>
</html>`;

  const model = inspectCourseHtml(html);
  assert.equal(model.bodyCourse, "fields-theory");
  assert.equal(model.bodyPage, "lesson");
  assert.deepEqual(model.assetHrefs, ["../../../assets/course.css", "../../../assets/drills.js"]);
  assert.deepEqual(model.externalUrls, []);
  assert.deepEqual(model.progressPanel, { exists: true, hasProgressPanelClass: true });
  assert.equal(model.hasPlaybook, true);
  assert.equal(model.cards.length, 2);
  assert.deepEqual(
    {
      id: model.cards[0].id,
      isStar: model.cards[0].isStar,
      dataQ: model.cards[0].dataQ,
      dataMarks: model.cards[0].dataMarks,
      dataRefs: model.cards[0].dataRefs,
    },
    { id: "d1", isStar: true, dataQ: "Q1", dataMarks: "10", dataRefs: "L1, L2" }
  );
  assert.equal(model.cards[1].isStar, false);
});

test("inspectCourseHtml detects missing .progress-panel class, external URLs, and missing playbook", () => {
  const html = `<!doctype html>
<html>
<head>
  <link rel="stylesheet" href="https://cdn.example.com/style.css">
</head>
<body data-course="telecommunication">
  <div id="course-progress-panel" class="card-panel"></div>
  <script src="http://cdn.example.com/app.js"></script>
</body>
</html>`;

  const model = inspectCourseHtml(html);
  assert.equal(model.bodyCourse, "telecommunication");
  assert.equal(model.bodyPage, null);
  assert.deepEqual(model.progressPanel, { exists: true, hasProgressPanelClass: false });
  assert.deepEqual(model.externalUrls, [
    "https://cdn.example.com/style.css",
    "http://cdn.example.com/app.js",
  ]);
  assert.equal(model.hasPlaybook, false);
});

test("inspectCourseHtml parses flashcards and flashcard chapter groups", () => {
  const html = `
    <div class="fc-group" data-chapter="ch25">
      <div class="fc-card" data-fc-id="fc-1" data-star="true"></div>
      <div class="fc-card" data-fc-id="fc-2"></div>
    </div>
    <div class="fc-group" data-chapter="ch6">
      <div class="fc-card" data-star="true" data-fc-id="fc-3"></div>
    </div>
  `;

  const model = inspectCourseHtml(html);
  assert.deepEqual(model.flashcardChapters, ["ch25", "ch6"]);
  assert.deepEqual(model.flashcards, [
    { id: "fc-1", isStar: true },
    { id: "fc-2", isStar: false },
    { id: "fc-3", isStar: true },
  ]);
});

const { inspectAnswers } = require("../scripts/lib/course-html-inspector.js");

test("answer inspection flags missing or swapped written answers on mixed pages", () => {
  const page = inspectCourseHtml('<article class="card"><div class="num-check"></div></article>' +
    '<article class="card"><div class="written-recall" data-recall="other"></div></article>');
  const problems = inspectAnswers(page, ["first", "second"], {});
  assert.ok(problems.some(p => /card #1.*first/.test(p)));
  assert.ok(problems.some(p => /card #2.*second/.test(p)));
});

test("written answers require a working renderer, a defined answer and fully masked phrases", () => {
  const scripts = '<script src="../../../assets/written-recall.js"></script><script src="../recall.js"></script>';
  const card = '<article class="card"><div class="written-recall" data-recall="radio"></div></article>';
  const check = (value, src = scripts) => inspectAnswers(inspectCourseHtml(card + src), ["radio"], { radio: value });
  const valid = [["Term", ["[No. 7] [uses signaling]."]]];
  assert.deepEqual(check(valid), []);
  assert.match(check(valid, "").join(), /script/);
  for (const bad of [undefined, [], [["Term", []]], [["Term", ["[Signal] leak"]]], [["Term", ["[broken"]]]]) {
    assert.match(check(bad).join(), /radio/);
  }
});

test("non-exam drill cards separate lecture/explanation badges from sheet/exam badges", () => {
  const fs = require("node:fs");
  const path = require("node:path");
  const combined = [];
  for (const slug of ["fields-theory", "telecommunication"]) {
    const dir = path.join(__dirname, "../courses", slug, "lessons");
    const files = fs.readdirSync(dir).filter((f) => f.endsWith(".html") && !f.includes("exam")).sort();
    for (const f of files) {
      const model = inspectCourseHtml(fs.readFileSync(path.join(dir, f), "utf8"));
      model.cards.forEach((card, idx) => {
        for (const b of card.badges || []) {
          const hasLec = /\b(lecture|explanation|notes)\b/i.test(b.text);
          const hasSheetExam = /\b(sheet|exam|midterm|mid\b|final)\b/i.test(b.text);
          if (hasLec && hasSheetExam) {
            combined.push(`${slug}/${f} card #${idx + 1}: "${b.text}"`);
          }
        }
      });
    }
  }
  assert.deepEqual(combined, []);
});

test("canonical drill templates satisfy inspector contract and classify cleanly", () => {
  const fs = require("node:fs");
  const path = require("node:path");
  const { createCourseEngine } = require("../assets/drills.js");
  const engine = createCourseEngine({ getItem() { return null; }, setItem() {}, removeItem() {} });

  const cases = [
    ["drill-calculation.html", "Calculation", { recall: false, steps: true, numeric: true }],
    ["drill-written.html", "Written", { recall: true, steps: false, numeric: false }],
    ["drill-mixed.html", "Mixed", { recall: true, steps: false, numeric: true }]
  ];

  for (const [file, expectedType, expectFlags] of cases) {
    const html = fs.readFileSync(path.join(__dirname, "../templates", file), "utf8");
    const model = inspectCourseHtml(`<main><section id="drills">${html}</section></main>`);
    assert.equal(model.cards.length, 1, `${file} should define exactly one card`);
    const card = model.cards[0];
    const hasRecall = Boolean(card.recall);
    const hasNumeric = /data-num-check/.test(card.html);
    assert.equal(hasRecall, expectFlags.recall, `${file}: recall mismatch`);
    assert.equal(Boolean(card.hasStepsContainer), expectFlags.steps, `${file}: steps mismatch`);
    assert.equal(hasNumeric, expectFlags.numeric, `${file}: numeric mismatch`);
    assert.equal(engine.classifyDrillType({ hasRecall, hasNumeric }), expectedType, `${file}: type mismatch`);
    assert.ok(card.badges.some((b) => b.cls.split(/\s+/).includes("loc")), `${file}: missing .badge.loc`);
  }
});
