# Multi-Course Platform & Telecommunication Systems (`ELC3407`)

**Status:** ready-for-agent

## Problem Statement

The before-exam course workspace currently serves only one course (`Electromagnetics / Fields Theory`, Ch. 6–9) directly from the repo root. The student now has 7 course folders under `Sources/` for 3rd-year Electronics & Communications Engineering — `Fields Theory` (already built), `Telecommunication` (complete Part I & Part II lectures, sheets, and exams), and 5 upcoming subjects (`Antenna`, `Control Systems`, `Digital Electronics`, `Opto-Electronics`, `Project Management`). There is no Main Dashboard to browse courses and track progress across them, the topbar brand is a clickable link with no return path to a multi-course dashboard, and the topbar does not scale cleanly to courses with many lessons and timed exams.

## Solution

Transform the workspace into a 100% offline, multi-course before-exam platform:
1. Make the root `index.html` a clean **Main Dashboard** showing clickable cards for active courses (live All Lessons %, Revision %, and Mastered count) and disabled "Coming Soon" cards for the 5 remaining subjects.
2. Move each course into its own `courses/<slug>/` directory with its own Course Hub, lessons, dedicated timed exam lessons, and Master Cheat Sheet — sharing `assets/` and preserving existing Fields Theory `em_*` progress.
3. Standardize the **Course Topbar** across every course page: a left `←` arrow button back to the Main Dashboard beside a plain non-clickable course brand, and compact navigation (`Hub`, `← Prev`, `Next →`, `Lessons ▾`, `Exams ▾`, `Cheat Sheet`, Theme, Print) plus the existing hover-reveal drills drawer and sticky bottom-border progress bar.
4. Author a complete **Telecommunication Systems (`ELC3407`)** course covering Part I and Part II for 85%+ exam coverage, including one dedicated timed exam lesson per distinct Midterm/Final exam and a Master Cheat Sheet with interactive flashcards.

## User Stories

1. As a student, I want a Main Dashboard at the root of the project so that I can see all my courses in one place.
2. As a student, I want the entire active course card to be clickable so that I can open a course Hub with one click anywhere on the card.
3. As a student, I want each active course card to show its All Lessons %, Revision %, and Mastered count so that I can see where I stand before studying.
4. As a student, I want the 5 empty course folders (`Antenna`, `Control Systems`, `Digital Electronics`, `Opto-Electronics`, `Project Management`) shown as "Coming Soon" cards so that I can see the full semester roadmap.
5. As a student, I want the Main Dashboard to have no back arrow and no cluttered top summary box so that it opens straight to my course cards.
6. As a student, I want the topbar brand inside any course to be plain non-clickable text with a `←` arrow button to its left so that I always have an obvious, consistent button back to the Main Dashboard.
7. As a student, I want every course page topbar to use `Hub`, `← Prev`, `Next →`, `Lessons ▾`, `Exams ▾`, `Cheat Sheet`, Theme, and Print so that the topbar stays compact even when a course has many lessons and exams.
8. As a student, I want the `Lessons ▾` and `Exams ▾` dropdowns to highlight mastered pages in green and mark the current page active so that I can jump directly to any lesson or exam.
9. As a student, I want my existing Fields Theory progress (`em_*` localStorage keys) preserved 100% intact after migrating Fields Theory to `courses/fields-theory/`.
10. As a student, I want each new course to use its own storage namespace (e.g., `telecom_*`) so that progress never collides between courses.
11. As a student, I want every course to have its own Hub page with All Lessons %, Revision %, Continue Studying, Lessons grid, Exams grid, and Cheat Sheet card.
12. As a student, I want a complete `ELC3407 Telecommunication Systems` course covering both Part I (RF/interference/radio relay/last mile/SDR/cognitive radio) and Part II (Analog TV, DTV standards, Sampling/Quantization/JPEG, MPEG, Error Control Coding) targeting 85%+ exam coverage.
13. As a student, I want Telecommunication numerical drills to have numeric input checkers and step-by-step multi-line math solutions.
14. As a student, I want Telecommunication conceptual/theory drills to use a simple, clean format (question, optional SVG block diagram, step-by-step model answer, and Done/Solved checkbox) without fake numeric inputs.
15. As a student, I want one dedicated timed exam lesson for each distinct Telecommunication Midterm and Final exam (`Midterm B58`, `Midterm B59`, `Final B58`, `Final B59`, plus any distinct older finals in `Telecom - Old Final Exams 2026.pdf`).
16. As a student, I want a Telecommunication Master Cheat Sheet with organized Part I & II formulas, standards, and interactive flashcards (with starred recurring/easily-forgotten cards and missed-only filter) tracked in Telecom Revision Progress.
17. As a student, I want the entire platform to work 100% offline via `file://` with zero external CDN requests and full dark-mode parity.

