# Firebase Hosting, Google Sign-In & Firestore Progress Sync

**Status:** ready-for-agent

## Problem Statement

The before-exam courses platform currently runs only as local files with progress stored in each browser's `localStorage`. Students cannot open the site from a shared HTTPS link across devices, and progress made on a laptop does not follow them to a phone or another computer. At the same time, raw lecture/exam PDFs (`Sources/`, ~211 MB) must not be deployed publicly, and local offline `file://` study must continue working with zero external CDN requests.

## Solution

Deploy the static platform (`index.html`, `assets/`, `courses/`) to classic Firebase Hosting (`comm-courses-project.web.app`), publicly open to anyone with the link. Add optional **Google Sign-In** on the Main Dashboard (`index.html`) backed by **Cloud Firestore** (`users/{uid}`) so signed-in students sync solved drills, flashcard states, and dark mode across devices using a non-destructive **Union Merge**. Keep live exam countdown timers local-only, clear synced `localStorage` on Sign Out for shared computers, load Firebase SDKs via same-origin Hosting reserved paths (`/__/firebase/...`) so `file://` study silently no-ops with zero network errors, and record the settled domain language and architectural trade-offs in `GLOSSARY.md` and two ADRs.

## User Stories

1. As a student, I want to visit `comm-courses-project.web.app` without signing in so that I can study any active course immediately.
2. As a student, I want to keep opening the site locally via `file://` with zero console errors and zero external CDN requests so that offline study keeps working identically.
3. As a student, I want a Google Sign-In button on the Main Dashboard only so that course lesson pages stay uncluttered.
4. As a student, I want the Google Sign-In button to be hidden automatically when the site is opened via `file://` so that I never see a broken cloud button offline.
5. As a student, I want signing in with Google to pull my saved cloud Progress Snapshot from Firestore (`users/{uid}`) and merge it with my local progress using a Union Merge so that no solved drill is ever lost.
6. As a student, I want my flashcard states across all courses to merge cleanly between local and cloud (preserving the latest state per card) so that my review history stays intact across devices.
7. As a student, I want my dark mode preference to sync across devices when signed in so that the UI matches my preference everywhere.
8. As a student, I want live exam countdown timers to stay local-only so that an active timer on my laptop does not collide with another device.
9. As a student, I want lesson, hub, and cheat-sheet pages to sync my changes silently in the background when I am already signed in so that I never have to re-authenticate or click Save.
10. As a student, I want the Main Dashboard to show my signed-in identity (name/email) and a Sign Out button so that I can tell whether cloud sync is active.
11. As a student using a shared or public computer, I want clicking Sign Out to clear synced course progress keys from `localStorage` so that the next person cannot see my progress.
12. As a student, I want my Firestore progress document (`users/{uid}`) restricted strictly to my own authenticated account so that no other user can read or overwrite my progress.
13. As a maintainer, I want `firebase.json` to exclude `Sources/**` (~211 MB), `tests/**`, `scripts/**`, `learning-records/**`, `.scratch/**`, `docs/**`, `*.md`, `package.json`, `firebase.json`, `firestore.rules`, `**/.*`, and `**/node_modules/**` so that deployments stay fast (~12 MB) and never publish raw source PDFs or tooling.
14. As a maintainer, I want manual CLI deployment (`firebase deploy --only hosting,firestore:rules`) so that local edits never go live until I choose to deploy them.
15. As a maintainer, I want `GLOSSARY.md` and ADRs documenting the same-origin Firebase SDK choice and the union-merge sync policy so that future sessions understand the settled trade-offs.

## Implementation Decisions

- **Firebase Project & Access Model**: New Firebase project `comm-courses-project` (`comm-courses-project.web.app`), publicly readable Hosting; optional Google Sign-In for sync; manual CLI deploy.
- **Same-Origin SDK Loading (`ADR-0001`)**: Load Firebase compat SDKs from Firebase Hosting reserved same-origin paths (`/__/firebase/.../firebase-app-compat.js`, `firebase-auth-compat.js`, `firebase-firestore-compat.js`, `/__/firebase/init.js`) dynamically only when `window.location.protocol` is `http:` or `https:`. Zero external CDN URLs; `verify-course.js` offline rules remain strictly enforced.
- **Cloud Sync Engine**: Pure ES5 module (`assets/firebase-sync.js`) exporting testable snapshot/merge/clear functions (`isSyncedKey`, `extractProgressSnapshot`, `mergeProgressSnapshots`, `applyProgressSnapshot`, `clearSyncedStorage`) plus a thin browser adapter (`window.CourseCloudSync`) that handles dynamic SDK loading, Google Sign-In/Sign-Out, debounced Firestore `users/{uid}` writes, and initial pull/merge.
- **Union Merge Policy (`ADR-0002`)**:
  - Solved drill keys (`<prefix>_solved_v2::<file>`) union solved flags (`true` wins over `false`/missing) per drill ID.
  - Flashcard keys (`<prefix>_cheatsheet_fc_v1`) merge per card ID using the latest state (object/string state merged cleanly without dropping existing cards).
  - Dark mode (`em_dark_mode`) syncs as a shared boolean/string preference (cloud or latest local wins).
  - Exam timer keys (`<prefix>_exam_timer_v1::*`) are excluded from both snapshots and sign-out clearing.
- **Sign-Out Behavior**: Clicking Sign Out signs out of Firebase Auth, removes all synced `localStorage` keys across registered course prefixes (plus `em_dark_mode`), and refreshes the Main Dashboard UI.
- **Storage Adapter Hook**: `assets/drills.js` browser storage adapter notifies `window.CourseCloudSync.schedulePush()` on writes to synced keys and exposes a re-render callback for the Main Dashboard so live stats update immediately after cloud merge or sign-out.
- **Firestore Security Rules**: Authored via `firestore-rules-author`, restricting `users/{uid}` read/write strictly to `request.auth != null && request.auth.uid == uid` with schema/size validation.
- **UI Placement**: Auth button / user chip + Sign Out button rendered in the Main Dashboard (`index.html`) topbar only, styled with existing theme tokens in `assets/course.css`.

## Testing Decisions

- **Seam 1 (`tests/firebase-sync.test.js`)**: Unit-test external behavior of `assets/firebase-sync.js` using in-memory storage adapters — verifying `isSyncedKey`, `extractProgressSnapshot` (includes solved, flashcards, darkMode; excludes exam timers), `mergeProgressSnapshots` (union of solved drills, flashcard merge, never loses solved items), `applyProgressSnapshot`, `clearSyncedStorage` (removes synced keys, preserves unrelated keys and timers), and `firebase.json` ignore list completeness.
- **Seam 2 (`scripts/verify-course.js` + `npm test`)**: Ensure all 27 HTML pages keep zero external URLs, valid relative script references, and 0 regressions across all existing unit tests.
- Prior art: `tests/course-engine.test.js` in-memory storage adapter tests and `scripts/verify-course.js` static verification.

## Out of Scope

- GitHub Actions auto-deploy / CI pipelines (manual CLI deploy was chosen).
- Syncing live exam countdown timers across devices.
- Putting Sign-In / Sign-Out UI on individual lesson, hub, or cheat-sheet pages.
- Allowing anonymous or unauthenticated writes to Firestore.
- Modifying Fields Theory or Telecommunication lesson content or drill answers.

## Further Notes

- If the Google Sign-In OAuth provider requires one-click enabling in the Firebase Console (or if `comm-courses-project` ID is taken globally), surface the exact step to the user cleanly.
