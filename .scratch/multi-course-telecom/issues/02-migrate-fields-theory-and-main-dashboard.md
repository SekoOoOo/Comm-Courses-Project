# 02: Migrate Fields Theory to courses/fields-theory and launch Main Dashboard

**What to build:** Move the existing Fields Theory course (Hub, lessons, exams, Cheat Sheet) into `courses/fields-theory/` with updated relative asset paths and `data-course="fields-theory"`, replace root `index.html` with the clickable-card Main Dashboard (`data-page="dashboard"`, no top summary box, no back arrow, 5 Coming Soon cards), and generalize `scripts/verify-course.js` to validate both the Main Dashboard and every active course in `COURSES_REGISTRY`.

**Blocked by:** 01: Multi-course engine, registry, and unified topbar model

**Status:** ready-for-agent

- [ ] Root `index.html` renders the Main Dashboard with clickable active course cards and 5 Coming Soon cards (no back arrow, no top combined summary box)
- [ ] Fields Theory Hub, 10 lesson/exam files, and Master Cheat Sheet live under `courses/fields-theory/` with valid `../../assets/` and `../../../assets/` links and `<body data-course="fields-theory">`
- [ ] Existing `em_*` localStorage keys remain intact
- [ ] `scripts/verify-course.js` validates root `index.html` and every `status === "active"` course in `COURSES_REGISTRY`
- [ ] `npm test` passes with 0 errors
