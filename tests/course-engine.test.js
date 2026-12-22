"use strict";

const test = require("node:test");
const assert = require("node:assert/strict");
const {
  COURSE_TOPOLOGY,
  COURSES_REGISTRY,
  SiteRoutes,
  createCourseEngine,
  createSubbarController,
  buildDashboardModel,
  buildThemedFaviconHref
} = require("../assets/drills.js");
const { resolveDeclarations } = require("../scripts/lib/course-css-inspector.js");

function createMemoryStorage(seed = {}) {
  const map = new Map(Object.entries(seed));
  return {
    getItem(k) { return map.has(k) ? map.get(k) : null; },
    setItem(k, v) { map.set(k, String(v)); },
    dump() { return Object.fromEntries(map.entries()); }
  };
}

test("gradeNumeric handles exact, tolerance, comma decimal, empty, and NaN", () => {
  const engine = createCourseEngine(createMemoryStorage());
  assert.equal(engine.gradeNumeric("10", 10, 2, "V").ok, true);
  assert.equal(engine.gradeNumeric("10.19", 10, 2, "V").ok, true);
  assert.equal(engine.gradeNumeric("10.3", 10, 2, "V").ok, false);
  assert.equal(engine.gradeNumeric("10,1", 10, 2, "V").ok, true);
  assert.equal(engine.gradeNumeric("", 10, 2, "V").message, "Enter a number.");
  assert.equal(engine.gradeNumeric("abc", 10, 2, "V").message, "Invalid number.");
});

test("weighted 1x/2x lesson, all-lessons, and revision progress math", () => {
  const store = createMemoryStorage();
  const topo = {
    cheatSheet: { file: "master-cheat-sheet.html", flashcards: 4 },
    lessons: [
      { file: "l1.html", regular: 2, starred: 1, isExam: false }, // 4 pts (core lesson)
      { file: "ref.html", regular: 4, starred: 0, isExam: false, isRefresher: true }, // excluded from All Lessons
      { file: "e1.html", regular: 1, starred: 1, isExam: true }   // excluded from All Lessons; 3 pts in Revision
    ]
  };
  const engine = createCourseEngine(store, topo);

  engine.saveLessonState("l1.html", [
    { id: "0", isStar: true },
    { id: "1", isStar: false },
    { id: "2", isStar: false }
  ], { "0": true });

  // Solving refresher or exam problems must NOT count toward All Lessons Progress
  engine.saveLessonState("ref.html", [
    { id: "0", isStar: false },
    { id: "1", isStar: false },
    { id: "2", isStar: false },
    { id: "3", isStar: false }
  ], { "0": true });
  engine.saveLessonState("e1.html", [{ id: "0", isStar: true }, { id: "1", isStar: false }], { "1": true });

  const lp = engine.computeLessonProgress("l1.html");
  assert.equal(lp.ptsEarned, 2);
  assert.equal(lp.ptsTotal, 4);
  assert.equal(lp.pct, 50);

  engine.setFlashcardState("c1", "got");
  engine.setFlashcardState("c2", "missed");

  const stats = engine.computeProgressStats();
  // All Lessons Progress counts only core lessons (excludes cheat sheet, refresher, and exams): 2 / 4 = 50%
  assert.equal(stats.allLessonsEarned, 2);
  assert.equal(stats.allLessonsTotal, 4);
  assert.equal(stats.allLessonsPct, 50);
  assert.equal(stats.lessonCount, 1);
  // Revision Progress = equal-weight average of Cheat Sheet (25%) + Refresher (25%) + exam lesson e1 (1/3 = 33.3%) -> 28%
  assert.equal(stats.revisionPct, 28);
  assert.equal(stats.revisionParts.length, 3);
  assert.equal(stats.fcGot, 1);
});

test("Revision Progress weights Cheat Sheet, Final 61, and Mids 62/61 equally (~33% each)", () => {
  const store = createMemoryStorage();
  const topo = {
    cheatSheet: { file: "master-cheat-sheet.html", navLabel: "Cheat Sheet", flashcards: 48 },
    lessons: [
      { file: "0009-exam-final-61.html", navLabel: "Final 61", regular: 2, starred: 4, isExam: true, totalMarks: 100 },
      { file: "0010-exam-mid-62-61.html", navLabel: "Mids 62/61", regular: 3, starred: 3, isExam: true, totalMarks: 65 }
    ]
  };
  const engine = createCourseEngine(store, topo);

  // Complete 100% of Cheat Sheet only -> 33%
  for (let i = 1; i <= 48; i++) engine.setFlashcardState("c" + i, "got");
  let st = engine.computeProgressStats();
  assert.equal(st.revisionPct, 33);
  assert.deepEqual(st.revisionParts, [
    { label: "Cheat Sheet", pct: 100 },
    { label: "Final 61", pct: 0 },
    { label: "Mids 62/61", pct: 0 }
  ]);

  // Complete 100% of Final 61 as well -> 67%
  const finalSpecs = [];
  const finalSolved = {};
  for (let i = 0; i < 6; i++) {
    finalSpecs.push({ id: String(i), isStar: i < 4 });
    finalSolved[String(i)] = true;
  }
  engine.saveLessonState("0009-exam-final-61.html", finalSpecs, finalSolved);
  st = engine.computeProgressStats();
  assert.equal(st.revisionPct, 67);

  // Complete 100% of Mids 62/61 as well -> 100%
  const midSpecs = [];
  const midSolved = {};
  for (let i = 0; i < 6; i++) {
    midSpecs.push({ id: String(i), isStar: i < 3 });
    midSolved[String(i)] = true;
  }
  engine.saveLessonState("0010-exam-mid-62-61.html", midSpecs, midSolved);
  st = engine.computeProgressStats();
  assert.equal(st.revisionPct, 100);
});

test("loadLessonState migrates legacy em_solved:: pathname key", () => {
  const store = createMemoryStorage({
    "em_solved::/old/path/0001.html": JSON.stringify({ "0": true, "2": true })
  });
  const engine = createCourseEngine(store);
  const migrated = engine.loadLessonState("0001.html", "/old/path/0001.html");
  assert.deepEqual(migrated.solvedIds, ["0", "2"]);
  assert.ok(store.getItem("em_solved_v2::0001.html"));
});

