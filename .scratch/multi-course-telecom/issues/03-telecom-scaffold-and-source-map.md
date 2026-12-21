# 03: Telecommunication course scaffold and verified source/exam map

**What to build:** Inspect and summarize all Telecommunication (`ELC3407`) sources — Part I scanned lectures (`lec.1`–`lec.9`), Part II lectures (`Lec1_Television System`, `Television System_2`, `Lecture 3`–`6`), Sheets 1–3, and all exam PDFs (deduplicating `Telecom - Old Final Exams 2026.pdf` against B58/B59) — into scratch notes for downstream tickets. Activate `telecommunication` (`storagePrefix: "telecom"`) in `COURSES_REGISTRY` with its Course Hub shell and minimal Cheat Sheet shell.

**Blocked by:** 02: Migrate Fields Theory to courses/fields-theory and launch Main Dashboard

**Status:** ready-for-agent

- [ ] Comprehensive source notes saved to scratch covering Part I, Part II, Sheets 1–3, and every distinct Midterm/Final exam
- [ ] `courses/telecommunication/index.html` (Hub) and `courses/telecommunication/reference/master-cheat-sheet.html` shell created with `data-course="telecommunication"`
- [ ] `telecommunication` marked `status: "active"` in `COURSES_REGISTRY` with `storagePrefix: "telecom"` so it appears as a clickable card on the Main Dashboard
- [ ] `npm test` passes with 0 errors
