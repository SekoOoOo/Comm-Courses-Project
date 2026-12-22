/* ==========================================================================
   Comm Courses — Optional Firebase Auth + Cloud Firestore Progress Sync
   ES5 syntax for direct browser + Node compatibility.
   Silently no-ops on local file:// so 100% offline study stays intact.
   ========================================================================== */
(function (root) {
  "use strict";

  var SCHEMA_VERSION = 1;
  var DARK_STORAGE_KEY = "em_dark_mode";
  var SDK_VERSION = "10.12.2";
  var SDK_PATHS = [
    "/__/firebase/" + SDK_VERSION + "/firebase-app-compat.js",
    "/__/firebase/" + SDK_VERSION + "/firebase-auth-compat.js",
    "/__/firebase/" + SDK_VERSION + "/firebase-firestore-compat.js",
    "/__/firebase/init.js"
  ];

  function isSyncedKey(key) {
    if (typeof key !== "string" || !key) return false;
    if (key === DARK_STORAGE_KEY) return true;
    if (/_exam_timer_v1::/.test(key)) return false;
    if (/^[a-z0-9_-]+_solved_v2::.+$/.test(key)) return true;
    if (/^[a-z0-9_-]+_cheatsheet_fc_v1$/.test(key)) return true;
    return false;
  }

  function safeParseJson(raw) {
    if (typeof raw !== "string" || !raw) return null;
    try {
      var parsed = JSON.parse(raw);
      return (parsed && typeof parsed === "object") ? parsed : null;
    } catch (e) {
      return null;
    }
  }

  function cloneValue(val) {
    if (val === null || typeof val !== "object") return val;
    try { return JSON.parse(JSON.stringify(val)); } catch (e) { return val; }
  }

  function listStorageKeys(storage) {
    var keys = [];
    if (!storage) return keys;
    if (typeof storage.keys === "function") {
      return storage.keys();
    }
    if (typeof storage.length === "number" && typeof storage.key === "function") {
      for (var i = 0; i < storage.length; i++) {
        var k = storage.key(i);
        if (k !== null && k !== undefined) keys.push(k);
      }
    }
    return keys;
  }

  function extractProgressSnapshot(storage) {
    var solved = {};
    var flashcards = {};
    var darkMode = null;
    var keys = listStorageKeys(storage);

    for (var i = 0; i < keys.length; i++) {
      var k = keys[i];
      if (!isSyncedKey(k)) continue;
      var raw = storage.getItem(k);
      if (raw === null || raw === undefined) continue;

      if (k === DARK_STORAGE_KEY) {
        darkMode = (raw === "true" || raw === "1");
      } else if (/_solved_v2::/.test(k)) {
        var sObj = safeParseJson(raw);
        if (sObj) solved[k] = sObj;
      } else if (/_cheatsheet_fc_v1$/.test(k)) {
        var fObj = safeParseJson(raw);
        if (fObj) flashcards[k] = fObj;
      }
    }

    var snap = {
      schemaVersion: SCHEMA_VERSION,
      solved: solved,
      flashcards: flashcards,
      updatedAt: Date.now()
    };
    if (darkMode !== null) snap.darkMode = darkMode;
    return snap;
  }

  function mergeSolvedMaps(localSolved, cloudSolved) {
    var out = {};
    var l = localSolved || {};
    var c = cloudSolved || {};
    var key;

    for (key in l) {
      if (Object.prototype.hasOwnProperty.call(l, key)) {
        out[key] = cloneValue(l[key]) || {};
      }
    }
    for (key in c) {
      if (!Object.prototype.hasOwnProperty.call(c, key)) continue;
      if (!out[key] || typeof out[key] !== "object") {
        out[key] = cloneValue(c[key]) || {};
        continue;
      }
      var target = out[key];
      var src = c[key] || {};
      for (var id in src) {
        if (!Object.prototype.hasOwnProperty.call(src, id)) continue;
        if (src[id] === true || !Object.prototype.hasOwnProperty.call(target, id)) {
          target[id] = src[id];
        }
      }
    }
    return out;
  }

  function mergeFlashcardMaps(localFc, cloudFc, preferCloud) {
    var out = {};
    var l = localFc || {};
    var c = cloudFc || {};
    var primary = preferCloud ? l : c;
    var secondary = preferCloud ? c : l;
    var key;

    for (key in primary) {
      if (Object.prototype.hasOwnProperty.call(primary, key)) {
        out[key] = cloneValue(primary[key]) || {};
      }
    }
    for (key in secondary) {
      if (!Object.prototype.hasOwnProperty.call(secondary, key)) continue;
      if (!out[key] || typeof out[key] !== "object") {
        out[key] = cloneValue(secondary[key]) || {};
        continue;
      }
      var target = out[key];
      var src = secondary[key] || {};
      for (var id in src) {
        if (Object.prototype.hasOwnProperty.call(src, id)) {
          target[id] = cloneValue(src[id]);
        }
      }
    }
    return out;
  }

  function mergeProgressSnapshots(localSnap, cloudSnap) {
    var l = localSnap || {};
    var c = cloudSnap || {};
    var lTs = typeof l.updatedAt === "number" ? l.updatedAt : 0;
    var cTs = typeof c.updatedAt === "number" ? c.updatedAt : 0;
    var preferCloud = cTs >= lTs;

    var merged = {
      schemaVersion: SCHEMA_VERSION,
      solved: mergeSolvedMaps(l.solved, c.solved),
      flashcards: mergeFlashcardMaps(l.flashcards, c.flashcards, preferCloud),
      updatedAt: Math.max(lTs, cTs, Date.now())
    };

    if (preferCloud && typeof c.darkMode === "boolean") {
      merged.darkMode = c.darkMode;
    } else if (typeof l.darkMode === "boolean") {
      merged.darkMode = l.darkMode;
    } else if (typeof c.darkMode === "boolean") {
      merged.darkMode = c.darkMode;
    }
    return merged;
  }

  function applyProgressSnapshot(storage, snap) {
    if (!storage || !snap) return;
    var key;

    if (snap.solved && typeof snap.solved === "object") {
      for (key in snap.solved) {
        if (Object.prototype.hasOwnProperty.call(snap.solved, key) && isSyncedKey(key)) {
          storage.setItem(key, JSON.stringify(snap.solved[key]));
        }
      }
    }
    if (snap.flashcards && typeof snap.flashcards === "object") {
      for (key in snap.flashcards) {
        if (Object.prototype.hasOwnProperty.call(snap.flashcards, key) && isSyncedKey(key)) {
          storage.setItem(key, JSON.stringify(snap.flashcards[key]));
        }
      }
    }
    if (typeof snap.darkMode === "boolean") {
      storage.setItem(DARK_STORAGE_KEY, snap.darkMode ? "true" : "false");
    }
  }

  function clearSyncedStorage(storage) {
    var keys = listStorageKeys(storage);
    var removed = [];
    for (var i = 0; i < keys.length; i++) {
      var k = keys[i];
      if (isSyncedKey(k)) {
        if (typeof storage.removeItem === "function") {
          storage.removeItem(k);
        }
        removed.push(k);
      }
    }
    return removed;
  }

  if (typeof module !== "undefined" && module.exports) {
    module.exports = {
      SCHEMA_VERSION: SCHEMA_VERSION,
      DARK_STORAGE_KEY: DARK_STORAGE_KEY,
      isSyncedKey: isSyncedKey,
      extractProgressSnapshot: extractProgressSnapshot,
      mergeProgressSnapshots: mergeProgressSnapshots,
      applyProgressSnapshot: applyProgressSnapshot,
      clearSyncedStorage: clearSyncedStorage
    };
  }

  /* ------------------------------------------------------------------------
     Thin Browser Adapter (Hosting same-origin SDK, silent no-op on file://)
     ------------------------------------------------------------------------ */
  if (typeof window === "undefined" || typeof document === "undefined") {
    return;
  }

  function isHostedProtocol() {
    var proto = window.location ? window.location.protocol : "";
    return proto === "http:" || proto === "https:";
  }

  function loadScript(src, cb) {
    var s = document.createElement("script");
    s.src = src;
    s.async = false;
    s.onload = function () { cb(null); };
    s.onerror = function () { cb(new Error("Failed to load " + src)); };
    document.head.appendChild(s);
  }

  function loadScriptsSequential(paths, done) {
    var idx = 0;
    function next(err) {
      if (err) { done(err); return; }
      if (idx >= paths.length) { done(null); return; }
      loadScript(paths[idx++], next);
    }
    next(null);
  }

  var state = {
    available: isHostedProtocol(),
    ready: false,
    user: null,
    syncing: false,
    error: null,
    pushTimer: null,
    listeners: [],
    onDataChanged: null,
    auth: null,
    db: null
  };

  function emit() {
    for (var i = 0; i < state.listeners.length; i++) {
      try { state.listeners[i](getPublicState()); } catch (e) {}
    }
  }

  function getPublicState() {
    return {
      available: state.available,
      ready: state.ready,
      user: state.user ? {
        uid: state.user.uid,
        displayName: state.user.displayName || "",
        email: state.user.email || "",
        photoURL: state.user.photoURL || ""
      } : null,
      syncing: state.syncing,
      error: state.error
    };
  }

  function pushSnapshotNow() {
    if (!state.ready || !state.user || !state.db) return;
    var snap = extractProgressSnapshot(window.localStorage);
    state.syncing = true;
    emit();
    state.db.collection("users").doc(state.user.uid).set(snap).then(function () {
      state.syncing = false;
      state.error = null;
      emit();
    }).catch(function () {
      state.syncing = false;
      state.error = "Sync failed";
      emit();
    });
  }

  function schedulePush(key) {
    if (!state.ready || !state.user) return;
    if (key && !isSyncedKey(key)) return;
    if (state.pushTimer) clearTimeout(state.pushTimer);
    state.pushTimer = setTimeout(pushSnapshotNow, 600);
  }

  function syncOnSignIn(user) {
    if (!state.db || !user) return;
    state.syncing = true;
    emit();
    var ref = state.db.collection("users").doc(user.uid);
    ref.get().then(function (doc) {
      var localSnap = extractProgressSnapshot(window.localStorage);
      var cloudSnap = doc && doc.exists ? doc.data() : null;
      var merged = cloudSnap ? mergeProgressSnapshots(localSnap, cloudSnap) : localSnap;
      applyProgressSnapshot(window.localStorage, merged);
      return ref.set(merged);
    }).then(function () {
      state.syncing = false;
      state.error = null;
      if (typeof state.onDataChanged === "function") {
        state.onDataChanged();
      }
      emit();
    }).catch(function () {
      state.syncing = false;
      state.error = "Sync failed";
      emit();
    });
  }

  function initFirebase() {
    if (!state.available) {
      emit();
      return;
    }
    loadScriptsSequential(SDK_PATHS, function (err) {
      if (err || !window.firebase || !window.firebase.auth || !window.firebase.firestore) {
        state.available = false;
        emit();
        return;
      }
      state.auth = window.firebase.auth();
      state.db = window.firebase.firestore();
      state.ready = true;
      state.auth.onAuthStateChanged(function (user) {
        state.user = user || null;
        if (user) {
          syncOnSignIn(user);
        } else {
          emit();
        }
      });
      emit();
    });
  }

  function signIn() {
    if (!state.ready || !state.auth || !window.firebase) return;
    var provider = new window.firebase.auth.GoogleAuthProvider();
    state.auth.signInWithPopup(provider).catch(function (err) {
      state.error = (err && err.message) ? err.message : "Sign-in failed";
      emit();
    });
  }

  function signOut() {
    if (!state.ready || !state.auth) return;
    if (state.pushTimer) {
      clearTimeout(state.pushTimer);
      state.pushTimer = null;
    }
    state.auth.signOut().then(function () {
      clearSyncedStorage(window.localStorage);
      state.user = null;
      if (typeof state.onDataChanged === "function") {
        state.onDataChanged();
      }
      emit();
    }).catch(function () {
      state.error = "Sign-out failed";
      emit();
    });
  }

  root.CourseCloudSync = {
    getState: getPublicState,
    onChange: function (fn) {
      if (typeof fn === "function") {
        state.listeners.push(fn);
        fn(getPublicState());
      }
    },
    setOnDataChanged: function (fn) {
      state.onDataChanged = (typeof fn === "function") ? fn : null;
    },
    schedulePush: schedulePush,
    signIn: signIn,
    signOut: signOut
  };

  initFirebase();
})(typeof window !== "undefined" ? window : globalThis);