test("flashcard and dark mode persistence via storage adapter", () => {
  const store = createMemoryStorage();
  const engine = createCourseEngine(store);

  engine.setFlashcardState("ch6-01", "got");
  engine.setFlashcardState("ch6-02", "missed");
  assert.deepEqual(engine.loadFlashcardState(), { "ch6-01": "got", "ch6-02": "missed" });

  engine.resetFlashcardState();
  assert.deepEqual(engine.loadFlashcardState(), {});

  assert.equal(engine.getDarkMode(), false);
  engine.setDarkMode(true);
  assert.equal(engine.getDarkMode(), true);
});

test("COURSE_TOPOLOGY defines 10 lessons (7 core lessons) and 48 flashcards", () => {
  assert.equal(COURSE_TOPOLOGY.lessons.length, 10);
  assert.equal(COURSE_TOPOLOGY.cheatSheet.flashcards, 48);
  const engine = createCourseEngine(createMemoryStorage());
  const stats = engine.computeProgressStats();
  // Only L1–L7 count toward All Lessons Progress:
  // (2+2*4) + (4+2*3) + (2+2*3) + (5+2*4) + (5+2*4) + (2+2*3) + (1+2*3) = 10+10+8+13+13+8+7 = 69
  assert.equal(stats.lessonCount, 7);
  assert.equal(stats.allLessonsTotal, 69);
  // Revision Progress tracks Cheat Sheet + Ch. 2–5 + Final 61 + Mids 62/61 (4 equal parts)
  assert.deepEqual(
    stats.revisionParts.map((p) => p.label),
    ["Cheat Sheet", "Ch. 2–5", "Final 61", "Mids 62/61"]
  );
});

test("computeExamScore, buildPageTocModel, and resolveLessonRefs", () => {
  const store = createMemoryStorage();
  const engine = createCourseEngine(store);
  const specs = [
    { id: "0", isStar: true, marks: 17, anchor: "q1", label: "Q1" },
    { id: "1", isStar: false, marks: 15, anchor: "q4", label: "Q4" }
  ];
  engine.saveLessonState("0009-exam-final-61.html", specs, { "0": true });

  const score = engine.computeExamScore("0009-exam-final-61.html");
  assert.equal(score.earnedMarks, 17);
  assert.equal(score.totalMarks, 32);
  assert.equal(score.pct, 53);

  const examNav = engine.buildPageTocModel("0009-exam-final-61.html", [], specs, { "0": true });
  assert.equal(examNav.length, 2);
  assert.equal(examNav[0].kind, "card");
  assert.equal(examNav[0].label, "Q1 (17m)");
  assert.equal(examNav[0].isSolved, true);
  assert.equal(examNav[1].isSolved, false);
  assert.equal(examNav[0].anchor, "q1");

  const lessonNav = engine.buildPageTocModel(
    "0001-capacitance-energy-multidielectrics.html",
    [
      { id: "formulas", title: "1. Core Formulas" },
      { id: "drills", title: "2. Written Drills" }
    ],
    [{ id: "0", isStar: true, anchor: "" }, { id: "1", isStar: false, anchor: "d2" }],
    { "1": true }
  );
  assert.equal(lessonNav.length, 3);
  assert.equal(lessonNav[0].kind, "section");
  assert.equal(lessonNav[0].anchor, "formulas");
  assert.equal(lessonNav[0].label, "Formulas & Concepts");
  assert.equal(lessonNav[1].kind, "card");
  assert.equal(lessonNav[1].anchor, "drill-1");
  assert.equal(lessonNav[1].label, "D1 ★");
  assert.equal(lessonNav[1].isSolved, false);
  assert.equal(lessonNav[2].label, "D2");
  assert.equal(lessonNav[2].isSolved, true);

  const refs = engine.resolveLessonRefs("L1, Ch. 2–5, UNKNOWN");
  assert.equal(refs.length, 2);
  assert.equal(refs[0].href, "0001-capacitance-energy-multidielectrics.html");
  assert.equal(refs[1].href, "0008-ch2-5-rapid-refresher.html");
});

test("buildProgressPanelModel returns descriptors for each page kind", () => {
  const engine = createCourseEngine(createMemoryStorage());
  assert.deepEqual(
    engine.buildProgressPanelModel("0001-capacitance-energy-multidielectrics.html").map((b) => b.id),
    ["lesson", "all-lessons"]
  );
  assert.deepEqual(
    engine.buildProgressPanelModel("0008-ch2-5-rapid-refresher.html").map((b) => b.id),
    ["lesson", "revision"]
  );
  assert.deepEqual(
    engine.buildProgressPanelModel("0009-exam-final-61.html").map((b) => b.id),
    ["exam", "revision"]
  );
  assert.deepEqual(
    engine.buildProgressPanelModel("0010-exam-mid-62-61.html").map((b) => b.id),
    ["exam", "revision"]
  );
  assert.deepEqual(
    engine.buildProgressPanelModel("master-cheat-sheet.html").map((b) => b.id),
    ["cheatsheet", "revision"]
  );
});

test("getAdjacentPages resolves prev/next links across directories", () => {
  const engine = createCourseEngine(createMemoryStorage());
  const cs = engine.getAdjacentPages("master-cheat-sheet.html");
  assert.equal(cs.prev, null);
  assert.equal(cs.next.href, "../lessons/0001-capacitance-energy-multidielectrics.html");

  const l1 = engine.getAdjacentPages("0001-capacitance-energy-multidielectrics.html");
  assert.equal(l1.prev.href, "../reference/master-cheat-sheet.html");
  assert.equal(l1.next.href, "0002-coaxial-spherical-capacitors.html");

  const last = engine.getAdjacentPages("0010-exam-mid-62-61.html");
  assert.equal(last.prev.href, "0009-exam-final-61.html");
  assert.equal(last.next, null);
});

test("computeCheatSheetProgress weights starred flashcards 2x", () => {
  const store = createMemoryStorage();
  const topo = {
    cheatSheet: {
      file: "master-cheat-sheet.html",
      navLabel: "Cheat Sheet",
      flashcards: 4,
      starredFlashcardIds: ["c1", "c2"]
    },
    lessons: [
      { file: "e1.html", navLabel: "E1", regular: 2, starred: 0, isExam: true, totalMarks: 100 }
    ]
  };
  const engine = createCourseEngine(store, topo);
  // c1 (starred, 2 pts) + c3 (regular, 1 pt) out of 2*2 + 2*1 = 6 pts -> 50%
  engine.setFlashcardState("c1", "got");
  engine.setFlashcardState("c3", "got");
  const cs = engine.computeCheatSheetProgress();
  assert.equal(cs.starEarned, 1);
  assert.equal(cs.starTotal, 2);
  assert.equal(cs.regEarned, 1);
  assert.equal(cs.regTotal, 2);
  assert.equal(cs.ptsEarned, 3);
  assert.equal(cs.ptsTotal, 6);
  assert.equal(cs.pct, 50);

  const stats = engine.computeProgressStats();
  // Revision = average of Cheat Sheet (50%) and E1 (0%) -> 25%
  assert.equal(stats.revisionPct, 25);
});

