# 03: Cloud Sync Engine and Unit Tests

**What to build:** Implement `assets/firebase-sync.js` in ES5 with a pure, Node-testable core (`isSyncedKey`, `extractProgressSnapshot`, `mergeProgressSnapshots`, `applyProgressSnapshot`, `clearSyncedStorage`) and a thin browser adapter (`window.CourseCloudSync`) that dynamically loads Firebase compat SDKs from `/__/firebase/...` only on `http:`/`https:`, supports Google Sign-In/Sign-Out, debounces Firestore `users/{uid}` writes, performs Union Merge on sign-in, and clears synced `localStorage` on sign-out. Back it with unit tests in `tests/firebase-sync.test.js`.

**Blocked by:** None (can start immediately)

**Status:** ready-for-agent

- [ ] `isSyncedKey` matches `<prefix>_solved_v2::<file>`, `<prefix>_cheatsheet_fc_v1`, and `em_dark_mode`, while excluding `*_exam_timer_v1::*`.
- [ ] `mergeProgressSnapshots` performs a non-destructive Union Merge on solved drills (never loses solved items), merges flashcard states per card, and carries dark mode.
- [ ] `clearSyncedStorage` deletes synced keys across storage while leaving unrelated keys and exam timers untouched.
- [ ] Browser adapter silently no-ops on `file://` with zero network requests and zero errors.
- [ ] `tests/firebase-sync.test.js` passes via `node --test`, including `firebase.json` ignore list verification (once ticket 02 lands).