## Implementation Decisions

- **Multi-course registry in shared engine**: Export `COURSES_REGISTRY` (alongside backward-compatible `COURSE_TOPOLOGY` pointing to `fields-theory`) from the shared ES5 browser/Node engine. Each course entry declares `slug`, `status` (`"active"` | `"coming_soon"`), `storagePrefix`, `code`, `title`, `subtitle`, `brand`, `cheatSheet`, and `lessons`.
- **Zero-server page detection**: Pages declare `<body data-page="dashboard">` on the Main Dashboard and `<body data-course="<slug>">` on all course pages so relative links and storage prefixes work identically on `file://` and `http://`.
- **Storage isolation**: `createCourseEngine(storageAdapter, courseTopology)` namespaces solved keys (`<prefix>_solved_v2::<file>`) and flashcard keys (`<prefix>_cheatsheet_fc_v1`). Fields Theory uses `storagePrefix: "em"`, preserving every existing key untouched. Dark mode (`em_dark_mode`) remains shared globally across all courses.
- **Dashboard model**: `buildDashboardModel(storageAdapter, coursesRegistry)` computes live `allLessonsPct`, `revisionPct`, `masteredCount`, and `totalMasterable` for every active course and returns `{ active, comingSoon }`.
- **Folder layout**:
  - Root `index.html`: Main Dashboard
  - `assets/`: shared `drills.js`, `course.css`, `favicon.svg`
  - `courses/<slug>/index.html`: Course Hub
  - `courses/<slug>/lessons/*.html`: Lessons, refresher (if any), and dedicated timed exam lessons
  - `courses/<slug>/reference/master-cheat-sheet.html`: Master Cheat Sheet & flashcards
- **Unified Topbar**:
  - Dashboard: plain platform brand + Theme toggle (no `←` arrow, no course links).
  - Course pages: `[←]` link to Main Dashboard + plain non-clickable brand span on the left; `Hub`, `← Prev`, `Next →`, `Lessons ▾`, `Exams ▾`, `Cheat Sheet`, `[Theme]`, `[Print]` on the right. Existing `.topbar-drills` hover-reveal drawer and `.topbar-progress` bottom bar remain intact.
- **Simple Telecom drills**: Use the existing card + Done/Solved checkbox + step-by-step reveal format (with `.num-check` only on numerical problems and clean SVG diagrams where helpful). Advanced gamification (cloze blanks, rubric checklists, diagram quiz mode, streaks) is deferred to a later live iteration.

## Testing Decisions

- Only test external behavior, not implementation details.
- **Seam 1 (`tests/course-engine.test.js` via `node --test`)**: Exercise `createCourseEngine(storageAdapter, topology)` and `buildDashboardModel(storageAdapter, registry)` with in-memory storage to verify `storagePrefix` isolation, `em_*` backward compatibility, dashboard active/coming-soon output, mastery criteria, and unified topbar model (`←` Dashboard link, non-clickable brand, `Lessons ▾` & `Exams ▾` entries, prev/next navigation).
- **Seam 2 (`scripts/verify-course.js` via `npm test`)**: Generalize static verification to check the root Main Dashboard and every active course in `COURSES_REGISTRY` (offline-only, valid relative links, topology ↔ HTML counts, `#playbook` in normal lessons, badge sequence, valid `.math-svg`, zero banned CSS tokens).
- Prior art: existing 18 unit tests and `verify-course.js` checks in this repository.

## Out of Scope

- Authoring lesson content for the 5 Coming Soon courses (`Antenna`, `Control Systems`, `Digital Electronics`, `Opto-Electronics`, `Project Management`).
- Gamification mechanics (keyword cloze word banks, rubric checklists, SVG label-hiding quiz mode, recall streaks) — will be iterated live later.
- Any backend server, cloud sync, or external CDN dependency.

## Further Notes

- Run `npm test` after every ticket merge and at closeout.
- The `.git/hooks/pre-commit` hook runs `npm test` automatically on every commit.