test("toggleFlashcardState toggles got/missed off on second click", () => {
  const store = createMemoryStorage();
  const engine = createCourseEngine(store);

  // First click "got" -> sets "got"
  assert.equal(engine.toggleFlashcardState("ch6-01", "got"), "got");
  assert.deepEqual(engine.loadFlashcardState(), { "ch6-01": "got" });

  // Second click "got" -> clears it (undo)
  assert.equal(engine.toggleFlashcardState("ch6-01", "got"), null);
  assert.deepEqual(engine.loadFlashcardState(), {});

  // Switch "got" -> "missed" -> clear "missed"
  assert.equal(engine.toggleFlashcardState("ch6-01", "got"), "got");
  assert.equal(engine.toggleFlashcardState("ch6-01", "missed"), "missed");
  assert.deepEqual(engine.loadFlashcardState(), { "ch6-01": "missed" });
  assert.equal(engine.toggleFlashcardState("ch6-01", "missed"), null);
  assert.deepEqual(engine.loadFlashcardState(), {});
});

test("evaluateFlashcardDeck filters by chapter, missedOnly, and starredOnly", () => {
  const engine = createCourseEngine(createMemoryStorage());
  const cards = [
    { id: "ch6-01", chapter: "ch6", isStar: true },
    { id: "ch6-02", chapter: "ch6", isStar: false },
    { id: "ch7-01", chapter: "ch7", isStar: true }
  ];
  const state = { "ch6-01": "got", "ch6-02": "missed", "ch7-01": "missed" };

  const all = engine.evaluateFlashcardDeck(cards, state, { chapter: "all" });
  assert.equal(all.got, 1);
  assert.equal(all.missed, 2);
  assert.equal(all.total, 3);
  assert.deepEqual(Object.keys(all.visibleIds), ["ch6-01", "ch6-02", "ch7-01"]);

  const ch6Missed = engine.evaluateFlashcardDeck(cards, state, { chapter: "ch6", missedOnly: true });
  assert.deepEqual(Object.keys(ch6Missed.visibleIds), ["ch6-02"]);
  assert.deepEqual(Object.keys(ch6Missed.visibleChapters), ["ch6"]);

  const starredMissed = engine.evaluateFlashcardDeck(cards, state, { missedOnly: true, starredOnly: true });
  assert.deepEqual(Object.keys(starredMissed.visibleIds), ["ch7-01"]);
  assert.deepEqual(Object.keys(starredMissed.visibleChapters), ["ch7"]);
});

test("simulateCapacitorChange matches physics invariants for all scenarios", () => {
  const engine = createCourseEngine(createMemoryStorage());
  const bySym = (tiles) => Object.fromEntries(tiles.map((t) => [t.sym, t]));

  // Pull dielectric εr=12 out while connected: C,D,Q,W_E ÷ 12; V₀,E unchanged
  const pullConn = bySym(engine.simulateCapacitorChange(true, 1 / 12, 1));
  assert.equal(pullConn["V₀"].val, "1× (fixed)");
  assert.equal(pullConn["C"].val, "÷ 12");
  assert.equal(pullConn["E"].val, "1× (same)");
  assert.equal(pullConn["D"].val, "÷ 12");
  assert.equal(pullConn["Q"].val, "÷ 12");
  assert.equal(pullConn["W_E"].val, "÷ 12");

  // Pull dielectric εr=12 out while disconnected: C ÷ 12; E,V₀,W_E × 12; Q,D unchanged
  const pullDisc = bySym(engine.simulateCapacitorChange(false, 1 / 12, 1));
  assert.equal(pullDisc["Q"].val, "1× (fixed)");
  assert.equal(pullDisc["C"].val, "÷ 12");
  assert.equal(pullDisc["D"].val, "1× (same)");
  assert.equal(pullDisc["E"].val, "× 12");
  assert.equal(pullDisc["V₀"].val, "× 12");
  assert.equal(pullDisc["W_E"].val, "× 12");

  // Separate plates 10× while disconnected: E,D unchanged; V₀,W_E × 10
  const sepDisc = bySym(engine.simulateCapacitorChange(false, 1, 10));
  assert.equal(sepDisc["E"].val, "1× (same)");
  assert.equal(sepDisc["V₀"].val, "× 10");
  assert.equal(sepDisc["W_E"].val, "× 10");
});

test("getMasteredFiles requires all starred solved and >= 50% progress (85% fallback if no stars)", () => {
  const store = createMemoryStorage();
  const topo = {
    cheatSheet: { file: "master-cheat-sheet.html", flashcards: 4 },
    lessons: [
      { file: "l1.html", regular: 2, starred: 4, isExam: false }, // 10 pts
      { file: "l2.html", regular: 4, starred: 3, isExam: false }, // 10 pts
      { file: "l3.html", regular: 4, starred: 1, isExam: false }, // 6 pts
      { file: "exam.html", regular: 2, starred: 0, isExam: true } // 2 pts (no stars)
    ]
  };
  const engine = createCourseEngine(store, topo);

  // l1: 4/4 starred solved, 8/10 = 80% (>= 50%) -> mastered
  engine.saveLessonState("l1.html", [
    { id: "0", isStar: true },
    { id: "1", isStar: true },
    { id: "2", isStar: true },
    { id: "3", isStar: true },
    { id: "4", isStar: false },
    { id: "5", isStar: false }
  ], { "0": true, "1": true, "2": true, "3": true });

  // l2: only 2/3 starred solved, 4/4 regular -> 8/10 = 80% (>= 50%) -> NOT mastered
  engine.saveLessonState("l2.html", [
    { id: "0", isStar: true },
    { id: "1", isStar: true },
    { id: "2", isStar: true },
    { id: "3", isStar: false },
    { id: "4", isStar: false },
    { id: "5", isStar: false },
    { id: "6", isStar: false }
  ], { "0": true, "1": true, "3": true, "4": true, "5": true, "6": true });

  // l3: 1/1 starred solved, 0/4 regular -> 2/6 = 33% (< 50%) -> NOT mastered
  engine.saveLessonState("l3.html", [
    { id: "0", isStar: true },
    { id: "1", isStar: false },
    { id: "2", isStar: false },
    { id: "3", isStar: false },
    { id: "4", isStar: false }
  ], { "0": true });

  // exam: 0 starred, 2/2 = 100% (>= 85%) -> mastered
  engine.saveLessonState("exam.html", [
    { id: "0", isStar: false },
    { id: "1", isStar: false }
  ], { "0": true, "1": true });

  assert.deepEqual(engine.getMasteredFiles(), { "l1.html": true, "exam.html": true });

  // Solve the last starred problem in l2 -> now 3/3 starred and 100% -> mastered
  engine.saveLessonState("l2.html", [
    { id: "0", isStar: true },
    { id: "1", isStar: true },
    { id: "2", isStar: true },
    { id: "3", isStar: false },
    { id: "4", isStar: false },
    { id: "5", isStar: false },
    { id: "6", isStar: false }
  ], { "0": true, "1": true, "2": true, "3": true, "4": true, "5": true, "6": true });

  assert.deepEqual(engine.getMasteredFiles(), { "l1.html": true, "l2.html": true, "exam.html": true });
});

