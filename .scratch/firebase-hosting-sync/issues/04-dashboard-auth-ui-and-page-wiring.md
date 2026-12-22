# 04: Dashboard Auth UI and Page Wiring

**What to build:** Wire `assets/drills.js` storage adapter writes into `window.CourseCloudSync.schedulePush()` and add a Dashboard re-render hook after cloud merge or sign-out. Render the Google Sign-In button / signed-in user pill + Sign Out button on the Main Dashboard (`index.html`) topbar only (hidden automatically on `file://`), styled with theme tokens in `assets/course.css`. Include `assets/firebase-sync.js` on `index.html` and all course HTML pages so background sync works everywhere, and add `assets/firebase-sync.js` to the `package.json` syntax check.

**Blocked by:** 03 (Cloud Sync Engine and Unit Tests)

**Status:** ready-for-agent

- [ ] `index.html` topbar shows Google Sign-In when signed out on `http:`/`https:`, signed-in user display + Sign Out when authenticated, and nothing on `file://`.
- [ ] Lesson, hub, and cheat-sheet pages have no auth button in their topbar, yet load `assets/firebase-sync.js` for silent background sync.
- [ ] `assets/drills.js` notifies `window.CourseCloudSync` on writes and refreshes Dashboard cards after merge or sign-out.
- [ ] `npm test && git diff --check` passes with 0 errors.
