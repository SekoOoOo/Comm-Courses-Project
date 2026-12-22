# 02: Firebase Config and Firestore Security Rules

**What to build:** Create `firebase.json` (static Hosting `"public": "."` with the full ignore list excluding `Sources/**` and tooling), `.firebaserc` targeting `comm-courses-project`, and `firestore.rules` (authored via `firestore-rules-author`) restricting `users/{uid}` strictly to the owning authenticated user with schema and size validation.

**Blocked by:** None (can start immediately)

**Status:** ready-for-agent

- [ ] `firebase.json` configures Hosting `"public": "."`, references `firestore.rules`, and ignores `Sources/**`, `tests/**`, `scripts/**`, `learning-records/**`, `.scratch/**`, `docs/**`, `*.md`, `package.json`, `firebase.json`, `firestore.rules`, `**/.*`, and `**/node_modules/**`.
- [ ] `.firebaserc` maps `default` to `comm-courses-project`.
- [ ] `firestore.rules` restricts `users/{uid}` read/write strictly to `request.auth != null && request.auth.uid == uid` with schema/size validation.
