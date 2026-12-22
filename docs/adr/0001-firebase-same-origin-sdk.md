# ADR-0001: Load Firebase SDK via Hosting Same-Origin Reserved Paths

- **Status:** Accepted
- **Date:** 2026-12-22

## Context

The platform is designed as a 100% offline, zero-build static site verified by `scripts/verify-course.js` to contain zero external `http://` or `https://` URLs. Adding optional Google Sign-In and Cloud Firestore sync on Firebase Hosting introduces the Firebase JS SDK.

## Decision

Load Firebase compat SDKs dynamically from Firebase Hosting's reserved same-origin paths (`/__/firebase/.../firebase-app-compat.js`, `firebase-auth-compat.js`, `firebase-firestore-compat.js`, and `/__/firebase/init.js`) **only** when `window.location.protocol` is `http:` or `https:`. On local `file://`, the sync module silently no-ops with zero network requests and zero console errors.

## Consequences

- Zero external CDN URLs anywhere in the repo; `scripts/verify-course.js` offline checks remain intact.
- Local offline `file://` study continues working identically with no broken Auth UI or 404 console errors.
- Cloud sync requires being served by Firebase Hosting (or the Firebase Hosting emulator) where `/__/firebase/*` endpoints exist.