test("buildTopbarModel resolves relative hrefs and Cheat Sheet 85% mastery", () => {
  const store = createMemoryStorage();
  const topo = {
    cheatSheet: { file: "master-cheat-sheet.html", navLabel: "Cheat Sheet", brand: "CS Brand", flashcards: 2, starredFlashcardIds: [] },
    lessons: [
      { file: "0001-l1.html", navLabel: "L1", brand: "L1 Brand", regular: 2, starred: 0, isExam: false }
    ]
  };
  const engine = createCourseEngine(store, topo);
  engine.setFlashcardState("c1", "got");
  engine.setFlashcardState("c2", "got"); // 100% mastered

  const fromCheat = engine.buildTopbarModel("master-cheat-sheet.html");
  assert.equal(fromCheat.brand, "CS Brand");
  assert.equal(fromCheat.links[0].label, "Hub");
  assert.equal(fromCheat.links[0].href, "../index.html");
  assert.equal(fromCheat.links[0].isActive, false);
  assert.equal(fromCheat.links[1].href, "../lessons/0001-l1.html");
  assert.equal(fromCheat.links[1].isActive, false);
  assert.equal(fromCheat.links[2].href, "master-cheat-sheet.html");
  assert.equal(fromCheat.links[2].isActive, true);
  assert.equal(fromCheat.links[2].isMastered, true);

  const fromL1 = engine.buildTopbarModel("0001-l1.html");
  assert.equal(fromL1.brand, "L1 Brand");
  assert.equal(fromL1.links[0].href, "../index.html");
  assert.equal(fromL1.links[1].href, "0001-l1.html");
  assert.equal(fromL1.links[1].isActive, true);
  assert.equal(fromL1.links[2].href, "../reference/master-cheat-sheet.html");
  assert.equal(fromL1.links[2].isMastered, true);
});

test("exam timer pacing, countdown math, and persistence", () => {
  const store = createMemoryStorage();
  const engine = createCourseEngine(store);

  // Final 61: 100 marks / 180 min -> 17 marks ≈ 31 min
  assert.equal(engine.computeQuestionPacingMinutes("0009-exam-final-61.html", 17), 31);
  // Mids 62/61: 65 marks / 120 min -> 15 marks ≈ 28 min
  assert.equal(engine.computeQuestionPacingMinutes("0010-exam-mid-62-61.html", 15), 28);
  // Non-exam returns 0
  assert.equal(engine.computeQuestionPacingMinutes("0001-capacitance-energy-multidielectrics.html", 10), 0);

  const init = engine.loadExamTimer("0009-exam-final-61.html");
  assert.equal(init.remainingSec, 180 * 60);
  assert.equal(init.running, false);
  assert.equal(engine.formatCountdown(init.remainingSec), "03:00:00");

  engine.saveExamTimer("0009-exam-final-61.html", { remainingSec: 600, running: true, updatedAt: 1000 });
  const loaded = engine.loadExamTimer("0009-exam-final-61.html");
  assert.equal(engine.computeRemainingSeconds(loaded, 1000 + 125 * 1000), 475);
  assert.equal(engine.formatCountdown(475), "00:07:55");

  const reset = engine.resetExamTimer("0009-exam-final-61.html");
  assert.equal(reset.remainingSec, 180 * 60);
  assert.equal(reset.running, false);
});

test("buildTopbarProgressModel returns current page progress bar for lesson, exam, refresher, and cheat sheet", () => {
  const store = createMemoryStorage();
  const engine = createCourseEngine(store);

  // Mark 1 starred drill solved in Lesson 1 (4 starred = 8 pts, 2 regular = 2 pts -> total 10 pts; 1 starred = 2/10 = 20%)
  engine.saveLessonState("0001-capacitance-energy-multidielectrics.html", [
    { id: "0", isStar: true }, { id: "1", isStar: true },
    { id: "2", isStar: true }, { id: "3", isStar: true },
    { id: "4", isStar: false }, { id: "5", isStar: false },
  ], { "0": true });
  const l1 = engine.buildTopbarProgressModel("0001-capacitance-energy-multidielectrics.html");
  assert.equal(l1.id, "lesson");
  assert.equal(l1.label, "Lesson Progress");
  assert.equal(l1.pct, 20);
  assert.equal(l1.starPct, 20);
  assert.equal(l1.regPct, 0);

  // Exam page returns Exam Progress
  const ex = engine.buildTopbarProgressModel("0009-exam-final-61.html");
  assert.equal(ex.id, "exam");
  assert.equal(ex.label, "Exam Progress");
  assert.equal(ex.pct, 0);

  // Refresher page returns Lesson Progress
  const ref = engine.buildTopbarProgressModel("0008-ch2-5-rapid-refresher.html");
  assert.equal(ref.id, "lesson");
  assert.equal(ref.label, "Lesson Progress");
  assert.equal(ref.pct, 0);

  // Cheat sheet returns Cheat Sheet Progress
  const cs = engine.buildTopbarProgressModel("master-cheat-sheet.html");
  assert.equal(cs.id, "cheatsheet");
  assert.equal(cs.label, "Cheat Sheet Progress");
  assert.equal(cs.pct, 0);

  // Unknown file returns null
  assert.equal(engine.buildTopbarProgressModel("nonexistent.html"), null);
});

