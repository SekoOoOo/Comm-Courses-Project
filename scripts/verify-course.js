#!/usr/bin/env node
"use strict";

const fs = require("fs");
const path = require("path");
const { COURSE_TOPOLOGY } = require("../assets/drills.js");

const ROOT = path.resolve(__dirname, "..");
const errors = [];

function read(rel) {
  return fs.readFileSync(path.join(ROOT, rel), "utf8");
}

function listHtml(dir) {
  return fs
    .readdirSync(path.join(ROOT, dir))
    .filter((f) => f.endsWith(".html"))
    .sort()
    .map((f) => path.join(dir, f));
}

const lessonFiles = listHtml("lessons");
const refFiles = listHtml("reference");
const allHtml = [...lessonFiles, ...refFiles];
const allFiles = [...allHtml, "assets/course.css", "assets/drills.js"];

// 1. Every lesson HTML matches COURSE_TOPOLOGY.lessons (regular + starred)
for (const meta of COURSE_TOPOLOGY.lessons) {
  const rel = path.join("lessons", meta.file);
  if (!fs.existsSync(path.join(ROOT, rel))) {
    errors.push(`Missing lesson file: ${rel}`);
    continue;
  }
  const html = read(rel);
  const cards = html.match(/<article class="card[^"]*"[^>]*>/g) || [];
  const starred = cards.filter((c) => c.includes('data-star="true"')).length;
  const regular = cards.length - starred;
  if (regular !== meta.regular || starred !== meta.starred) {
    errors.push(
      `${rel}: topology (${meta.regular} reg, ${meta.starred} star) != HTML (${regular} reg, ${starred} star)`
    );
  }
  const num = parseInt(meta.file.slice(0, 4), 10);
  if (num >= 1 && num <= 7 && starred < 1) {
    errors.push(`${rel}: normal lesson (1-7) must have at least 1 starred card`);
  }
  if (num >= 8 && num <= 10 && (starred > 0 || html.includes("badge star"))) {
    errors.push(`${rel}: refresher/exam page must have 0 starred cards`);
  }
  if (html.includes("fc-card") || html.includes("data-flashcards")) {
    errors.push(`${rel}: flashcards should live only on master-cheat-sheet.html`);
  }
  if (html.includes('id="written-drills"') || html.includes("Written-Exam Derivation")) {
    errors.push(`${rel}: written-drills section must be removed`);
  }
  if (meta.isExam) {
    let markSum = 0;
    const validLabels = new Set(COURSE_TOPOLOGY.lessons.map((l) => l.navLabel));
    cards.forEach((c, idx) => {
      if (!/id="[^"]+"/.test(c)) errors.push(`${rel} card #${idx}: missing id`);
      if (!/data-q="[^"]+"/.test(c)) errors.push(`${rel} card #${idx}: missing data-q`);
      const mAttr = c.match(/data-marks="([^"]*)"/);
      if (!mAttr || Number.isNaN(parseFloat(mAttr[1]))) {
        errors.push(`${rel} card #${idx}: missing or non-numeric data-marks`);
      } else {
        markSum += parseFloat(mAttr[1]);
      }
      const rAttr = c.match(/data-refs="([^"]*)"/);
      if (!rAttr || !rAttr[1].trim()) {
        errors.push(`${rel} card #${idx}: missing data-refs`);
      } else {
        for (const k of rAttr[1].split(",").map((s) => s.trim()).filter(Boolean)) {
          if (!validLabels.has(k)) {
            errors.push(`${rel} card #${idx}: unknown data-refs key ${JSON.stringify(k)}`);
          }
        }
      }
    });
    if (markSum !== meta.totalMarks) {
      errors.push(`${rel}: sum(data-marks)=${markSum} != topology totalMarks=${meta.totalMarks}`);
    }
  }
}

