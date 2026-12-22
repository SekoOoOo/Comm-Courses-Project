"use strict";

const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const {
  SCHEMA_VERSION,
  DARK_STORAGE_KEY,
  isSyncedKey,
  extractProgressSnapshot,
  mergeProgressSnapshots,
  applyProgressSnapshot,
  clearSyncedStorage
} = require("../assets/firebase-sync.js");

function createMemoryStorage(seed = {}) {
  const map = new Map(Object.entries(seed));
  return {
    getItem(k) { return map.has(k) ? map.get(k) : null; },
    setItem(k, v) { map.set(k, String(v)); },
    removeItem(k) { map.delete(k); },
    keys() { return Array.from(map.keys()); },
    dump() { return Object.fromEntries(map.entries()); }
  };
}

test("isSyncedKey includes solved, flashcards, and dark mode, excluding timers and unrelated keys", () => {
  assert.equal(isSyncedKey("em_solved_v2::0001-capacitance.html"), true);
  assert.equal(isSyncedKey("telecom_solved_v2::0004-teletraffic.html"), true);
  assert.equal(isSyncedKey("em_cheatsheet_fc_v1"), true);
  assert.equal(isSyncedKey("telecom_cheatsheet_fc_v1"), true);
  assert.equal(isSyncedKey(DARK_STORAGE_KEY), true);
  assert.equal(isSyncedKey("em_exam_timer_v1::0009-exam-final-61.html"), false);
  assert.equal(isSyncedKey("telecom_exam_timer_v1::0010-exam-mid-b58.html"), false);
  assert.equal(isSyncedKey("unrelated_key"), false);
});

test("extractProgressSnapshot captures synced keys and excludes exam timers", () => {
  const store = createMemoryStorage({
    "em_solved_v2::0001.html": JSON.stringify({ d1: true, d2: false }),
    "telecom_cheatsheet_fc_v1": JSON.stringify({ fc1: "got" }),
    "em_dark_mode": "true",
    "em_exam_timer_v1::0009.html": JSON.stringify({ elapsed: 120 }),
    "other": "ignore"
  });
  const snap = extractProgressSnapshot(store);
  assert.equal(snap.schemaVersion, SCHEMA_VERSION);
  assert.deepEqual(snap.solved, { "em_solved_v2::0001.html": { d1: true, d2: false } });
  assert.deepEqual(snap.flashcards, { "telecom_cheatsheet_fc_v1": { fc1: "got" } });
  assert.equal(snap.darkMode, true);
});

test("mergeProgressSnapshots performs non-destructive union merge on solved drills and merges flashcards", () => {
  const localSnap = {
    updatedAt: 1000,
    darkMode: false,
    solved: {
      "em_solved_v2::0001.html": { d1: true, d2: false },
      "telecom_solved_v2::0002.html": { d1: true }
    },
    flashcards: {
      "em_cheatsheet_fc_v1": { fc1: "got", fc2: "missed" }
    }
  };
  const cloudSnap = {
    updatedAt: 2000,
    darkMode: true,
    solved: {
      "em_solved_v2::0001.html": { d1: false, d2: true, d3: true }
    },
    flashcards: {
      "em_cheatsheet_fc_v1": { fc2: "got", fc3: "missed" }
    }
  };
  const merged = mergeProgressSnapshots(localSnap, cloudSnap);
  assert.deepEqual(merged.solved["em_solved_v2::0001.html"], { d1: true, d2: true, d3: true });
  assert.deepEqual(merged.solved["telecom_solved_v2::0002.html"], { d1: true });
  assert.deepEqual(merged.flashcards["em_cheatsheet_fc_v1"], { fc1: "got", fc2: "got", fc3: "missed" });
  assert.equal(merged.darkMode, true);
});

test("applyProgressSnapshot and clearSyncedStorage preserve timers and unrelated keys", () => {
  const store = createMemoryStorage({
    "em_exam_timer_v1::0009.html": JSON.stringify({ elapsed: 99 }),
    "custom_pref": "keep"
  });
  applyProgressSnapshot(store, {
    solved: { "em_solved_v2::0001.html": { d1: true } },
    flashcards: { "em_cheatsheet_fc_v1": { fc1: "got" } },
    darkMode: true
  });
  assert.equal(store.getItem("em_dark_mode"), "1");
  assert.deepEqual(JSON.parse(store.getItem("em_solved_v2::0001.html")), { d1: true });

  clearSyncedStorage(store);
  assert.equal(store.getItem("em_dark_mode"), null);
  assert.equal(store.getItem("em_solved_v2::0001.html"), null);
  assert.equal(store.getItem("em_cheatsheet_fc_v1"), null);
  assert.equal(store.getItem("em_exam_timer_v1::0009.html"), JSON.stringify({ elapsed: 99 }));
  assert.equal(store.getItem("custom_pref"), "keep");
});

test("dark mode round-trips cleanly between createCourseEngine and firebase-sync", () => {
  const { createCourseEngine } = require("../assets/drills.js");
  const store = createMemoryStorage();
  const engine = createCourseEngine(store);

  engine.setDarkMode(true);
  assert.equal(engine.getDarkMode(), true);

  const snap = extractProgressSnapshot(store);
  assert.equal(snap.darkMode, true);

  applyProgressSnapshot(store, snap);
  assert.equal(store.getItem("em_dark_mode"), "1");
  assert.equal(engine.getDarkMode(), true);
});

test("firebase.json excludes Sources and repo tooling from Hosting", () => {
  const cfg = JSON.parse(fs.readFileSync(path.resolve(__dirname, "../firebase.json"), "utf8"));
  assert.equal(cfg.hosting.public, ".");
  const ignores = cfg.hosting.ignore || [];
  for (const required of ["Sources/**", "tests/**", "scripts/**", "docs/**", ".scratch/**", "*.md", "firebase.json", "firestore.rules"]) {
    assert.ok(ignores.includes(required), `Missing ignore pattern: ${required}`);
  }
  assert.equal(cfg.firestore.rules, "firestore.rules");
});