test("Hub page: resolvePageHref, buildTopbarModel, buildProgressPanelModel, and buildHubModel for index.html", () => {
  const store = createMemoryStorage();
  const engine = createCourseEngine(store);

  // Mark L1 100% solved (4 starred + 2 regular)
  engine.saveLessonState("0001-capacitance-energy-multidielectrics.html", [
    { id: "0", isStar: true }, { id: "1", isStar: true },
    { id: "2", isStar: true }, { id: "3", isStar: true },
    { id: "4", isStar: false }, { id: "5", isStar: false },
  ], { "0": true, "1": true, "2": true, "3": true, "4": true, "5": true });

  const hubTop = engine.buildTopbarModel("index.html");
  assert.equal(hubTop.brand, "EM Exam Sprint · Course Hub");
  assert.equal(hubTop.brandHref, "index.html");
  assert.deepEqual(
    hubTop.links.map((l) => l.label),
    ["Hub", "L1", "L2", "L3", "L4", "L5", "L6", "L7", "Ch. 2–5", "Cheat Sheet", "Final 61", "Mids 62/61"]
  );
  assert.equal(hubTop.links[0].isActive, true);
  assert.equal(hubTop.links[1].href, "lessons/0001-capacitance-energy-multidielectrics.html");
  assert.equal(hubTop.links[1].isMastered, true);
  assert.equal(hubTop.links[9].href, "reference/master-cheat-sheet.html");

  assert.equal(engine.buildTopbarModel("0001-capacitance-energy-multidielectrics.html").brandHref, "../index.html");
  assert.equal(engine.buildTopbarModel("master-cheat-sheet.html").brandHref, "../index.html");

  assert.deepEqual(
    engine.buildProgressPanelModel("index.html").map((b) => b.id),
    ["all-lessons", "revision"]
  );

  const hub = engine.buildHubModel();
  assert.equal(hub.coreLessons.length, 7);
  assert.equal(hub.coreLessons[0].pct, 100);
  assert.equal(hub.coreLessons[0].isMastered, true);
  assert.equal(hub.coreLessons[0].href, "lessons/0001-capacitance-energy-multidielectrics.html");
  assert.equal(hub.revisionItems.length, 4);
  assert.equal(hub.revisionItems[0].href, "reference/master-cheat-sheet.html");
  assert.equal(hub.nextRecommended.file, "0002-coaxial-spherical-capacitors.html");
});

test("COURSES_REGISTRY exports active Fields Theory, Telecom placeholder, and 5 Coming Soon subjects", () => {
  assert.ok(Array.isArray(COURSES_REGISTRY));
  assert.equal(COURSES_REGISTRY.length, 7);

  const bySlug = Object.fromEntries(COURSES_REGISTRY.map((c) => [c.slug, c]));
  assert.equal(bySlug["fields-theory"].status, "active");
  assert.equal(bySlug["fields-theory"].storagePrefix, "em");
  assert.equal(bySlug["fields-theory"], COURSE_TOPOLOGY);

  assert.equal(bySlug["telecommunication"].status, "active");
  assert.equal(bySlug["telecommunication"].storagePrefix, "telecom");
  assert.equal(bySlug["telecommunication"].code, "ELC3407");

  const comingSoonSlugs = [
    "antenna",
    "control-systems",
    "digital-electronics",
    "opto-electronics",
    "project-management"
  ];
  for (const s of comingSoonSlugs) {
    assert.equal(bySlug[s].status, "coming_soon", `${s} should be coming_soon`);
  }
});

test("createCourseEngine isolates solved, flashcard, and timer keys by storagePrefix while sharing em_dark_mode", () => {
  const store = createMemoryStorage();
  const emTopo = {
    slug: "fields-theory",
    storagePrefix: "em",
    cheatSheet: { file: "master-cheat-sheet.html", flashcards: 2 },
    lessons: [{ file: "l1.html", regular: 2, starred: 0, isExam: false }]
  };
  const telTopo = {
    slug: "telecommunication",
    storagePrefix: "telecom",
    cheatSheet: { file: "master-cheat-sheet.html", flashcards: 2 },
    lessons: [{ file: "l1.html", regular: 2, starred: 0, isExam: false }]
  };

  const em = createCourseEngine(store, emTopo);
  const tel = createCourseEngine(store, telTopo);

  em.saveLessonState("l1.html", [{ id: "0", isStar: false }, { id: "1", isStar: false }], { "0": true });
  tel.saveLessonState("l1.html", [{ id: "0", isStar: false }, { id: "1", isStar: false }], { "0": true, "1": true });
  em.setFlashcardState("c1", "got");
  tel.setFlashcardState("c1", "missed");

  assert.deepEqual(em.loadLessonState("l1.html").solvedIds, ["0"]);
  assert.deepEqual(tel.loadLessonState("l1.html").solvedIds, ["0", "1"]);
  assert.equal(em.loadFlashcardState().c1, "got");
  assert.equal(tel.loadFlashcardState().c1, "missed");

  assert.ok(store.getItem("em_solved_v2::l1.html"));
  assert.ok(store.getItem("telecom_solved_v2::l1.html"));
  assert.ok(store.getItem("em_cheatsheet_fc_v1"));
  assert.ok(store.getItem("telecom_cheatsheet_fc_v1"));

  // Dark mode is shared globally via em_dark_mode
  tel.setDarkMode(true);
  assert.equal(em.getDarkMode(), true);
  assert.equal(store.getItem("em_dark_mode"), "1");
});