// 2. Cheat sheet flashcards match COURSE_TOPOLOGY with unique data-fc-id
const csRel = path.join("reference", COURSE_TOPOLOGY.cheatSheet.file);
const csHtml = read(csRel);
const fcIds = [...csHtml.matchAll(/data-fc-id="([^"]+)"/g)].map((m) => m[1]);
if (fcIds.length !== COURSE_TOPOLOGY.cheatSheet.flashcards) {
  errors.push(
    `${csRel}: topology flashcards (${COURSE_TOPOLOGY.cheatSheet.flashcards}) != HTML (${fcIds.length})`
  );
}
if (new Set(fcIds).size !== fcIds.length) {
  errors.push(`${csRel}: duplicate data-fc-id detected`);
}
const starredFcIds = [...csHtml.matchAll(/<div class="fc-card[^"]*"[^>]*data-fc-id="([^"]+)"[^>]*data-star="true"|<div class="fc-card[^"]*"[^>]*data-star="true"[^>]*data-fc-id="([^"]+)"/g)].map((m) => m[1] || m[2]);
const expectedStarFc = COURSE_TOPOLOGY.cheatSheet.starredFlashcardIds || [];
const gotSet = new Set(starredFcIds);
const expSet = new Set(expectedStarFc);
if (gotSet.size !== expSet.size || [...expSet].some((id) => !gotSet.has(id))) {
  errors.push(`${csRel}: starred flashcards (${starredFcIds.length}) != topology starredFlashcardIds (${expectedStarFc.length})`);
}
if (!csHtml.includes('class="cheat-toc no-print"')) {
  errors.push(`${csRel}: missing .cheat-toc quick-jump navigation`);
}
const expectedChapters = ["ch25", "ch6", "ch7", "ch8", "ch9"];
for (const ch of expectedChapters) {
  if (!csHtml.includes(`data-chapter="${ch}"`)) {
    errors.push(`${csRel}: missing .fc-group[data-chapter="${ch}"]`);
  }
}
const firstSec = csHtml.match(/<section\b[^>]*>/);
if (!firstSec || !firstSec[0].includes('id="flashcards"')) {
  errors.push(`${csRel}: #flashcards must be the first section`);
}
if (/Zero External Dependencies|Batch 62 Notation/.test(csHtml)) {
  errors.push(`${csRel}: old hero badges still present`);
}

// 3. Every HTML file uses the single topbar mount point, zero non-SVG inline styles,
//    zero inline <script> blocks, and no hardcoded navigation links in <footer>
for (const rel of allHtml) {
  const html = read(rel);
  if (!html.includes('<nav class="topbar no-print" data-topbar></nav>')) {
    errors.push(`${rel}: missing canonical <nav class="topbar no-print" data-topbar></nav>`);
  }
  const noSvg = html.replace(/<svg\b[\s\S]*?<\/svg>/g, "");
  if (/\sstyle="/.test(noSvg)) {
    errors.push(`${rel}: contains non-SVG inline style= attribute`);
  }
  const inlineScripts = [...html.matchAll(/<script\b([^>]*)>/g)].filter((m) => !/\bsrc=/.test(m[1]));
  if (inlineScripts.length > 0) {
    errors.push(`${rel}: contains ${inlineScripts.length} inline <script> block(s)`);
  }
  const footer = html.match(/<footer class="lesson-footer">([\s\S]*?)<\/footer>/);
  if (footer && /<a\b/.test(footer[1])) {
    errors.push(`${rel}: <footer class="lesson-footer"> must not contain hardcoded navigation links`);
  }
  if (html.includes('\\"')) {
    errors.push(`${rel}: contains escaped HTML quote \\"`);
  }
}

// 4. Every [data-num-check] has a valid numeric data-answer and neutral placeholder
for (const rel of lessonFiles) {
  const html = read(rel);
  const blocks = [...html.matchAll(/<div class="num-check"([^>]*)>([\s\S]*?)<\/div>/g)];
  blocks.forEach((m, idx) => {
    const ans = m[1].match(/data-answer="([^"]*)"/);
    if (!ans || Number.isNaN(parseFloat(ans[1]))) {
      errors.push(`${rel} num-check #${idx}: missing or non-numeric data-answer`);
    }
    const ph = m[2].match(/placeholder="([^"]*)"/);
    if (!ph || ph[1] !== "Enter value") {
      errors.push(`${rel} num-check #${idx}: placeholder must be "Enter value" (got ${JSON.stringify(ph ? ph[1] : null)})`);
    }
  });
}

// 5. Zero banned / dead tokens
const banned = [
  "memory-mode",
  "formula-hide",
  "btn-memory",
  "initMemoryMode",
  "initQuizzes",
  "quiz-q",
  "check-btn",
  'class="feedback"',
  'data-tol="0.02"',
  "body.dark-mode body.dark-mode",
  "var(--muted)",
  ".fc-toolbar",
  ".pill-soon",
  ".prog-fill-cheat",
  ".prog-fill-overall",
  ".prog-fill-final",
  "getProgressBarsForPage",
  "Final Progress",
  "Overall Progress",
  "buildExamNavModel"
];
for (const rel of allFiles) {
  const txt = read(rel);
  for (const tok of banned) {
    if (txt.includes(tok)) {
      errors.push(`${rel}: found banned/dead token ${JSON.stringify(tok)}`);
    }
  }
}

