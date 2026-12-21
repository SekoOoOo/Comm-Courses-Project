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
