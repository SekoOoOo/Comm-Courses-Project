# 05: Firebase Provision and Deploy

**What to build:** Provision the `comm-courses-project` Firebase project (if it does not already exist), check/create the Firestore database, deploy Hosting and Firestore security rules via `npx -y firebase-tools@latest deploy --only hosting,firestore:rules --non-interactive --project comm-courses-project`, and report the live URL along with any one-click Console action needed for Google Sign-In OAuth.

**Blocked by:** 02 (Firebase Config and Firestore Security Rules), 04 (Dashboard Auth UI and Page Wiring)

**Status:** ready-for-agent

- [ ] Firebase project `comm-courses-project` exists and is accessible.
- [ ] Firestore database exists and security rules are deployed.
- [ ] Hosting site is deployed and reachable at `https://comm-courses-project.web.app`.
- [ ] Report clearly states whether Google Sign-In OAuth needs a one-click enable in the Firebase Console.
