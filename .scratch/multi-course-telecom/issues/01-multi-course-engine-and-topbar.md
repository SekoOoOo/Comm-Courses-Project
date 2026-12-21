# 01: Multi-course engine, registry, and unified topbar model

**What to build:** Extend the shared course engine so it supports multiple courses with isolated localStorage prefixes (preserving `em_*` for Fields Theory), computes live dashboard cards (`buildDashboardModel`), and renders the unified topbar (`←` back-to-dashboard arrow + non-clickable brand + `Hub`, `← Prev`, `Next →`, `Lessons ▾`, `Exams ▾`, `Cheat Sheet`, Theme, Print).

**Blocked by:** None (can start immediately)

**Status:** ready-for-agent

- [ ] `COURSES_REGISTRY` exports Fields Theory (active, `storagePrefix: "em"`), Telecommunication (placeholder until Ticket 03 activates it), and the 5 Coming Soon subjects (`Antenna`, `Control Systems`, `Digital Electronics`, `Opto-Electronics`, `Project Management`)
- [ ] Backward-compatible `COURSE_TOPOLOGY` export still points to `fields-theory`
- [ ] `createCourseEngine(storageAdapter, courseTopology)` namespaces solved and flashcard keys by `storagePrefix` while preserving `em_solved_v2::*`, `em_cheatsheet_fc_v1`, and global `em_dark_mode`
- [ ] `buildDashboardModel(storageAdapter, coursesRegistry)` returns `{ active, comingSoon }` with live `allLessonsPct`, `revisionPct`, `masteredCount`, and `totalMasterable`
- [ ] `buildTopbarModel` / `renderTopbar` render dashboard mode (plain brand + Theme only) and course mode (`←` Dashboard arrow + plain non-clickable brand + `Hub`, `← Prev`, `Next →`, `Lessons ▾`, `Exams ▾`, `Cheat Sheet`, Theme, Print)
- [ ] Unit tests in `tests/course-engine.test.js` cover `storagePrefix` isolation, `buildDashboardModel`, and unified topbar model
- [ ] `npm test` passes
