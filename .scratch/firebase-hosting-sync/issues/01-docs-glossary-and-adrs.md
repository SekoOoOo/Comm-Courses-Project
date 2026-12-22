# 01: Docs — Glossary and ADRs

**What to build:** Create `GLOSSARY.md` capturing canonical domain terms (Course, Lesson, Drill, Starred Drill, Mastery, Progress Snapshot, Predicted Drill, Recall Card) and record the two settled Firebase architectural trade-offs in `docs/adr/0001-firebase-same-origin-sdk.md` and `docs/adr/0002-union-merge-cloud-sync.md`.

**Blocked by:** None (can start immediately)

**Status:** ready-for-agent

- [ ] `GLOSSARY.md` defines the canonical domain terms with zero implementation details.
- [ ] `docs/adr/0001-firebase-same-origin-sdk.md` documents using Firebase Hosting reserved same-origin paths (`/__/firebase/...`) with silent `file://` no-op.
- [ ] `docs/adr/0002-union-merge-cloud-sync.md` documents Union Merge on sign-in, synced vs. local-only data, and clearing `localStorage` on sign-out.