// 6. Hero invariants: no Written-Exam Format / Zero MCQs in kicker
for (const rel of allHtml) {
  const html = read(rel);
  const hero = html.match(/<header class="hero">([\s\S]*?)<\/header>/);
  if (!hero) continue;
  const kicker = hero[1].match(/<p class="kicker">([\s\S]*?)<\/p>/);
  if (kicker && /Written-Exam Format|Zero MCQs/i.test(kicker[1])) {
    errors.push(`${rel}: kicker contains forbidden text (${kicker[1].trim()})`);
  }
  if (/<p class="subtitle">/.test(hero[1])) {
    errors.push(`${rel}: hero block must not contain <p class="subtitle">`);
  }
  const metaRow = hero[1].match(/<div class="meta-row">([\s\S]*?)<\/div>/);
  if (metaRow) {
    const badges = [...metaRow[1].matchAll(/<span class="badge[^"]*"[^>]*>([\s\S]*?)<\/span>/g)].map((m) =>
      m[1].replace(/<[^>]+>/g, "").trim()
    );
    for (const b of badges) {
      if (/Est\.?\s*Time|min Review|Zero MCQs/i.test(b)) {
        errors.push(`${rel}: hero badge contains forbidden text (${b})`);
      }
      if (rel.startsWith("lessons/") && !/^\d+\s+(Sheet|Exam|Lecture example)\s+problems?$/i.test(b)) {
        errors.push(`${rel}: hero badge not in straightforward count format (${b})`);
      }
    }
  }
}