test("buildDashboardModel returns active cards with live stats and comingSoon cards", () => {
  const store = createMemoryStorage();
  const registry = [
    {
      slug: "fields-theory",
      status: "active",
      storagePrefix: "em",
      code: "ELC34xx",
      title: "Fields Theory (Electromagnetics)",
      subtitle: "Ch. 6–9",
      brand: "EM",
      cheatSheet: { file: "master-cheat-sheet.html", flashcards: 2, starredFlashcardIds: [] },
      lessons: [
        { file: "l1.html", regular: 2, starred: 0, isExam: false },
        { file: "e1.html", regular: 2, starred: 0, isExam: true }
      ]
    },
    {
      slug: "antenna",
      status: "coming_soon",
      storagePrefix: "antenna",
      code: "",
      title: "Antenna",
      subtitle: "Coming soon",
      brand: "Antenna",
      cheatSheet: { file: "master-cheat-sheet.html", flashcards: 0, starredFlashcardIds: [] },
      lessons: []
    }
  ];

  const em = createCourseEngine(store, registry[0]);
  em.saveLessonState("l1.html", [{ id: "0", isStar: false }, { id: "1", isStar: false }], { "0": true, "1": true });
  em.setFlashcardState("c1", "got");
  em.setFlashcardState("c2", "got");

  const model = buildDashboardModel(store, registry);
  assert.equal(model.active.length, 1);
  assert.equal(model.comingSoon.length, 1);

  const card = model.active[0];
  assert.equal(card.slug, "fields-theory");
  assert.equal(card.code, "ELC34xx");
  assert.equal(card.title, "Fields Theory (Electromagnetics)");
  assert.equal(card.subtitle, "Ch. 6–9");
  assert.equal(card.href, "courses/fields-theory/index.html");
  assert.equal(card.allLessonsPct, 100);
  assert.equal(card.revisionPct, 50); // Cheat Sheet 100%, E1 0% -> 50%
  assert.equal(card.masteredCount, 2); // l1 + cheatSheet mastered
  assert.equal(card.totalMasterable, 3); // l1 + e1 + cheatSheet

  assert.equal(model.comingSoon[0].slug, "antenna");
  assert.equal(model.comingSoon[0].title, "Antenna");
});

test("buildTopbarModel exposes unified dashboardHref, prev/next, Lessons dropdown, Exams dropdown, and Cheat Sheet link", () => {
  const store = createMemoryStorage();
  const engine = createCourseEngine(store);

  // Mark L1 100% solved
  engine.saveLessonState("0001-capacitance-energy-multidielectrics.html", [
    { id: "0", isStar: true }, { id: "1", isStar: true },
    { id: "2", isStar: true }, { id: "3", isStar: true },
    { id: "4", isStar: false }, { id: "5", isStar: false },
  ], { "0": true, "1": true, "2": true, "3": true, "4": true, "5": true });

  const fromHub = engine.buildTopbarModel("index.html");
  assert.equal(fromHub.dashboardHref, "../../index.html");
  assert.equal(fromHub.hubLink.isActive, true);
  assert.equal(fromHub.lessonDropdown.length, 8); // L1–L7 + Ch. 2–5 refresher
  assert.equal(fromHub.lessonDropdown[0].isMastered, true);
  assert.equal(fromHub.examDropdown.length, 2); // Final 61 + Mids 62/61
  assert.equal(fromHub.cheatSheetLink.href, "reference/master-cheat-sheet.html");
  assert.equal(fromHub.prev, null);
  assert.equal(fromHub.next, null);

  const fromL1 = engine.buildTopbarModel("0001-capacitance-energy-multidielectrics.html");
  assert.equal(fromL1.dashboardHref, "../../../index.html");
  assert.equal(fromL1.lessonDropdown[0].isActive, true);
  assert.equal(fromL1.lessonDropdown[0].isMastered, true);
  assert.equal(fromL1.prev.href, "../reference/master-cheat-sheet.html");
  assert.equal(fromL1.next.href, "0002-coaxial-spherical-capacitors.html");

  const fromCS = engine.buildTopbarModel("master-cheat-sheet.html");
  assert.equal(fromCS.dashboardHref, "../../../index.html");
  assert.equal(fromCS.cheatSheetLink.isActive, true);
  assert.equal(fromCS.prev, null);
  assert.equal(fromCS.next.href, "../lessons/0001-capacitance-energy-multidielectrics.html");
});

test("Telecom Hub topbar brand is derived from topology, never hardcoded to EM Exam Sprint", () => {
  const telecom = COURSES_REGISTRY.find((c) => c.slug === "telecommunication");
  assert.ok(telecom, "telecommunication course must exist");
  const engine = createCourseEngine(createMemoryStorage(), telecom);
  const fromHub = engine.buildTopbarModel("index.html");
  assert.equal(fromHub.brand, "Telecom Exam Sprint · Course Hub");
  assert.ok(!fromHub.brand.includes("EM Exam Sprint"));
});

test("SiteRoutes returns exact relative paths for all 4 page kinds", () => {
  assert.equal(SiteRoutes.toDashboard("dashboard"), "index.html");
  assert.equal(SiteRoutes.toDashboard("hub"), "../../index.html");
  assert.equal(SiteRoutes.toDashboard("lesson"), "../../../index.html");
  assert.equal(SiteRoutes.toDashboard("reference"), "../../../index.html");

  assert.equal(SiteRoutes.toHub("hub"), "index.html");
  assert.equal(SiteRoutes.toHub("lesson"), "../index.html");
  assert.equal(SiteRoutes.toHub("reference"), "../index.html");

  assert.equal(SiteRoutes.toCourseHub("telecommunication"), "courses/telecommunication/index.html");

  assert.equal(SiteRoutes.toAsset("dashboard", "drills.js"), "assets/drills.js");
  assert.equal(SiteRoutes.toAsset("hub", "drills.js"), "../../assets/drills.js");
  assert.equal(SiteRoutes.toAsset("lesson", "drills.js"), "../../../assets/drills.js");
  assert.equal(SiteRoutes.toAsset("reference", "drills.js"), "../../../assets/drills.js");
});

test("Telecommunication end-to-end link resolution for 13 lessons, Cheat Sheet, Hub, and Dashboard", () => {
  const fs = require("node:fs");
  const path = require("node:path");
  const root = path.resolve(__dirname, "..");
  const telecom = COURSES_REGISTRY.find((c) => c.slug === "telecommunication");
  assert.equal(telecom.lessons.length, 13);

  const engine = createCourseEngine(createMemoryStorage(), telecom);
  const checkFromPage = (pageFile, dirRel) => {
    const model = engine.buildTopbarModel(pageFile);
    const checkHref = (href, label) => {
      const target = path.resolve(root, dirRel, href);
      assert.ok(fs.existsSync(target), `Missing target for ${label} from ${pageFile}: ${href} -> ${target}`);
    };
    checkHref(model.dashboardHref, "dashboard");
    checkHref(model.hubLink.href, "hub");
    checkHref(model.cheatSheetLink.href, "cheatSheet");
    model.lessonDropdown.forEach((item) => checkHref(item.href, `lesson:${item.label}`));
    model.examDropdown.forEach((item) => checkHref(item.href, `exam:${item.label}`));
    if (model.prev) checkHref(model.prev.href, "prev");
    if (model.next) checkHref(model.next.href, "next");
  };

  checkFromPage("index.html", "courses/telecommunication");
  checkFromPage(telecom.cheatSheet.file, "courses/telecommunication/reference");
  telecom.lessons.forEach((l) => checkFromPage(l.file, "courses/telecommunication/lessons"));
});

