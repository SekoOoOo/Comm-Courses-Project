# ADR-0002: Union Merge Sync and Clear Local Storage on Sign-Out

- **Status:** Accepted
- **Date:** 2026-12-22

## Context

Students can solve drills and review flashcards before signing in (or while offline) and then sign in with Google on another device. Conversely, students may sign out on a shared or public computer.

## Decision

1. Sync solved drills (`<prefix>_solved_v2::<file>`), flashcard states (`<prefix>_cheatsheet_fc_v1`), and dark mode (`em_dark_mode`) to `users/{uid}` in Cloud Firestore.
2. Keep live exam countdown timers (`<prefix>_exam_timer_v1::*`) local-only to avoid cross-device timer collisions.
3. On sign-in, perform a non-destructive **Union Merge** between local storage and Firestore so no solved drill is ever lost.
4. On sign-out, clear synced progress keys from `localStorage` so the next user on a shared computer does not inherit the previous student's progress.

## Consequences

- Offline or pre-sign-in progress is safely preserved when signing in.
- Multi-device study converges cleanly without destructive overwrites.
- Signing out on a shared computer resets the browser cleanly; signing back in restores the cloud snapshot.