// 7. Every problem card has detailed, explained solution steps (TDD depth gate)
for (const rel of lessonFiles) {
  const html = read(rel);
  const cardBlocks = html.match(/<article class="card[^"]*"[^>]*>[\s\S]*?<\/article>/g) || [];
  cardBlocks.forEach((card, idx) => {
    if (!/<div class="steps-container"[^>]*\bdata-steps\b/.test(card)) {
      errors.push(`${rel} card #${idx + 1}: missing <div class="steps-container" data-steps>`);
      return;
    }
    const stepsContainer = card.match(/<div class="steps-container"[^>]*\bdata-steps\b[^>]*>([\s\S]*?)<\/div>\s*<\/article>/);
    const stepsSrc = stepsContainer ? stepsContainer[1] : card;
    const steps = stepsSrc.split(/<div class="step-item">/).slice(1);
    if (steps.length < 3) {
      errors.push(`${rel} card #${idx + 1}: has ${steps.length} step-item(s), needs at least 3`);
    }
    let totalChars = 0;
    steps.forEach((s, si) => {
      if (!s.includes('class="step-label"')) {
        errors.push(`${rel} card #${idx + 1} step #${si + 1}: missing <span class="step-label">`);
      }
      if (!s.includes('class="step-line')) {
        errors.push(`${rel} card #${idx + 1} step #${si + 1}: missing multi-line <div class="step-line"> wrapper`);
      }
      const mathSvgs = s.match(/<svg\b[^>]*class="math-svg"[^>]*>[\s\S]*?<\/svg>/g) || [];
      mathSvgs.forEach((svgBlock, mi) => {
        const tag = svgBlock.match(/<svg\b[^>]*>/)[0];
        if (!/\brole="img"/.test(tag) || !/\baria-label="[^"]+"/.test(tag)) {
          errors.push(`${rel} card #${idx + 1} step #${si + 1} math-svg #${mi + 1}: missing role="img" or aria-label`);
        }
        if (/&lt;|&gt;|sub>|sup>|strong>|&amp;[a-zA-Z0-9#]+;/.test(svgBlock)) {
          errors.push(`${rel} card #${idx + 1} step #${si + 1} math-svg #${mi + 1}: broken HTML tag or undecoded entity inside SVG`);
        }
      });
      const withAria = s.replace(/<svg\b[^>]*aria-label="([^"]*)"[^>]*>[\s\S]*?<\/svg>/g, " $1 ");
      const plain = withAria.replace(/<[^>]+>/g, " ").replace(/&[a-zA-Z0-9#]+;/g, "X").replace(/\s+/g, " ").trim();
      totalChars += plain.length;
      if (plain.length < 90) {
        errors.push(`${rel} card #${idx + 1} step #${si + 1}: too brief (${plain.length} chars, min 90)`);
      }
    });
    if (totalChars < 420) {
      errors.push(`${rel} card #${idx + 1}: total step explanation too brief (${totalChars} chars, min 420)`);
    }
  });
}

// 8. Topbar utility buttons: icon-only circles inside .topbar-actions
const drillsJs = read("assets/drills.js");
const courseCss = read("assets/course.css");
if (!drillsJs.includes('topbar-actions') || !drillsJs.includes('topbar-icon-btn')) {
  errors.push("assets/drills.js: missing .topbar-actions / .topbar-icon-btn icon buttons");
}
if (/btn\.textContent\s*=\s*on\s*\?\s*"Light"/.test(drillsJs) || /printBtn\.textContent\s*=\s*"Print"/.test(drillsJs)) {
  errors.push("assets/drills.js: dark/light and print topbar buttons must be icon-only without text");
}
if (!/\.topbar-actions\s*\{[^}]*margin-left:/s.test(courseCss)) {
  errors.push("assets/course.css: .topbar-actions must have margin-left spacing from nav links");
}
if (!/\.topbar-nav\s+\.topbar-icon-btn\s*\{[^}]*border-radius:\s*50%/s.test(courseCss)) {
  errors.push("assets/course.css: .topbar-nav .topbar-icon-btn must be circular (border-radius: 50%)");
}
if (/\.fc-controls\s*\{[^}]*justify-content:\s*space-between/s.test(courseCss)) {
  errors.push("assets/course.css: .fc-controls must not use justify-content: space-between");
}
if (!/\.fc-controls\s+\.fc-status\s*\{[^}]*margin-right:\s*auto/s.test(courseCss)) {
  errors.push("assets/course.css: .fc-controls .fc-status must push action buttons together with margin-right: auto");
}
if (!drillsJs.includes("topbar-progress") || !drillsJs.includes("IntersectionObserver")) {
  errors.push("assets/drills.js: missing topbar bottom-border progress bar (.topbar-progress) with IntersectionObserver");
}
if (!/\.topbar-progress\s*\{[^}]*bottom:\s*0/s.test(courseCss) || !/\.topbar-progress\.is-visible\s*\{[^}]*opacity:\s*1/s.test(courseCss)) {
  errors.push("assets/course.css: missing .topbar-progress (bottom: 0) and .topbar-progress.is-visible (opacity: 1) rules");
}

// 9. Canonical drill badge sequence: [Drill N] -> [Starred (if starred)] -> [single combined Sources badge]
for (const rel of lessonFiles) {
  const num = parseInt(path.basename(rel).slice(0, 4), 10);
  if (num > 8) continue; // Exam pages 0009/0010 use Question #N [X marks]
  const html = read(rel);
  const cardBlocks = html.match(/<article class="card[^"]*"[^>]*>[\s\S]*?<\/article>/g) || [];
  cardBlocks.forEach((card, idx) => {
    const isStarred = /data-star="true"/.test(card);
    const meta = card.match(/<div class="meta-row">([\s\S]*?)<\/div>/);
    if (!meta) {
      errors.push(`${rel} card #${idx + 1}: missing <div class="meta-row">`);
      return;
    }
    const badges = [...meta[1].matchAll(/<span class="([^"]*badge[^"]*)">([\s\S]*?)<\/span>/g)].map((m) => ({
      cls: m[1].trim(),
      text: m[2].replace(/<[^>]+>/g, "").replace(/&middot;/g, "·").replace(/&times;/g, "×").replace(/&#9733;/g, "★").replace(/\s+/g, " ").trim(),
    }));
    const expectedCount = isStarred ? 3 : 2;
    if (badges.length !== expectedCount) {
      errors.push(`${rel} card #${idx + 1}: expected ${expectedCount} badges (${isStarred ? "drill, star, sources" : "drill, sources"}), found ${badges.length}`);
      return;
    }
    const labelRe = num <= 7 ? /^Drill \d+$/ : /^Pattern \d+$/;
    if (!labelRe.test(badges[0].text)) {
      errors.push(`${rel} card #${idx + 1}: badge #1 must be "${num <= 7 ? "Drill N" : "Pattern N"}" without priority text, got "${badges[0].text}"`);
    }
    if (isStarred) {
      if (!/\bstar\b/.test(badges[1].cls)) {
        errors.push(`${rel} card #${idx + 1}: starred card badge #2 must have class "badge star", got "${badges[1].cls}"`);
      }
      if (/\b(star|loc)\b/.test(badges[2].cls)) {
        errors.push(`${rel} card #${idx + 1}: badge #3 must be a single plain sources badge, got "${badges[2].cls}"`);
      }
    } else {
      if (/\b(star|loc)\b/.test(badges[1].cls)) {
        errors.push(`${rel} card #${idx + 1}: badge #2 must be a single plain sources badge, got "${badges[1].cls}"`);
      }
    }
  });
}

// 10. Detailed Problem-Solving Playbook card inside the first Core Formulas/Concepts section (lessons 0001-0008)
for (const rel of lessonFiles) {
  const num = parseInt(path.basename(rel).slice(0, 4), 10);
  if (num > 8) continue;
  const html = read(rel);
  if (/<section id="playbook"/.test(html)) {
    errors.push(`${rel}: #playbook must be a card inside the Core Formulas section, not a standalone <section>`);
    continue;
  }
  const firstSecMatch = html.match(/<section id="[^"]+">([\s\S]*?)<\/section>/);
  if (!firstSecMatch) {
    errors.push(`${rel}: missing first Core Formulas/Concepts section`);
    continue;
  }
  const firstSec = firstSecMatch[1];
  const pbMatch = firstSec.match(/<div id="playbook" class="playbook-block">([\s\S]*?)<\/ol>\s*<\/div>/);
  if (!pbMatch) {
    errors.push(`${rel}: missing <div id="playbook" class="playbook-block"> card inside first Core Formulas section`);
    continue;
  }
  const items = [...pbMatch[1].matchAll(/<li\b[^>]*>([\s\S]*?)<\/li>/g)].map((m) =>
    m[1].replace(/<[^>]+>/g, " ").replace(/&[a-zA-Z0-9#]+;/g, "X").replace(/\s+/g, " ").trim()
  );
  if (items.length < 4 || items.length > 6) {
    errors.push(`${rel}: #playbook card should have 4-6 detailed steps (found ${items.length})`);
  }
  items.forEach((txt, i) => {
    if (txt.length < 110) {
      errors.push(`${rel}: #playbook step #${i + 1} too brief (${txt.length} chars, min 110)`);
    }
  });
}

// 11. Drill/question jump links mounted as a hover-reveal sub-bar inside sticky .topbar
if (!drillsJs.includes("topbar-drills")) {
  errors.push("assets/drills.js: mountPageToc must mount .topbar-drills inside nav.topbar");
}
if (!/\.topbar-drills\s*\{[^}]*max-height:\s*0/s.test(courseCss)) {
  errors.push("assets/course.css: .topbar-drills must be collapsed by default (max-height: 0)");
}
if (!/\.topbar:hover\s+\.topbar-drills/.test(courseCss) || !/\.topbar:focus-within\s+\.topbar-drills/.test(courseCss)) {
  errors.push("assets/course.css: .topbar-drills must expand on .topbar:hover and .topbar:focus-within");
}

// 12. Course Hub page (index.html)
const hubPath = path.join(ROOT, "index.html");
if (!fs.existsSync(hubPath)) {
  errors.push("index.html: missing Course Hub page at repository root");
} else {
  const hubHtml = fs.readFileSync(hubPath, "utf8");
  for (const needle of [
    '<nav class="topbar" data-topbar></nav>',
    '<div id="course-hub" data-hub></div>',
    'assets/favicon.svg',
    'assets/course.css',
    'assets/drills.js',
  ]) {
    if (!hubHtml.includes(needle)) {
      errors.push(`index.html: missing required marker ${needle}`);
    }
  }
  if (/<(script|link)\b[^>]*https?:\/\//i.test(hubHtml)) {
    errors.push("index.html: must not reference external http/https scripts or stylesheets");
  }
}

console.log(
  `Verified ${lessonFiles.length} lessons, ${fcIds.length} flashcards, ${allFiles.length} total files. Errors: ${errors.length}`
);
if (errors.length) {
  for (const e of errors) console.error("  ERROR:", e);
  process.exit(1);
}