function createDomStub() {
  function makeEl(tag) {
    const classes = new Set();
    const attrs = {};
    const listeners = {};
    const children = [];
    const el = {
      tagName: tag.toUpperCase(),
      href: "",
      type: "",
      textContent: "",
      title: "",
      className: "",
      children,
      classList: {
        add: (...names) => names.forEach((n) => classes.add(n)),
        remove: (...names) => names.forEach((n) => classes.delete(n)),
        contains: (n) => classes.has(n),
        toggle: (n, force) => {
          if (force === undefined) {
            if (classes.has(n)) classes.delete(n);
            else classes.add(n);
          } else if (force) classes.add(n);
          else classes.delete(n);
        }
      },
      setAttribute: (k, v) => { attrs[k] = String(v); },
      getAttribute: (k) => attrs[k] || null,
      appendChild: (child) => { children.push(child); return child; },
      contains: (target) => el === target || children.some((c) => c.contains(target)),
      addEventListener: (ev, fn) => { (listeners[ev] = listeners[ev] || []).push(fn); },
      dispatch: (ev, payload = {}) => {
        (listeners[ev] || []).forEach((fn) => fn(payload));
      }
    };
    return el;
  }
  const docListeners = {};
  const doc = {
    createElement: (tag) => makeEl(tag),
    addEventListener: (ev, fn) => { (docListeners[ev] = docListeners[ev] || []).push(fn); },
    dispatch: (ev, payload = {}) => {
      (docListeners[ev] || []).forEach((fn) => fn(payload));
    }
  };
  return { doc, makeEl };
}

test("topbar buttons share 34px pill height and back button is a 34px circle", () => {
  const fs = require("node:fs");
  const path = require("node:path");
  const css = fs.readFileSync(path.resolve(__dirname, "../assets/course.css"), "utf8");

  const navBtn = resolveDeclarations(css, ".topbar-nav a");
  assert.equal(navBtn.height, "34px");
  assert.equal(navBtn["border-radius"], "999px");

  const navButton = resolveDeclarations(css, ".topbar-nav button");
  assert.equal(navButton.height, "34px");
  assert.equal(navButton["border-radius"], "999px");

  const back = resolveDeclarations(css, ".topbar-back");
  assert.equal(back.width, "34px");
  assert.equal(back.height, "34px");
  assert.equal(back["border-radius"], "50%");
});

test("theme tokens keep Fields Theory default and apply PO1 palette to Telecommunication", () => {
  const fs = require("node:fs");
  const path = require("node:path");
  const css = fs.readFileSync(path.resolve(__dirname, "../assets/course.css"), "utf8");

  const root = resolveDeclarations(css, ":root");
  assert.equal(root["--navy"], "#1e3a8a");
  assert.equal(root["--amber-border"], "#d97706");
  assert.equal(root["--topbar-bg"], "#1e3a8a");

  const dark = resolveDeclarations(css, "body.dark-mode");
  assert.equal(dark["--topbar-bg"], "#0d1320");
  assert.equal(dark["--topbar-ctrl-hover-bg"], "#2563eb");
  assert.equal(dark["--topbar-ctrl-hover-fg"], "#ffffff");

  const tcLight = resolveDeclarations(css, 'body[data-course="telecommunication"]');
  assert.equal(tcLight["--navy"], "#4c1d95");
  assert.equal(tcLight["--amber-border"], "#ea580c");
  assert.equal(tcLight["--bg"], "#fcfbfe");
  assert.equal(tcLight["--topbar-bg"], "#4c1d95");

  const tcDark = resolveDeclarations(css, 'body.dark-mode[data-course="telecommunication"]');
  assert.equal(tcDark["--navy"], "#c4b5fd");
  assert.equal(tcDark["--amber-border"], "#f97316");
  assert.equal(tcDark["--bg"], "#120f1d");
  assert.equal(tcDark["--topbar-bg"], "#231247");
  assert.equal(tcDark["--topbar-ctrl-hover-bg"], "#7c3aed");
  assert.equal(tcDark["--topbar-ctrl-hover-fg"], "#ffffff");
});

test("all topbar controls, subbars, drills, and back arrow share hover token seam", () => {
  const fs = require("node:fs");
  const path = require("node:path");
  const css = fs.readFileSync(path.resolve(__dirname, "../assets/course.css"), "utf8");

  for (const sel of [
    ".topbar-back:hover",
    ".topbar-nav a:hover",
    ".topbar-nav button:hover",
    ".topbar-nav a.active",
    ".topbar-subbar a:hover",
    ".topbar-subbar a.is-active",
    ".topbar-drills a:hover",
    ".topbar-drills a:active"
  ]) {
    const decl = resolveDeclarations(css, sel);
    assert.equal(decl.background, "var(--topbar-ctrl-hover-bg)", `Expected hover bg token on ${sel}`);
    assert.equal(decl.color, "var(--topbar-ctrl-hover-fg)", `Expected hover fg token on ${sel}`);
    assert.equal(decl["border-color"], "var(--topbar-ctrl-hover-border)", `Expected hover border token on ${sel}`);
  }

  // Dead dropdown CSS is deleted
  assert.equal(Object.keys(resolveDeclarations(css, ".topbar-dropdown-menu")).length, 0);

  // Subbar and drills share container layout and link styling
  assert.equal(resolveDeclarations(css, ".topbar-subbar").flex, "0 0 100%");
  assert.equal(resolveDeclarations(css, ".topbar-subbar")["justify-content"], "center");
  assert.equal(resolveDeclarations(css, ".topbar-drills").flex, "0 0 100%");
  assert.equal(resolveDeclarations(css, ".topbar-subbar a")["border-radius"], "5px");
  assert.equal(resolveDeclarations(css, ".topbar-drills a")["border-radius"], "5px");
});

test("createSubbarController manages mutually exclusive drawers, Escape, and outside click", () => {
  const { doc, makeEl } = createDomStub();
  const navHost = makeEl("nav");
  const ctrl = createSubbarController(navHost, doc);

  const lessons = ctrl.add("Lessons", "lessons", [
    { href: "l1.html", file: "l1.html", label: "L1", isActive: true }
  ]);
  const exams = ctrl.add("Exams", "exams", [
    { href: "e1.html", file: "e1.html", label: "E1", isMastered: true }
  ]);
  navHost.appendChild(lessons.btn);
  navHost.appendChild(exams.btn);
  ctrl.mountSubbars();
  ctrl.bindGlobalDismiss();

  assert.equal(lessons.btn.className, "topbar-subbar-btn");
  assert.equal(lessons.btn.getAttribute("aria-expanded"), "false");

  // Open Lessons
  lessons.btn.dispatch("click", { stopPropagation() {} });
  assert.equal(lessons.subbar.classList.contains("is-open"), true);
  assert.equal(lessons.btn.getAttribute("aria-expanded"), "true");
  assert.equal(navHost.classList.contains("has-open-subbar"), true);

  // Opening Exams closes Lessons
  exams.btn.dispatch("click", { stopPropagation() {} });
  assert.equal(lessons.subbar.classList.contains("is-open"), false);
  assert.equal(exams.subbar.classList.contains("is-open"), true);
  assert.equal(navHost.classList.contains("has-open-subbar"), true);

  // Escape closes all
  doc.dispatch("keydown", { key: "Escape" });
  assert.equal(exams.subbar.classList.contains("is-open"), false);
  assert.equal(navHost.classList.contains("has-open-subbar"), false);

  // Re-open and dismiss with outside click
  lessons.btn.dispatch("click", { stopPropagation() {} });
  doc.dispatch("click", { target: makeEl("div") });
  assert.equal(lessons.subbar.classList.contains("is-open"), false);
  assert.equal(navHost.classList.contains("has-open-subbar"), false);
});

test("dark-mode secondary buttons (used in .fc-controls) use theme tokens instead of hardcoded slate blue", () => {
  const fs = require("node:fs");
  const path = require("node:path");
  const css = fs.readFileSync(path.resolve(__dirname, "../assets/course.css"), "utf8");

  const sec = resolveDeclarations(css, "body.dark-mode .btn.secondary");
  assert.equal(sec.background, "var(--surface-alt)");
  assert.equal(sec["border-color"], "var(--border)");

  const secHover = resolveDeclarations(css, "body.dark-mode .btn.secondary:hover");
  assert.equal(secHover.background, "var(--toc-hover)");
  assert.equal(secHover.color, "var(--ink)");
});

test("buildDashboardModel groups Batch 61 and Batch 62 and classifyDrillType labels cards", () => {
  const store = createMemoryStorage();
  const model = buildDashboardModel(store, COURSES_REGISTRY);
  assert.deepEqual(
    model.batches.map((b) => b.label),
    ["Batch 61", "Batch 62"]
  );
  assert.deepEqual(
    model.batches[0].active.map((c) => c.slug),
    ["telecommunication"]
  );
  assert.equal(model.batches[0].comingSoon.length, 5);
  assert.deepEqual(
    model.batches[1].active.map((c) => c.slug),
    ["fields-theory"]
  );
  assert.equal(model.batches[1].comingSoon.length, 0);

  const engine = createCourseEngine(store);
  assert.equal(engine.classifyDrillType({ hasRecall: true, hasNumeric: true }), "Mixed");
  assert.equal(engine.classifyDrillType({ hasRecall: true, hasNumeric: false }), "Written");
  assert.equal(engine.classifyDrillType({ hasRecall: false, hasNumeric: true }), "Calculation");
  assert.equal(engine.classifyDrillType({ hasRecall: false, hasNumeric: false }), "Calculation");
});

test("buildThemedFaviconHref sets stroke to active theme color and falls back cleanly", () => {
  const telecomHref = buildThemedFaviconHref("#4c1d95");
  assert.ok(telecomHref.startsWith("data:image/svg+xml,"));
  assert.ok(decodeURIComponent(telecomHref).includes('stroke="#4c1d95"'));

  const dashHref = buildThemedFaviconHref("#3f3f46");
  assert.ok(decodeURIComponent(dashHref).includes('stroke="#3f3f46"'));

  const fallbackHref = buildThemedFaviconHref("");
  assert.ok(decodeURIComponent(fallbackHref).includes('stroke="#3b82f6"'));
});

test("getDarkMode treats both '1' and legacy synced 'true' as dark mode", () => {
  assert.equal(createCourseEngine(createMemoryStorage({ em_dark_mode: "1" })).getDarkMode(), true);
  assert.equal(createCourseEngine(createMemoryStorage({ em_dark_mode: "true" })).getDarkMode(), true);
  assert.equal(createCourseEngine(createMemoryStorage({ em_dark_mode: "0" })).getDarkMode(), false);
  assert.equal(createCourseEngine(createMemoryStorage({ em_dark_mode: "false" })).getDarkMode(), false);
  assert.equal(createCourseEngine(createMemoryStorage({})).getDarkMode(), false);
});

test("hero drill-count badges match registry counts and CSS prevents badge wrapping, dim dark cards, and orphan hub slots", () => {
  const fs = require("node:fs");
  const path = require("node:path");

  const telecom = COURSES_REGISTRY.find((c) => c.slug === "telecommunication");
  const l1 = telecom.lessons.find((l) => l.navLabel === "L1");
  const l1Html = fs.readFileSync(path.resolve(__dirname, "../courses/telecommunication/lessons", l1.file), "utf8");
  assert.match(l1Html, new RegExp(`>${l1.regular}\\s+Regular drills<`, "i"));
  assert.match(l1Html, new RegExp(`>${l1.starred}\\s+Starred drills<`, "i"));

  const css = fs.readFileSync(path.resolve(__dirname, "../assets/course.css"), "utf8");
  assert.equal(resolveDeclarations(css, ".badge")["white-space"], "nowrap");
  const darkSoon = resolveDeclarations(css, "body.dark-mode .dash-card.is-coming-soon");
  assert.ok(Number(darkSoon.opacity) >= 0.8, `Expected dark-mode coming-soon opacity >= 0.8, got ${darkSoon.opacity}`);
  assert.match(resolveDeclarations(css, ".hub-grid")["grid-template-columns"], /auto-fit/);

  const dashHtml = fs.readFileSync(path.resolve(__dirname, "../index.html"), "utf8");
  assert.match(dashHtml, /sign in.*sync/i);
});
