/* ==========================================================================
   Electromagnetics (Ch. 6–9) — Deep Course Engine & Thin Browser Adapter
   Works both in browsers (<script src="../assets/drills.js">) and Node.js.
   Zero external dependencies. Works completely offline.
   ========================================================================== */

(function (root) {
  "use strict";

  var COURSES_REGISTRY = [
    {
      slug: "fields-theory",
      batch: "Batch 62",
      status: "active",
      storagePrefix: "em",
      code: "ELC34xx",
      title: "Fields Theory (Electromagnetics)",
      subtitle: "Ch. 6–9 · Batch 62 · Electrostatics, Magnetostatics & Maxwell",
      brand: "EM Exam Sprint · Ch. 6–9",
      hubBrand: "EM Exam Sprint · Course Hub",
      expectedFlashcardChapters: ["ch25", "ch6", "ch7", "ch8", "ch9"],
      requireStarredOnCoreLessons: true,
      requireSheetExamHeroBadges: true,
      cheatSheet: {
        file: "master-cheat-sheet.html",
        navLabel: "Cheat Sheet",
        brand: "EM Exam Sprint · Ch. 6–9",
        title: "Master Cheat Sheet",
        subtitle: "Ch. 2–9 formulas & 48 interactive flashcards",
        flashcards: 48,
        starredFlashcardIds: [
          "ch25-01", "ch25-02", "ch25-03", "ch25-04", "ch25-05",
          "ch6-03",  "ch6-04",  "ch6-05",  "ch6-06",  "ch6-07", "ch6-08",
          "ch6-10",  "ch6-11",  "ch6-12",  "ch6-13",  "ch6-15", "ch6-16", "ch6-17",
          "ch7-01",  "ch7-02",  "ch7-03",  "ch7-04",  "ch7-05", "ch7-06", "ch7-08", "ch7-09",
          "ch8-01",  "ch8-02",  "ch8-04",  "ch8-05",
          "ch9-01",  "ch9-02",  "ch9-04",  "ch9-05"
        ]
      },
      lessons: [
        { file: "0001-capacitance-energy-multidielectrics.html", navLabel: "L1",         brand: "EM Exam Sprint · Lesson 1 of 7",     title: "Capacitance, Energy & Multi-Dielectrics", subtitle: "Ch. 6.1–6.3 · Battery rules, series/parallel slabs", regular: 2, starred: 4, isExam: false },
        { file: "0002-coaxial-spherical-capacitors.html",        navLabel: "L2",         brand: "EM Exam Sprint · Lesson 2 of 7",     title: "Coaxial & Spherical Capacitors", subtitle: "Ch. 6.4 · Cylindrical, spherical & wedge geometries", regular: 4, starred: 3, isExam: false },
        { file: "0003-poisson-laplace.html",                     navLabel: "L3",         brand: "EM Exam Sprint · Lesson 3 of 7",     title: "Poisson & Laplace Equations", subtitle: "Ch. 6.5 · ∇V, ∇²V in 3 coordinate systems", regular: 2, starred: 3, isExam: false },
        { file: "0004-biot-savart.html",                         navLabel: "L4",         brand: "EM Exam Sprint · Lesson 4 of 7",     title: "Biot–Savart Law", subtitle: "Ch. 7.1–7.2 · Filaments, loops, Helmholtz & disks", regular: 5, starred: 4, isExam: false },
        { file: "0005-ampere-curl-flux-potentials.html",         navLabel: "L5",         brand: "EM Exam Sprint · Lesson 5 of 7",     title: "Ampère’s Law, Curl, Flux & Potentials", subtitle: "Ch. 7.3–7.5 · Coax, toroids, curl J & wire-loop flux", regular: 5, starred: 4, isExam: false },
        { file: "0006-magnetic-forces-inductance-circuits.html", navLabel: "L6",         brand: "EM Exam Sprint · Lesson 6 of 7",     title: "Magnetic Forces, Inductance & Circuits", subtitle: "Ch. 8 · Lorentz force, L, M & air-gap reluctance", regular: 2, starred: 3, isExam: false },
        { file: "0007-faraday-motional-emf-maxwell.html",        navLabel: "L7",         brand: "EM Exam Sprint · Lesson 7 of 7",     title: "Faraday, Motional EMF & Maxwell", subtitle: "Ch. 9 · Transformer/motional emf & displacement current", regular: 1, starred: 3, isExam: false },
        { file: "0008-ch2-5-rapid-refresher.html",               navLabel: "Ch. 2–5",    brand: "EM Exam Sprint · Ch. 2–5 Refresher", title: "Ch. 2–5 Rapid Refresher", subtitle: "Part I essentials · Superposition, Gauss & boundaries", regular: 4, starred: 0, isExam: false, isRefresher: true },
        { file: "0009-exam-final-61.html",                       navLabel: "Final 61",   brand: "EM Exam Sprint · Final 61",          title: "Final Exam 61 (Timed)", subtitle: "100 marks · 180 min · Full Part I & Part II", regular: 6, starred: 0, isExam: true, totalMarks: 100, durationMinutes: 180 },
        { file: "0010-exam-mid-62-61.html",                      navLabel: "Mids 62/61", brand: "EM Exam Sprint · Mids 62/61",        title: "Midterms 62 & 61 (Timed)", subtitle: "65 marks · 120 min · Electrostatics practice", regular: 6, starred: 0, isExam: true, totalMarks: 65,  durationMinutes: 120 }
      ]
    },
    {
      slug: "telecommunication",
      batch: "Batch 61",
      status: "active",
      storagePrefix: "telecom",
      code: "ELC3407",
      title: "Telecommunication Systems",
      subtitle: "Part I & Part II · RF, TV, MPEG & Error Control",
      brand: "Telecom Exam Sprint",
      expectedFlashcardChapters: ["part1-rf", "part1-net", "part1-traffic", "part2-tv", "part2-coding"],
      requireStarredOnCoreLessons: true,
      cheatSheet: {
        file: "master-cheat-sheet.html",
        navLabel: "Cheat Sheet",
        brand: "Telecom Exam Sprint",
        title: "Master Cheat Sheet",
        subtitle: "Part I & II formulas, standards & 38 interactive flashcards",
        flashcards: 38,
        starredFlashcardIds: [
          "p1rf-01", "p1rf-02", "p1rf-04", "p1rf-05", "p1rf-07",
          "p1net-01", "p1net-03", "p1net-05", "p1net-06",
          "p1tr-01", "p1tr-02", "p1tr-04", "p1tr-06", "p1tr-08",
          "p2tv-01", "p2tv-03", "p2tv-05", "p2tv-06",
          "p2cd-01", "p2cd-02", "p2cd-04", "p2cd-06", "p2cd-08"
        ]
      },
      lessons: [
        { file: "0001-wireless-channel-mimo.html",              navLabel: "L1",  brand: "Telecom Exam Sprint · Lesson 1 of 14",  title: "Wireless Channel, Diversity & MIMO",                   subtitle: "Multipath, delay spread, Doppler, MRC diversity, SVD & beamforming (lec.1)",          regular: 4, starred: 2, isExam: false },
        { file: "0002-spectrum-interference-cognitive.html",    navLabel: "L2",  brand: "Telecom Exam Sprint · Lesson 2 of 14",  title: "Spectrum, Interference, FDR & Cognitive Radio",        subtitle: "ITU/NTRA, CCI/ACI, FDR, IBFD, image channel, link budget & DSA (lec.2)",              regular: 6, starred: 3, isExam: false },
        { file: "0003-noma-irs-ibfd-sic.html",                  navLabel: "L3",  brand: "Telecom Exam Sprint · Lesson 3 of 14",  title: "NOMA, IRS & In-Band Full-Duplex SIC",                  subtitle: "Power-domain NOMA & SIC, IRS with PIN diodes, analog/digital SIC (lec.3)",            regular: 2, starred: 3, isExam: false },
        { file: "0004-ran-gps-uav-fso.html",                    navLabel: "L4",  brand: "Telecom Exam Sprint · Lesson 4 of 14",  title: "RAN Evolution, Repeaters, GPS, UAV & FSO",             subtitle: "Basic/V/C/O-RAN, last mile, repeaters, GPS pseudorange, UAV & FSO (lec.4)",           regular: 6, starred: 1, isExam: false },
        { file: "0005-ml-backprop-cnn-autoencoder.html",        navLabel: "L5",  brand: "Telecom Exam Sprint · Lesson 5 of 14",  title: "ML Fundamentals, Backprop, CNN & Autoencoders",        subtitle: "Supervised/unsupervised/RL, chain-rule backprop, CNN pooling & AE (lec.5)",           regular: 4, starred: 1, isExam: false },
        { file: "0006-channel-estimation-hierarchy-traffic.html",navLabel: "L6", brand: "Telecom Exam Sprint · Lesson 6 of 14",  title: "Channel Estimation, Hierarchy & Busy Hour",            subtitle: "LS/NN estimation, adaptive tracking, national hierarchy & busy hour (lec.6)",         regular: 5, starred: 2, isExam: false },
        { file: "0007-teletraffic-erlang-ert-matrix.html",      navLabel: "L7",  brand: "Telecom Exam Sprint · Lesson 7 of 14",  title: "Teletraffic, Erlang-B, ERT & Traffic Matrix",          subtitle: "Erlang-B GoS, distribution network, DTMF, tandem, ERT & matrices (lec.7)",            regular: 5, starred: 2, isExam: false },
        { file: "0008-spc-3sss-tst-signaling.html",             navLabel: "L8",  brand: "Telecom Exam Sprint · Lesson 8 of 14",  title: "SPC, 3-SSS, TST & SS7/SIGTRAN Signaling",              subtitle: "3-SSS crosspoints, optimal n, SPC, TST, SS7/SIGTRAN & numbering (lec.8)",             regular: 3, starred: 2, isExam: false },
        { file: "0009-forecasting-numbering-planning.html",     navLabel: "L9",  brand: "Telecom Exam Sprint · Lesson 9 of 14",  title: "Forecasting, Numbering Losses & Planning Costs",       subtitle: "Linear/exponential/logistic models, reserved prefixes & O&M costs (lec.9)",           regular: 2, starred: 1, isExam: false },
        { file: "0010-analog-tv-scanning.html",                 navLabel: "L10", brand: "Telecom Exam Sprint · Lesson 10 of 14", title: "Analog TV Fundamentals, Scanning & Interlacing",       subtitle: "Scanning, raster, sync pulses, 4:3, resolving angle & 625-line timing (Sheet 1)",     regular: 4, starred: 2, isExam: false },
        { file: "0011-dtv-standards-bandwidth.html",            navLabel: "L11", brand: "Telecom Exam Sprint · Lesson 11 of 14", title: "DTV Standards, Screen Geometry & Video Bandwidth",     subtitle: "4:3 vs 16:9, DVB-X2, SDTV/HDTV/UHDTV raw rates & middleware (Sheet 2 Q1–Q2)",         regular: 5, starred: 2, isExam: false },
        { file: "0012-sampling-quantization-sqnr.html",         navLabel: "L12", brand: "Telecom Exam Sprint · Lesson 12 of 14", title: "Sampling, Uniform/MMSE/Max-Entropy Quantization & SQNR", subtitle: "SQNR, 4/5/6-level uniform & MMSE quantizers & KPI (Sheet 2 Q3–Q6)",                 regular: 5, starred: 1, isExam: false },
        { file: "0013-source-coding-huffman-mpeg.html",         navLabel: "L13", brand: "Telecom Exam Sprint · Lesson 13 of 14", title: "Entropy, Huffman Coding, Audio Compression & MPEG-TS", subtitle: "Huffman, CD/MP3, MPEG-TS, I/P/B frames & chroma subsampling (Sheet 3 Q2–Q5)",         regular: 5, starred: 2, isExam: false },
        { file: "0014-lpc-error-control-hamming.html",          navLabel: "L14", brand: "Telecom Exam Sprint · Lesson 14 of 14", title: "LPC Speech Coding & Hamming Error Control Coding",     subtitle: "20 ms LPC, Hamming (7,4)/(31,26) over QPSK/AWGN & DVB-T (Sheet 3 Q6–Q7)",             regular: 2, starred: 2, isExam: false },
        { file: "0015-exam-mid-b58.html",                       navLabel: "Mid B58",   brand: "Telecom Exam Sprint · Mid B58",   title: "Midterm Exam B58 (Timed)",         subtitle: "30 marks · 60 min · FDR, IBFD & Analog TV",          regular: 4, starred: 0, isExam: true, totalMarks: 30,  durationMinutes: 60 },
        { file: "0016-exam-mid-b59.html",                       navLabel: "Mid B59",   brand: "Telecom Exam Sprint · Mid B59",   title: "Midterm Exam B59 (Timed)",         subtitle: "30 marks · 60 min · Interference, Relay & DTV",      regular: 3, starred: 0, isExam: true, totalMarks: 30,  durationMinutes: 60 },
        { file: "0017-exam-final-b58.html",                     navLabel: "Final B58", brand: "Telecom Exam Sprint · Final B58", title: "Final Exam B58 (Timed)",           subtitle: "100 marks · 180 min · Full Part I & Part II",        regular: 6, starred: 0, isExam: true, totalMarks: 100, durationMinutes: 180 },
        { file: "0018-exam-final-b59.html",                     navLabel: "Final B59", brand: "Telecom Exam Sprint · Final B59", title: "Final Exam B59 & Older Part II (Timed)", subtitle: "100 marks · 180 min · RAN, Switching, Quantizers & TV", regular: 6, starred: 0, isExam: true, totalMarks: 100, durationMinutes: 180 }
      ]
    },
    { slug: "antenna", batch: "Batch 61", status: "coming_soon", storagePrefix: "antenna", code: "", title: "Antenna", subtitle: "Coming soon", brand: "Antenna", cheatSheet: { file: "master-cheat-sheet.html", navLabel: "Cheat Sheet", flashcards: 0, starredFlashcardIds: [] }, lessons: [] },
    { slug: "control-systems", batch: "Batch 61", status: "coming_soon", storagePrefix: "ctrl", code: "", title: "Control Systems", subtitle: "Coming soon", brand: "Control Systems", cheatSheet: { file: "master-cheat-sheet.html", navLabel: "Cheat Sheet", flashcards: 0, starredFlashcardIds: [] }, lessons: [] },
    { slug: "digital-electronics", batch: "Batch 61", status: "coming_soon", storagePrefix: "de", code: "", title: "Digital Electronics", subtitle: "Coming soon", brand: "Digital Electronics", cheatSheet: { file: "master-cheat-sheet.html", navLabel: "Cheat Sheet", flashcards: 0, starredFlashcardIds: [] }, lessons: [] },
    { slug: "opto-electronics", batch: "Batch 61", status: "coming_soon", storagePrefix: "opto", code: "", title: "Opto-Electronics", subtitle: "Coming soon", brand: "Opto-Electronics", cheatSheet: { file: "master-cheat-sheet.html", navLabel: "Cheat Sheet", flashcards: 0, starredFlashcardIds: [] }, lessons: [] },
    { slug: "project-management", batch: "Batch 61", status: "coming_soon", storagePrefix: "pm", code: "", title: "Project Management", subtitle: "Coming soon", brand: "Project Management", cheatSheet: { file: "master-cheat-sheet.html", navLabel: "Cheat Sheet", flashcards: 0, starredFlashcardIds: [] }, lessons: [] }
  ];

  var COURSE_TOPOLOGY = COURSES_REGISTRY[0];

  var DARK_STORAGE_KEY = "em_dark_mode";

  var SiteRoutes = {
    toDashboard: function (pageKind) {
      if (pageKind === "hub") return "../../index.html";
      if (pageKind === "lesson" || pageKind === "reference") return "../../../index.html";
      return "index.html";
    },
    toHub: function (pageKind) {
      if (pageKind === "lesson" || pageKind === "reference") return "../index.html";
      return "index.html";
    },
    toCourseHub: function (slug) {
      return "courses/" + slug + "/index.html";
    },
    toAsset: function (pageKind, assetName) {
      if (pageKind === "dashboard") return "assets/" + assetName;
      if (pageKind === "hub") return "../../assets/" + assetName;
      if (pageKind === "lesson" || pageKind === "reference") return "../../../assets/" + assetName;
      return "assets/" + assetName;
    }
  };

  function pct(num, den) {
    if (!den) return 0;
    return Math.round((num / den) * 100);
  }

  /* ------------------------------------------------------------------------
     Deep Course Engine (pure logic + injected storage seam)
     ------------------------------------------------------------------------ */
  function createCourseEngine(storageAdapter, topology) {
    var topo = topology || COURSE_TOPOLOGY;
    var prefix = topo.storagePrefix || "em";
    var solvedPrefix = prefix + "_solved_v2::";
    var fcStorageKey = prefix + "_cheatsheet_fc_v1";
    var timerPrefix = prefix + "_exam_timer_v1::";
    var store = storageAdapter || {
      getItem: function () { return null; },
      setItem: function () {}
    };

    function readJSON(key, fallback) {
      try {
        var raw = store.getItem(key);
        return raw ? JSON.parse(raw) : fallback;
      } catch (e) {
        return fallback;
      }
    }

    function writeJSON(key, val) {
      try {
        store.setItem(key, JSON.stringify(val));
      } catch (e) {
        // Ignore storage errors (e.g., restricted file:// contexts)
      }
    }

    function findLessonMeta(file) {
      for (var i = 0; i < topo.lessons.length; i++) {
        if (topo.lessons[i].file === file) return topo.lessons[i];
      }
      return null;
    }

    function gradeNumeric(rawInput, expected, tolPct, unit) {
      var raw = String(rawInput == null ? "" : rawInput).trim().replace(",", ".");
      if (!raw) {
        return { ok: false, message: "Enter a number.", value: NaN };
      }
      var val = parseFloat(raw);
      if (isNaN(val)) {
        return { ok: false, message: "Invalid number.", value: NaN };
      }
      var exp = Number(expected);
      var tol = (tolPct == null || isNaN(Number(tolPct))) ? 2 : Number(tolPct);
      var diff = Math.abs(val - exp);
      var allowed = Math.max(Math.abs(exp) * (tol / 100), 1e-6);
      if (diff <= allowed) {
        var suffix = unit ? " " + unit : "";
        return { ok: true, message: "Correct! (" + exp + suffix + ")", value: val };
      }
      return { ok: false, message: "Not quite — try again or reveal steps below.", value: val };
    }

    function loadLessonState(file, legacyPathname) {
      var v2Key = solvedPrefix + file;
      var data = readJSON(v2Key, null);
      if (data && typeof data === "object" && Array.isArray(data.solvedIds)) {
        return data;
      }
      if (prefix === "em" && legacyPathname) {
        var legacy = readJSON("em_solved::" + legacyPathname, null);
        if (legacy && typeof legacy === "object") {
          var ids = Object.keys(legacy).filter(function (k) { return !!legacy[k]; });
          var migrated = {
            solvedIds: ids,
            earnedRegular: 0,
            earnedStarred: 0,
            totalRegular: 0,
            totalStarred: 0
          };
          writeJSON(v2Key, migrated);
          return migrated;
        }
      }
      return {
        solvedIds: [],
        earnedRegular: 0,
        earnedStarred: 0,
        totalRegular: 0,
        totalStarred: 0
      };
    }

    function saveLessonState(file, cardSpecs, solvedIdMap) {
      var solvedIds = [];
      var earnedRegular = 0;
      var earnedStarred = 0;
      var totalRegular = 0;
      var totalStarred = 0;
      var earnedMarks = 0;
      var totalMarks = 0;

      for (var i = 0; i < cardSpecs.length; i++) {
        var spec = cardSpecs[i];
        var m = Number(spec.marks || 0);
        if (spec.isStar) totalStarred += 1; else totalRegular += 1;
        totalMarks += m;
        if (solvedIdMap && solvedIdMap[spec.id]) {
          solvedIds.push(spec.id);
          if (spec.isStar) earnedStarred += 1; else earnedRegular += 1;
          earnedMarks += m;
        }
      }

      var state = {
        solvedIds: solvedIds,
        earnedRegular: earnedRegular,
        earnedStarred: earnedStarred,
        totalRegular: totalRegular,
        totalStarred: totalStarred,
        earnedMarks: earnedMarks,
        totalMarks: totalMarks
      };
      writeJSON(solvedPrefix + file, state);
      return state;
    }

    function computeExamScore(file) {
      var meta = findLessonMeta(file);
      var st = loadLessonState(file);
      var totalMarks = st.totalMarks || (meta && meta.totalMarks ? meta.totalMarks : 0);
      var earnedMarks = st.earnedMarks || 0;
      return {
        earnedMarks: earnedMarks,
        totalMarks: totalMarks,
        pct: pct(earnedMarks, totalMarks)
      };
    }

    function buildPageTocModel(file, sections, cardSpecs, solvedIdMap) {
      var meta = findLessonMeta(file);
      if (!meta) return [];
      var items = [];
      if (meta.isExam) {
        for (var i = 0; i < (cardSpecs || []).length; i++) {
          var spec = cardSpecs[i];
          if (!spec.anchor) continue;
          var marks = Number(spec.marks || 0);
          var baseLabel = spec.label || spec.anchor;
          items.push({
            kind: "card",
            id: spec.id,
            anchor: spec.anchor,
            label: baseLabel + (marks ? " (" + marks + "m)" : ""),
            marks: marks,
            isStar: !!spec.isStar,
            isSolved: !!(solvedIdMap && solvedIdMap[spec.id])
          });
        }
        return items;
      }
      if (sections && sections.length > 0) {
        items.push({
          kind: "section",
          anchor: sections[0].id,
          label: "Formulas & Concepts"
        });
      }
      for (var c = 0; c < (cardSpecs || []).length; c++) {
        var cSpec = cardSpecs[c];
        items.push({
          kind: "card",
          id: cSpec.id,
          anchor: cSpec.anchor || ("drill-" + (c + 1)),
          label: "D" + (c + 1) + (cSpec.isStar ? " ★" : ""),
          isStar: !!cSpec.isStar,
          isSolved: !!(solvedIdMap && solvedIdMap[cSpec.id])
        });
      }
      return items;
    }

    function evaluateFlashcardDeck(cardSpecs, fcState, filters) {
      var f = filters || {};
      var chapter = f.chapter || "all";
      var missedOnly = !!f.missedOnly;
      var starredOnly = !!f.starredOnly;
      var st = fcState || {};

      var got = 0;
      var missed = 0;
      var visibleIds = {};
      var visibleChapters = {};

      for (var i = 0; i < (cardSpecs || []).length; i++) {
        var spec = cardSpecs[i];
        var status = st[spec.id];
        if (status === "got") got += 1;
        if (status === "missed") missed += 1;

        var matchChapter = chapter === "all" || spec.chapter === chapter;
        var matchMissed = !missedOnly || status === "missed";
        var matchStarred = !starredOnly || !!spec.isStar;
        if (matchChapter && matchMissed && matchStarred) {
          visibleIds[spec.id] = true;
          if (spec.chapter) visibleChapters[spec.chapter] = true;
        }
      }

      return {
        got: got,
        missed: missed,
        total: (cardSpecs || []).length,
        visibleIds: visibleIds,
        visibleChapters: visibleChapters
      };
    }

    function fmtScale(ratio) {
      if (Math.abs(ratio - 1) < 1e-9) return { val: "1× (same)", cls: "" };
      if (ratio > 1) return { val: "× " + Number(ratio.toFixed(4)), cls: "up" };
      return { val: "÷ " + Number((1 / ratio).toFixed(4)), cls: "down" };
    }

    function simulateCapacitorChange(connected, epsRatio, dRatio) {
      var eps = Number(epsRatio);
      var d = Number(dRatio);
      var cRatio = eps / d;
      if (connected) {
        var cConn = fmtScale(cRatio);
        var eConn = fmtScale(1 / d);
        var dConn = fmtScale(cRatio);
        var qConn = fmtScale(cRatio);
        var wConn = fmtScale(cRatio);
        return [
          { sym: "V₀", val: "1× (fixed)", cls: "" },
          { sym: "C", val: cConn.val, cls: cConn.cls },
          { sym: "E", val: eConn.val, cls: eConn.cls },
          { sym: "D", val: dConn.val, cls: dConn.cls },
          { sym: "Q", val: qConn.val, cls: qConn.cls },
          { sym: "W_E", val: wConn.val, cls: wConn.cls }
        ];
      }
      var cDisc = fmtScale(cRatio);
      var eDisc = fmtScale(1 / eps);
      var vDisc = fmtScale(1 / cRatio);
      var wDisc = fmtScale(1 / cRatio);
      return [
        { sym: "Q", val: "1× (fixed)", cls: "" },
        { sym: "C", val: cDisc.val, cls: cDisc.cls },
        { sym: "D", val: "1× (same)", cls: "" },
        { sym: "E", val: eDisc.val, cls: eDisc.cls },
        { sym: "V₀", val: vDisc.val, cls: vDisc.cls },
        { sym: "W_E", val: wDisc.val, cls: wDisc.cls }
      ];
    }

    function resolvePageHref(fromFile, toFile) {
      var fromIsHub = !fromFile || fromFile === "index.html";
      var toIsHub = toFile === "index.html";
      var fromIsCheat = fromFile === topo.cheatSheet.file;
      var toIsCheat = toFile === topo.cheatSheet.file;
      if (fromIsHub) {
        if (toIsHub) return "index.html";
        return toIsCheat ? "reference/" + toFile : "lessons/" + toFile;
      }
      if (toIsHub) return "../index.html";
      if (fromIsCheat && !toIsCheat) return "../lessons/" + toFile;
      if (!fromIsCheat && toIsCheat) return "../reference/" + toFile;
      return toFile;
    }

    function resolveLessonRefs(refsCsv, fromFile) {
      if (!refsCsv) return [];
      var keys = String(refsCsv).split(",");
      var out = [];
      for (var i = 0; i < keys.length; i++) {
        var k = keys[i].trim();
        if (!k) continue;
        for (var j = 0; j < topo.lessons.length; j++) {
          if (topo.lessons[j].navLabel === k) {
            var target = topo.lessons[j].file;
            out.push({ label: k, href: fromFile ? resolvePageHref(fromFile, target) : target });
            break;
          }
        }
      }
      return out;
    }

    function loadFlashcardState() {
      var data = readJSON(fcStorageKey, null);
      return (data && typeof data === "object") ? data : {};
    }

    function setFlashcardState(id, status) {
      var fcState = loadFlashcardState();
      if (status === "got" || status === "missed") {
        fcState[id] = status;
      } else {
        delete fcState[id];
      }
      writeJSON(fcStorageKey, fcState);
      return fcState;
    }

    function toggleFlashcardState(id, status) {
      var fcState = loadFlashcardState();
      var next = fcState[id] === status ? null : status;
      setFlashcardState(id, next);
      return next;
    }

    function resetFlashcardState() {
      writeJSON(fcStorageKey, {});
      return {};
    }

    function computeWeighted(regEarned, regTotal, starEarned, starTotal) {
      var ptsEarned = regEarned + 2 * starEarned;
      var ptsTotal = regTotal + 2 * starTotal;
      return {
        regEarned: regEarned,
        regTotal: regTotal,
        starEarned: starEarned,
        starTotal: starTotal,
        ptsEarned: ptsEarned,
        ptsTotal: ptsTotal,
        pct: pct(ptsEarned, ptsTotal),
        starPct: ptsTotal ? (2 * starEarned / ptsTotal) * 100 : 0,
        regPct: ptsTotal ? (regEarned / ptsTotal) * 100 : 0
      };
    }

    function computeLessonProgress(file) {
      var meta = findLessonMeta(file);
      var st = loadLessonState(file);
      var regTotal = st.totalRegular || (meta ? meta.regular : 0);
      var starTotal = st.totalStarred || (meta ? meta.starred : 0);
      var regEarned = st.earnedRegular || 0;
      var starEarned = st.earnedStarred || 0;
      return computeWeighted(regEarned, regTotal, starEarned, starTotal);
    }

    function computeCheatSheetProgress() {
      var fcState = loadFlashcardState();
      var starIds = topo.cheatSheet.starredFlashcardIds || [];
      var starSet = {};
      for (var i = 0; i < starIds.length; i++) starSet[starIds[i]] = true;

      var fcTotal = topo.cheatSheet.flashcards || 0;
      var starTotal = starIds.length;
      var regTotal = Math.max(0, fcTotal - starTotal);

      var starEarned = 0;
      var regEarned = 0;
      var keys = Object.keys(fcState);
      for (var j = 0; j < keys.length; j++) {
        if (fcState[keys[j]] !== "got") continue;
        if (starSet[keys[j]]) starEarned += 1; else regEarned += 1;
      }
      return computeWeighted(regEarned, regTotal, starEarned, starTotal);
    }

    function computeProgressStats() {
      var allLessonsEarned = 0;
      var allLessonsTotal = 0;
      var lessonCount = 0;

      for (var i = 0; i < topo.lessons.length; i++) {
        var meta = topo.lessons[i];
        var lp = computeLessonProgress(meta.file);
        if (!meta.isExam && !meta.isRefresher) {
          allLessonsEarned += lp.ptsEarned;
          allLessonsTotal += lp.ptsTotal;
          lessonCount += 1;
        }
      }

      var cs = computeCheatSheetProgress();
      var fcGot = cs.regEarned + cs.starEarned;

      var revisionParts = [
        { label: topo.cheatSheet.navLabel || "Cheat Sheet", pct: cs.pct }
      ];
      var revisionFracSum = cs.ptsTotal ? (cs.ptsEarned / cs.ptsTotal) : 0;
      for (var e = 0; e < topo.lessons.length; e++) {
        var ex = topo.lessons[e];
        if (!ex.isExam && !ex.isRefresher) continue;
        var elp = computeLessonProgress(ex.file);
        revisionParts.push({ label: ex.navLabel || ex.file, pct: elp.pct });
        revisionFracSum += elp.ptsTotal ? (elp.ptsEarned / elp.ptsTotal) : 0;
      }
      var revisionPctVal = revisionParts.length ? Math.round((revisionFracSum / revisionParts.length) * 100) : 0;

      return {
        allLessonsEarned: allLessonsEarned,
        allLessonsTotal: allLessonsTotal,
        allLessonsPct: pct(allLessonsEarned, allLessonsTotal),
        lessonCount: lessonCount,
        fcGot: fcGot,
        revisionPct: revisionPctVal,
        revisionParts: revisionParts
      };
    }

    function formatWeightedSummary(stats, extraSuffix) {
      var text;
      if (stats.starTotal > 0) {
        text = stats.pct + "% — ★ " + stats.starEarned + "/" + stats.starTotal + " (2×) · Regular " +
          stats.regEarned + "/" + stats.regTotal + " (1×) · " + stats.ptsEarned + "/" + stats.ptsTotal + " pts";
      } else {
        text = stats.pct + "% — " + stats.regEarned + "/" + stats.regTotal + " solved";
      }
      return text + (extraSuffix || "");
    }

    function buildProgressPanelModel(file) {
      var stats = computeProgressStats();
      var revisionText = stats.revisionPct + "% — " + stats.revisionParts.map(function (p) {
        return p.label + ": " + p.pct + "%";
      }).join(" · ");

      if (!file || file === "index.html") {
        return [
          {
            id: "all-lessons",
            label: "All Lessons Progress",
            trackType: "single",
            fillClass: "prog-fill-all-lessons",
            pct: stats.allLessonsPct,
            starPct: 0,
            regPct: 0,
            summaryText: stats.allLessonsPct + "% — " + stats.allLessonsEarned + "/" + stats.allLessonsTotal + " pts"
          },
          {
            id: "revision",
            label: "Revision Progress",
            trackType: "single",
            fillClass: "prog-fill-revision",
            pct: stats.revisionPct,
            starPct: 0,
            regPct: 0,
            summaryText: revisionText
          }
        ];
      }

      if (file === topo.cheatSheet.file) {
        var cs = computeCheatSheetProgress();
        return [
          {
            id: "cheatsheet",
            label: "Cheat Sheet Progress",
            trackType: "dual",
            fillClass: "",
            pct: cs.pct,
            starPct: cs.starPct,
            regPct: cs.regPct,
            summaryText: formatWeightedSummary(cs, "")
          },
          {
            id: "revision",
            label: "Revision Progress",
            trackType: "single",
            fillClass: "prog-fill-revision",
            pct: stats.revisionPct,
            starPct: 0,
            regPct: 0,
            summaryText: revisionText
          }
        ];
      }

      var meta = findLessonMeta(file);
      if (!meta) return [];

      var lp = computeLessonProgress(file);
      if (meta.isExam) {
        var es = computeExamScore(file);
        var marksSuffix = es.totalMarks > 0 ? " · " + es.earnedMarks + "/" + es.totalMarks + " marks" : "";
        return [
          {
            id: "exam",
            label: "Exam Progress",
            trackType: "dual",
            fillClass: "",
            pct: lp.pct,
            starPct: lp.starPct,
            regPct: lp.regPct,
            summaryText: formatWeightedSummary(lp, marksSuffix)
          },
          {
            id: "revision",
            label: "Revision Progress",
            trackType: "single",
            fillClass: "prog-fill-revision",
            pct: stats.revisionPct,
            starPct: 0,
            regPct: 0,
            summaryText: revisionText
          }
        ];
      }

      if (meta.isRefresher) {
        return [
          {
            id: "lesson",
            label: "Lesson Progress",
            trackType: "dual",
            fillClass: "",
            pct: lp.pct,
            starPct: lp.starPct,
            regPct: lp.regPct,
            summaryText: formatWeightedSummary(lp, "")
          },
          {
            id: "revision",
            label: "Revision Progress",
            trackType: "single",
            fillClass: "prog-fill-revision",
            pct: stats.revisionPct,
            starPct: 0,
            regPct: 0,
            summaryText: revisionText
          }
        ];
      }

      return [
        {
          id: "lesson",
          label: "Lesson Progress",
          trackType: "dual",
          fillClass: "",
          pct: lp.pct,
          starPct: lp.starPct,
          regPct: lp.regPct,
          summaryText: formatWeightedSummary(lp, "")
        },
        {
          id: "all-lessons",
          label: "All Lessons Progress",
          trackType: "single",
          fillClass: "prog-fill-all-lessons",
          pct: stats.allLessonsPct,
          starPct: 0,
          regPct: 0,
          summaryText: stats.allLessonsPct + "% — " + stats.allLessonsEarned + "/" + stats.allLessonsTotal + " pts"
        }
      ];
    }

    function buildTopbarProgressModel(file) {
      var bars = buildProgressPanelModel(file);
      if (!bars || !bars.length) return null;
      var first = bars[0];
      return {
        id: first.id,
        label: first.label,
        pct: first.pct,
        starPct: first.starPct,
        regPct: first.regPct,
        summaryText: first.summaryText
      };
    }

    function getMasteredFiles(thresholdPct) {
      var threshold = (thresholdPct == null || isNaN(Number(thresholdPct))) ? 85 : Number(thresholdPct);
      function isMasteredStats(s) {
        if (s.starTotal > 0) {
          return s.starEarned === s.starTotal && s.pct >= 50;
        }
        return s.pct >= threshold;
      }
      var mastered = {};
      if (isMasteredStats(computeCheatSheetProgress())) {
        mastered[topo.cheatSheet.file] = true;
      }
      for (var i = 0; i < topo.lessons.length; i++) {
        var meta = topo.lessons[i];
        var lp = computeLessonProgress(meta.file);
        if (isMasteredStats(lp)) {
          mastered[meta.file] = true;
        }
      }
      return mastered;
    }

    function buildTopbarModel(currentFile) {
      var isHub = !currentFile || currentFile === "index.html";
      var isCheatSheet = currentFile === topo.cheatSheet.file;
      var currentMeta = findLessonMeta(currentFile);
      var brand = isHub
        ? (topo.hubBrand || ((topo.brand || topo.title || "Course") + " · Course Hub"))
        : (isCheatSheet
          ? topo.cheatSheet.brand
          : (currentMeta ? currentMeta.brand : topo.cheatSheet.brand));
      var mastered = getMasteredFiles(85);
      var links = [
        {
          file: "index.html",
          label: "Hub",
          href: resolvePageHref(currentFile, "index.html"),
          isActive: isHub,
          isMastered: false
        }
      ];
      var cheatLink = {
        file: topo.cheatSheet.file,
        label: topo.cheatSheet.navLabel,
        href: resolvePageHref(currentFile, topo.cheatSheet.file),
        isActive: isCheatSheet,
        isMastered: !!mastered[topo.cheatSheet.file]
      };
      var cheatInserted = false;
      for (var i = 0; i < topo.lessons.length; i++) {
        var m = topo.lessons[i];
        if (!cheatInserted && m.isExam) {
          links.push(cheatLink);
          cheatInserted = true;
        }
        links.push({
          file: m.file,
          label: m.navLabel,
          href: resolvePageHref(currentFile, m.file),
          isActive: m.file === currentFile,
          isMastered: !!mastered[m.file]
        });
      }
      if (!cheatInserted) links.push(cheatLink);
      var lessonDropdown = [];
      var examDropdown = [];
      for (var d = 0; d < topo.lessons.length; d++) {
        var lm = topo.lessons[d];
        var dItem = {
          file: lm.file,
          label: lm.navLabel,
          title: lm.title || lm.navLabel,
          href: resolvePageHref(currentFile, lm.file),
          isActive: lm.file === currentFile,
          isMastered: !!mastered[lm.file]
        };
        if (lm.isExam) examDropdown.push(dItem);
        else lessonDropdown.push(dItem);
      }
      var adj = isHub ? { prev: null, next: null } : getAdjacentPages(currentFile);
      var pageKind = isHub ? "hub" : (isCheatSheet ? "reference" : "lesson");
      var dashboardHref = SiteRoutes.toDashboard(pageKind);
      return {
        brand: brand,
        brandHref: resolvePageHref(currentFile, "index.html"),
        dashboardHref: dashboardHref,
        hubLink: links[0],
        cheatSheetLink: cheatLink,
        lessonDropdown: lessonDropdown,
        examDropdown: examDropdown,
        prev: adj.prev,
        next: adj.next,
        links: links
      };
    }

    function buildHubModel() {
      var mastered = getMasteredFiles(85);
      var coreLessons = [];
      var revisionItems = [];

      var cs = computeCheatSheetProgress();
      revisionItems.push({
        file: topo.cheatSheet.file,
        navLabel: topo.cheatSheet.navLabel,
        title: topo.cheatSheet.title || topo.cheatSheet.navLabel,
        subtitle: topo.cheatSheet.subtitle || "",
        href: resolvePageHref("index.html", topo.cheatSheet.file),
        pct: cs.pct,
        starPct: cs.starPct,
        regPct: cs.regPct,
        starEarned: cs.starEarned,
        starTotal: cs.starTotal,
        regEarned: cs.regEarned,
        regTotal: cs.regTotal,
        isMastered: !!mastered[topo.cheatSheet.file]
      });

      for (var i = 0; i < topo.lessons.length; i++) {
        var m = topo.lessons[i];
        var lp = computeLessonProgress(m.file);
        var entry = {
          file: m.file,
          navLabel: m.navLabel,
          title: m.title || m.navLabel,
          subtitle: m.subtitle || "",
          href: resolvePageHref("index.html", m.file),
          pct: lp.pct,
          starPct: lp.starPct,
          regPct: lp.regPct,
          starEarned: lp.starEarned,
          starTotal: lp.starTotal,
          regEarned: lp.regEarned,
          regTotal: lp.regTotal,
          isMastered: !!mastered[m.file]
        };
        if (m.isExam || m.isRefresher) {
          revisionItems.push(entry);
        } else {
          coreLessons.push(entry);
        }
      }

      var nextRecommended = null;
      for (var j = 0; j < coreLessons.length; j++) {
        if (!coreLessons[j].isMastered) { nextRecommended = coreLessons[j]; break; }
      }
      if (!nextRecommended) {
        for (var k = 0; k < revisionItems.length; k++) {
          if (!revisionItems[k].isMastered) { nextRecommended = revisionItems[k]; break; }
        }
      }
      if (!nextRecommended) nextRecommended = revisionItems[0] || coreLessons[0] || null;

      return {
        coreLessons: coreLessons,
        revisionItems: revisionItems,
        nextRecommended: nextRecommended
      };
    }

    function computeQuestionPacingMinutes(file, marks) {
      var meta = findLessonMeta(file);
      if (!meta || !meta.isExam || !meta.totalMarks || !meta.durationMinutes) return 0;
      var m = Number(marks || 0);
      if (!m || m <= 0) return 0;
      return Math.round((m / meta.totalMarks) * meta.durationMinutes);
    }

    function loadExamTimer(file) {
      var meta = findLessonMeta(file);
      var defaultSec = (meta && meta.durationMinutes) ? meta.durationMinutes * 60 : 0;
      var data = readJSON(timerPrefix + file, null);
      if (data && typeof data === "object" && typeof data.remainingSec === "number") {
        return {
          remainingSec: Math.max(0, data.remainingSec),
          running: !!data.running,
          updatedAt: Number(data.updatedAt || 0)
        };
      }
      return { remainingSec: defaultSec, running: false, updatedAt: 0 };
    }

    function saveExamTimer(file, state) {
      writeJSON(timerPrefix + file, {
        remainingSec: Math.max(0, Math.floor(Number(state.remainingSec || 0))),
        running: !!state.running,
        updatedAt: Number(state.updatedAt || 0)
      });
    }

    function resetExamTimer(file) {
      var meta = findLessonMeta(file);
      var defaultSec = (meta && meta.durationMinutes) ? meta.durationMinutes * 60 : 0;
      var st = { remainingSec: defaultSec, running: false, updatedAt: 0 };
      saveExamTimer(file, st);
      return st;
    }

    function computeRemainingSeconds(state, nowMs) {
      var rem = Math.max(0, Number(state && state.remainingSec || 0));
      if (!state || !state.running || !state.updatedAt) return Math.floor(rem);
      var elapsedSec = Math.max(0, (Number(nowMs) - Number(state.updatedAt)) / 1000);
      return Math.max(0, Math.floor(rem - elapsedSec));
    }

    function formatCountdown(totalSec) {
      var s = Math.max(0, Math.floor(Number(totalSec || 0)));
      var hh = Math.floor(s / 3600);
      var mm = Math.floor((s % 3600) / 60);
      var ss = s % 60;
      function pad(n) { return n < 10 ? "0" + n : String(n); }
      return pad(hh) + ":" + pad(mm) + ":" + pad(ss);
    }

    function getDarkMode() {
      try {
        var val = store.getItem(DARK_STORAGE_KEY);
        return val === "1" || val === "true";
      } catch (e) {
        return false;
      }
    }

    function setDarkMode(on) {
      try {
        store.setItem(DARK_STORAGE_KEY, on ? "1" : "0");
      } catch (e) {
        // Ignore storage errors
      }
    }

    function getAdjacentPages(file) {
      var pages = [
        { file: topo.cheatSheet.file, label: topo.cheatSheet.navLabel || "Cheat Sheet" }
      ];
      for (var i = 0; i < topo.lessons.length; i++) {
        pages.push({ file: topo.lessons[i].file, label: topo.lessons[i].navLabel });
      }
      var idx = -1;
      for (var j = 0; j < pages.length; j++) {
        if (pages[j].file === file) { idx = j; break; }
      }
      if (idx === -1) return { prev: null, next: null };
      return {
        prev: idx > 0 ? { label: pages[idx - 1].label, href: resolvePageHref(file, pages[idx - 1].file) } : null,
        next: idx < pages.length - 1 ? { label: pages[idx + 1].label, href: resolvePageHref(file, pages[idx + 1].file) } : null
      };
    }

    function classifyDrillType(spec) {
      var hasRecall = !!(spec && spec.hasRecall);
      var hasNumeric = !!(spec && spec.hasNumeric);
      if (hasRecall && hasNumeric) return "Mixed";
      if (hasRecall) return "Written";
      return "Calculation";
    }

    return {
      topology: topo,
      findLessonMeta: findLessonMeta,
      gradeNumeric: gradeNumeric,
      classifyDrillType: classifyDrillType,
      loadLessonState: loadLessonState,
      saveLessonState: saveLessonState,
      computeExamScore: computeExamScore,
      buildPageTocModel: buildPageTocModel,
      evaluateFlashcardDeck: evaluateFlashcardDeck,
      simulateCapacitorChange: simulateCapacitorChange,
      resolveLessonRefs: resolveLessonRefs,
      buildProgressPanelModel: buildProgressPanelModel,
      buildTopbarModel: buildTopbarModel,
      getAdjacentPages: getAdjacentPages,
      loadFlashcardState: loadFlashcardState,
      setFlashcardState: setFlashcardState,
      toggleFlashcardState: toggleFlashcardState,
      resetFlashcardState: resetFlashcardState,
      computeLessonProgress: computeLessonProgress,
      computeCheatSheetProgress: computeCheatSheetProgress,
      computeProgressStats: computeProgressStats,
      buildTopbarProgressModel: buildTopbarProgressModel,
      buildHubModel: buildHubModel,
      getMasteredFiles: getMasteredFiles,
      computeQuestionPacingMinutes: computeQuestionPacingMinutes,
      loadExamTimer: loadExamTimer,
      saveExamTimer: saveExamTimer,
      resetExamTimer: resetExamTimer,
      computeRemainingSeconds: computeRemainingSeconds,
      formatCountdown: formatCountdown,
      getDarkMode: getDarkMode,
      setDarkMode: setDarkMode
    };
  }

  function buildDashboardModel(storageAdapter, coursesRegistry) {
    var registry = coursesRegistry || COURSES_REGISTRY;
    var active = [];
    var comingSoon = [];
    var batchMap = {};
    var batchOrder = ["Batch 61", "Batch 62"];

    function getBucket(label) {
      if (!batchMap[label]) {
        batchMap[label] = { label: label, active: [], comingSoon: [] };
        if (batchOrder.indexOf(label) === -1) batchOrder.push(label);
      }
      return batchMap[label];
    }

    for (var i = 0; i < registry.length; i++) {
      var c = registry[i];
      var batchLabel = c.batch || "Batch 61";
      var bucket = getBucket(batchLabel);
      if (c.status === "active") {
        var eng = createCourseEngine(storageAdapter, c);
        var stats = eng.computeProgressStats();
        var mastered = eng.getMasteredFiles(85);
        var totalMasterable = (c.lessons ? c.lessons.length : 0) + (c.cheatSheet ? 1 : 0);
        var masteredCount = Object.keys(mastered).length;
        var activeItem = {
          slug: c.slug,
          batch: batchLabel,
          code: c.code || "",
          title: c.title || c.slug,
          subtitle: c.subtitle || "",
          href: SiteRoutes.toCourseHub(c.slug),
          allLessonsPct: stats.allLessonsPct,
          revisionPct: stats.revisionPct,
          masteredCount: masteredCount,
          totalMasterable: totalMasterable
        };
        active.push(activeItem);
        bucket.active.push(activeItem);
      } else {
        var comingItem = {
          slug: c.slug,
          batch: batchLabel,
          code: c.code || "",
          title: c.title || c.slug,
          subtitle: c.subtitle || "Coming soon"
        };
        comingSoon.push(comingItem);
        bucket.comingSoon.push(comingItem);
      }
    }

    var batches = [];
    for (var b = 0; b < batchOrder.length; b++) {
      var bLabel = batchOrder[b];
      if (batchMap[bLabel]) batches.push(batchMap[bLabel]);
    }
    return { active: active, comingSoon: comingSoon, batches: batches };
  }

  /* ------------------------------------------------------------------------
     Subbar Controller (DOM-adapter seam for topbar drawers)
     ------------------------------------------------------------------------ */
  function createSubbarController(navHost, doc) {
    var entries = [];

    function closeAll() {
      entries.forEach(function (entry) {
        entry.subbar.classList.remove("is-open");
        entry.btn.classList.remove("is-active");
        entry.btn.setAttribute("aria-expanded", "false");
      });
      navHost.classList.remove("has-open-subbar");
    }

    function add(label, key, items) {
      var btn = doc.createElement("button");
      btn.type = "button";
      btn.className = "topbar-subbar-btn";
      btn.setAttribute("aria-haspopup", "true");
      btn.setAttribute("aria-expanded", "false");
      btn.setAttribute("data-subbar-toggle", key);
      btn.textContent = label + " ▾";

      var subbar = doc.createElement("div");
      subbar.className = "topbar-subbar";
      subbar.setAttribute("data-subbar", key);
      subbar.setAttribute("role", "navigation");
      subbar.setAttribute("aria-label", label + " navigation");
      items.forEach(function (item) {
        var a = doc.createElement("a");
        a.href = item.href;
        a.setAttribute("data-nav-file", item.file);
        a.textContent = item.label;
        if (item.title && item.title !== item.label) {
          a.title = item.title;
        }
        if (item.isActive) a.classList.add("is-active");
        if (item.isMastered) a.classList.add("is-mastered");
        subbar.appendChild(a);
      });

      var entry = { btn: btn, subbar: subbar };
      entries.push(entry);

      btn.addEventListener("click", function (e) {
        if (e && e.stopPropagation) e.stopPropagation();
        var willOpen = !subbar.classList.contains("is-open");
        closeAll();
        if (willOpen) {
          subbar.classList.add("is-open");
          btn.classList.add("is-active");
          btn.setAttribute("aria-expanded", "true");
          navHost.classList.add("has-open-subbar");
        }
      });

      return entry;
    }

    function mountSubbars() {
      entries.forEach(function (entry) {
        navHost.appendChild(entry.subbar);
      });
    }

    function bindGlobalDismiss() {
      doc.addEventListener("click", function (e) {
        if (!navHost.contains(e.target)) closeAll();
      });
      doc.addEventListener("keydown", function (e) {
        if (e.key === "Escape") closeAll();
      });
    }

    return {
      add: add,
      closeAll: closeAll,
      mountSubbars: mountSubbars,
      bindGlobalDismiss: bindGlobalDismiss
    };
  }

  /* ------------------------------------------------------------------------
     Node.js / CommonJS export
     ------------------------------------------------------------------------ */
  function buildThemedFaviconHref(color) {
    var stroke = (typeof color === "string" && color.trim()) ? color.trim() : "#3b82f6";
    var svg =
      '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="' + stroke + '" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">' +
      '<path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/>' +
      '<path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/>' +
      '<line x1="8" y1="7" x2="16" y2="7"/>' +
      '<line x1="8" y1="11" x2="14" y2="11"/>' +
      '</svg>';
    return "data:image/svg+xml," + encodeURIComponent(svg);
  }

  if (typeof module !== "undefined" && module.exports) {
    module.exports = {
      COURSES_REGISTRY: COURSES_REGISTRY,
      COURSE_TOPOLOGY: COURSE_TOPOLOGY,
      SiteRoutes: SiteRoutes,
      createCourseEngine: createCourseEngine,
      createSubbarController: createSubbarController,
      buildDashboardModel: buildDashboardModel,
      buildThemedFaviconHref: buildThemedFaviconHref
    };
  }

  /* ------------------------------------------------------------------------
     Thin Browser Adapter
     ------------------------------------------------------------------------ */
  if (typeof document === "undefined" || typeof window === "undefined") {
    return;
  }

  function currentFileName() {
    var parts = (window.location.pathname || "").split("/");
    return parts[parts.length - 1] || "index.html";
  }

  function createBrowserStorageAdapter() {
    return {
      getItem: function (key) {
        try { return window.localStorage.getItem(key); } catch (e) { return null; }
      },
      setItem: function (key, val) {
        try { window.localStorage.setItem(key, val); } catch (e) {}
        if (window.CourseCloudSync && typeof window.CourseCloudSync.schedulePush === "function") {
          window.CourseCloudSync.schedulePush(key);
        }
      }
    };
  }

  var ICON_BACK = '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><line x1="19" y1="12" x2="5" y2="12"/><polyline points="12 19 5 12 12 5"/></svg>';
  var ICON_SUN = '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M4.93 19.07l1.41-1.41M17.66 6.34l1.41-1.41"/></svg>';
  var ICON_MOON = '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 12.79A9 9 0 1 1 11.21 3a7 7 0 0 0 9.79 9.79z"/></svg>';
  var ICON_PRINT = '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="6 9 6 2 18 2 18 9"/><path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2"/><rect x="6" y="14" width="12" height="8"/></svg>';

  function syncFaviconColor() {
    if (typeof document === "undefined" || !document.body || typeof window === "undefined" || !window.getComputedStyle) {
      return;
    }
    var link = document.querySelector('link[rel="icon"]');
    if (!link) return;
    var color = window.getComputedStyle(document.body).getPropertyValue("--accent-solid").trim();
    link.setAttribute("href", buildThemedFaviconHref(color));
  }

  function applyDarkMode(on) {
    if (document.body) {
      document.body.classList.toggle("dark-mode", on);
      syncFaviconColor();
    }
    var btn = document.getElementById("dark-mode-toggle");
    if (btn) {
      var label = on ? "Switch to light mode" : "Switch to dark mode";
      btn.innerHTML = on ? ICON_SUN : ICON_MOON;
      btn.setAttribute("aria-label", label);
      btn.setAttribute("title", label);
      btn.setAttribute("aria-pressed", on ? "true" : "false");
      btn.classList.toggle("is-active", on);
    }
  }

  function updateTopbarMastery(engine) {
    var mastered = engine.getMasteredFiles(85);
    document.querySelectorAll("nav.topbar a[data-nav-file]").forEach(function (a) {
      a.classList.toggle("is-mastered", !!mastered[a.getAttribute("data-nav-file")]);
    });
  }

  function createDarkModeButton(engine) {
    var darkBtn = document.createElement("button");
    darkBtn.type = "button";
    darkBtn.id = "dark-mode-toggle";
    darkBtn.className = "topbar-icon-btn";
    darkBtn.addEventListener("click", function () {
      var next = !document.body.classList.contains("dark-mode");
      applyDarkMode(next);
      engine.setDarkMode(next);
    });
    return darkBtn;
  }

  function mountTopbar(engine, file) {
    var navHost = document.querySelector("nav.topbar[data-topbar]");
    if (!navHost) return;

    var isDashboard = document.body && document.body.getAttribute("data-page") === "dashboard";
    if (isDashboard) {
      var dBrand = document.createElement("span");
      dBrand.className = "topbar-brand";
      dBrand.textContent = "3rd Year · Communication Department";

      var dNav = document.createElement("div");
      dNav.className = "topbar-nav";
      var dActions = document.createElement("div");
      dActions.className = "topbar-actions";

      var authHost = document.createElement("span");
      authHost.id = "cloud-auth-slot";
      authHost.className = "topbar-auth-slot";
      dActions.appendChild(authHost);

      dActions.appendChild(createDarkModeButton(engine));
      dNav.appendChild(dActions);

      navHost.innerHTML = "";
      navHost.appendChild(dBrand);
      navHost.appendChild(dNav);
      applyDarkMode(engine.getDarkMode());
      mountDashboardAuthUI(authHost);
      return;
    }

    var model = engine.buildTopbarModel(file);

    var leftWrap = document.createElement("div");
    leftWrap.className = "topbar-left";

    var backLink = document.createElement("a");
    backLink.className = "topbar-back topbar-icon-btn";
    backLink.href = model.dashboardHref || "index.html";
    backLink.setAttribute("aria-label", "Back to Main Dashboard");
    backLink.setAttribute("title", "Back to Main Dashboard");
    backLink.innerHTML = ICON_BACK;
    leftWrap.appendChild(backLink);

    var brand = document.createElement("span");
    brand.className = "topbar-brand";
    brand.textContent = model.brand;
    leftWrap.appendChild(brand);

    var linksWrap = document.createElement("div");
    linksWrap.className = "topbar-nav";

    if (model.hubLink) {
      var hubA = document.createElement("a");
      hubA.href = model.hubLink.href;
      hubA.textContent = "Hub";
      hubA.setAttribute("data-nav-file", model.hubLink.file);
      if (model.hubLink.isActive) hubA.classList.add("active");
      linksWrap.appendChild(hubA);
    }

    if (model.prev) {
      var prevA = document.createElement("a");
      prevA.href = model.prev.href;
      prevA.textContent = "← Prev";
      prevA.title = model.prev.label;
      linksWrap.appendChild(prevA);
    }

    if (model.next) {
      var nextA = document.createElement("a");
      nextA.href = model.next.href;
      nextA.textContent = "Next →";
      nextA.title = model.next.label;
      linksWrap.appendChild(nextA);
    }

    var subbarCtrl = createSubbarController(navHost, document);
    if (model.lessonDropdown && model.lessonDropdown.length) {
      linksWrap.appendChild(subbarCtrl.add("Lessons", "lessons", model.lessonDropdown).btn);
    }

    if (model.examDropdown && model.examDropdown.length) {
      linksWrap.appendChild(subbarCtrl.add("Exams", "exams", model.examDropdown).btn);
    }

    if (model.cheatSheetLink) {
      var csA = document.createElement("a");
      csA.href = model.cheatSheetLink.href;
      csA.textContent = model.cheatSheetLink.label || "Cheat Sheet";
      csA.setAttribute("data-nav-file", model.cheatSheetLink.file);
      if (model.cheatSheetLink.isActive) csA.classList.add("active");
      if (model.cheatSheetLink.isMastered) csA.classList.add("is-mastered");
      linksWrap.appendChild(csA);
    }

    var actionsWrap = document.createElement("div");
    actionsWrap.className = "topbar-actions";
    actionsWrap.appendChild(createDarkModeButton(engine));

    var printBtn = document.createElement("button");
    printBtn.type = "button";
    printBtn.className = "topbar-icon-btn";
    printBtn.setAttribute("aria-label", "Print page");
    printBtn.setAttribute("title", "Print page");
    printBtn.innerHTML = ICON_PRINT;
    printBtn.addEventListener("click", function () {
      window.print();
    });
    actionsWrap.appendChild(printBtn);

    linksWrap.appendChild(actionsWrap);

    navHost.innerHTML = "";
    navHost.appendChild(leftWrap);
    navHost.appendChild(linksWrap);
    subbarCtrl.mountSubbars();
    subbarCtrl.bindGlobalDismiss();

    applyDarkMode(engine.getDarkMode());
    updateTopbarMastery(engine);
    updateTopbarProgressBar(engine, file);
  }

  function initTopbarProgressObserver(nav, panel) {
    if (!panel || !nav || panel.dataset.topbarObserved === "1") return;
    panel.dataset.topbarObserved = "1";

    var getOffset = function () { return nav.offsetHeight || 56; };
    var setVisible = function (visible) {
      var bar = document.getElementById("topbar-progress");
      if (bar) bar.classList.toggle("is-visible", visible);
    };

    if (typeof IntersectionObserver !== "undefined") {
      var observer = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          setVisible(!entry.isIntersecting);
        });
      }, {
        rootMargin: "-" + getOffset() + "px 0px 0px 0px",
        threshold: 0
      });
      observer.observe(panel);
    } else {
      var onScroll = function () {
        setVisible(panel.getBoundingClientRect().bottom <= getOffset());
      };
      window.addEventListener("scroll", onScroll, { passive: true });
      onScroll();
    }
  }

  function updateTopbarProgressBar(engine, file) {
    var nav = document.querySelector("nav.topbar");
    if (!nav) return;

    var model = engine.buildTopbarProgressModel(file);
    var existing = document.getElementById("topbar-progress");
    if (!model) {
      if (existing && existing.parentNode) existing.parentNode.removeChild(existing);
      return;
    }

    var bar = existing;
    if (!bar) {
      bar = document.createElement("div");
      bar.id = "topbar-progress";
      bar.className = "topbar-progress no-print";
      bar.setAttribute("role", "progressbar");
      bar.setAttribute("aria-valuemin", "0");
      bar.setAttribute("aria-valuemax", "100");
      nav.appendChild(bar);
    }

    bar.setAttribute("aria-valuenow", String(model.pct));
    bar.setAttribute("aria-label", model.label);
    bar.title = model.label + ": " + model.summaryText;
    bar.innerHTML =
      '<div class="prog-fill-star" style="width:' + model.starPct.toFixed(1) + '%"></div>' +
      '<div class="prog-fill-reg" style="width:' + model.regPct.toFixed(1) + '%"></div>';

    var panel = document.getElementById("course-progress-panel");
    initTopbarProgressObserver(nav, panel);
  }

  function initNumericChecks(engine) {
    document.querySelectorAll("[data-num-check]").forEach(function (box) {
      var input = box.querySelector("input");
      var btn = box.querySelector("button.num-btn");
      if (!btn) {
        btn = document.createElement("button");
        btn.type = "button";
        btn.className = "btn sm num-btn";
        btn.textContent = "Check";
        box.appendChild(btn);
      }
      var fb = box.querySelector(".num-feedback");
      if (!fb) {
        fb = document.createElement("span");
        fb.className = "num-feedback";
        box.appendChild(fb);
      }

      var expected = parseFloat(box.getAttribute("data-answer"));
      var tolPct = parseFloat(box.getAttribute("data-tol") || "2");
      var unit = box.getAttribute("data-unit") || "";

      function check() {
        var res = engine.gradeNumeric(input ? input.value : "", expected, tolPct, unit);
        fb.textContent = res.message;
        fb.className = res.ok ? "num-feedback ok" : "num-feedback err";
        box.setAttribute("data-num-ok", res.ok ? "true" : "false");

        var card = box.closest ? box.closest("article.card") : null;
        if (card) {
          var boxes = card.querySelectorAll("[data-num-check]");
          var allOk = boxes.length > 0;
          for (var i = 0; i < boxes.length; i++) {
            if (boxes[i].getAttribute("data-num-ok") !== "true") {
              allOk = false;
              break;
            }
          }
          var toggle = card.querySelector(".solved-toggle");
          if (toggle && !card.classList.contains("is-solved")) {
            toggle.classList.toggle("is-ready-to-solve", allOk);
            var span = toggle.querySelector("span");
            if (span) span.textContent = allOk ? "Mark Solved!" : "Done";
          }
        }
      }

      btn.addEventListener("click", check);
      if (input) {
        input.addEventListener("keydown", function (e) {
          if (e.key === "Enter") check();
        });
      }
    });
  }

  function initSteps() {
    document.querySelectorAll("[data-steps]").forEach(function (wrap) {
      var items = wrap.querySelectorAll(".step-item");
      var controls = wrap.querySelector(".steps-controls");
      if (!controls) {
        controls = document.createElement("div");
        controls.className = "steps-controls";
        controls.innerHTML =
          '<button type="button" class="btn sm step-next">Show Next Step</button>' +
          '<button type="button" class="btn sm secondary step-all">Reveal All</button>' +
          '<button type="button" class="btn sm secondary step-reset">Reset</button>';
        wrap.insertBefore(controls, wrap.firstChild);
      }
      var nextBtn = controls.querySelector(".step-next");
      var allBtn = controls.querySelector(".step-all");
      var resetBtn = controls.querySelector(".step-reset");
      var shown = 0;

      function sync() {
        items.forEach(function (el, i) {
          el.classList.toggle("is-shown", i < shown);
        });
        if (nextBtn) {
          nextBtn.disabled = shown >= items.length;
          nextBtn.textContent = shown >= items.length
            ? "All Steps Shown"
            : "Show Next Step (" + shown + "/" + items.length + ")";
        }
      }

      if (nextBtn) {
        nextBtn.addEventListener("click", function () {
          if (shown < items.length) {
            shown += 1;
            sync();
          }
        });
      }
      if (allBtn) {
        allBtn.addEventListener("click", function () {
          shown = items.length;
          sync();
        });
      }
      if (resetBtn) {
        resetBtn.addEventListener("click", function () {
          shown = 0;
          sync();
        });
      }

      sync();
    });
  }

  function updatePageTocSolved(engine, file) {
    var examToc = document.querySelector(".exam-toc");
    var lessonMeta = engine.findLessonMeta(file);
    if (!examToc || !lessonMeta) return;
    var st = engine.loadLessonState(file);
    var solvedSet = {};
    (st.solvedIds || []).forEach(function (id) { solvedSet[id] = true; });
    examToc.querySelectorAll("a[data-card-idx]").forEach(function (a) {
      a.classList.toggle("is-solved", !!solvedSet[a.getAttribute("data-card-idx")]);
    });
  }

  function renderProgressPanel(engine, file) {
    var hero = document.querySelector("header.hero");
    if (!hero) return;
    var panel = document.getElementById("course-progress-panel");
    if (!panel) {
      panel = document.createElement("div");
      panel.id = "course-progress-panel";
      panel.className = "progress-panel no-print";
      hero.parentNode.insertBefore(panel, hero.nextSibling);
    } else {
      panel.classList.add("progress-panel");
    }

    var bars = engine.buildProgressPanelModel(file);
    panel.innerHTML = bars.map(function (b) {
      var trackHtml = b.trackType === "dual"
        ? '<div class="prog-fill-star" style="width:' + b.starPct.toFixed(1) + '%"></div>' +
          '<div class="prog-fill-reg" style="width:' + b.regPct.toFixed(1) + '%"></div>'
        : '<div class="prog-fill ' + b.fillClass + '" style="width:' + b.pct + '%"></div>';
      return '<div class="prog-row" data-prog="' + b.id + '">' +
        '<div class="prog-head"><span class="prog-label">' + b.label + '</span>' +
        '<span class="prog-val">' + b.summaryText + '</span></div>' +
        '<div class="prog-track">' + trackHtml + '</div>' +
      '</div>';
    }).join("");

    updateTopbarMastery(engine);
    updateTopbarProgressBar(engine, file);
  }

  function initExamTimer(engine, file) {
    var meta = engine.findLessonMeta(file);
    if (!meta || !meta.isExam || !meta.durationMinutes) return;

    // Inject per-question pacing badges
    document.querySelectorAll("article.card[data-marks]").forEach(function (card) {
      var mRow = card.querySelector(".meta-row");
      if (!mRow || mRow.querySelector(".badge.pace")) return;
      var mins = engine.computeQuestionPacingMinutes(file, card.getAttribute("data-marks"));
      if (!mins) return;
      var pace = document.createElement("span");
      pace.className = "badge pace";
      pace.textContent = "≈ " + mins + " min";
      var solvedToggle = mRow.querySelector(".solved-toggle");
      if (solvedToggle) mRow.insertBefore(pace, solvedToggle); else mRow.appendChild(pace);
    });

    if (document.getElementById("exam-timer-bar")) return;
    var bar = document.createElement("div");
    bar.id = "exam-timer-bar";
    bar.className = "exam-timer no-print";
    bar.innerHTML =
      '<div class="exam-timer-left">' +
        '<span class="exam-timer-label">Exam Timer</span>' +
        '<span class="exam-timer-time" id="exam-timer-readout">00:00:00</span>' +
      '</div>' +
      '<div class="exam-timer-actions">' +
        '<button type="button" class="btn sm" id="exam-timer-toggle">Start</button>' +
        '<button type="button" class="btn sm secondary" id="exam-timer-reset">Reset</button>' +
      '</div>';

    var anchorEl = document.getElementById("course-progress-panel") || document.querySelector("header.hero");
    if (anchorEl && anchorEl.parentNode) {
      anchorEl.parentNode.insertBefore(bar, anchorEl.nextSibling);
    }

    var readout = bar.querySelector("#exam-timer-readout");
    var toggleBtn = bar.querySelector("#exam-timer-toggle");
    var resetBtn = bar.querySelector("#exam-timer-reset");
    var state = engine.loadExamTimer(file);
    var intervalId = null;

    function sync() {
      var rem = engine.computeRemainingSeconds(state, Date.now());
      readout.textContent = engine.formatCountdown(rem);
      readout.classList.toggle("is-low", rem > 0 && rem <= 15 * 60);
      toggleBtn.textContent = state.running ? "Pause" : (rem === 0 ? "Done" : "Start");
      toggleBtn.disabled = rem === 0 && !state.running;
      if (rem === 0 && state.running) {
        state.running = false;
        state.remainingSec = 0;
        engine.saveExamTimer(file, state);
        stopTick();
      }
    }

    function startTick() {
      if (intervalId) return;
      intervalId = window.setInterval(sync, 1000);
    }

    function stopTick() {
      if (!intervalId) return;
      window.clearInterval(intervalId);
      intervalId = null;
    }

    toggleBtn.addEventListener("click", function () {
      var now = Date.now();
      if (state.running) {
        state.remainingSec = engine.computeRemainingSeconds(state, now);
        state.running = false;
        state.updatedAt = now;
        stopTick();
      } else {
        var rem = engine.computeRemainingSeconds(state, now);
        if (rem <= 0) return;
        state.remainingSec = rem;
        state.running = true;
        state.updatedAt = now;
        startTick();
      }
      engine.saveExamTimer(file, state);
      sync();
    });

    resetBtn.addEventListener("click", function () {
      stopTick();
      state = engine.resetExamTimer(file);
      sync();
    });

    if (state.running) startTick();
    sync();
  }

  function extractCardSpecs() {
    var cards = document.querySelectorAll("article.card");
    var specs = [];
    cards.forEach(function (card, idx) {
      if (!card.id) card.id = "drill-" + (idx + 1);
      specs.push({
        id: String(idx),
        isStar: card.getAttribute("data-star") === "true",
        marks: parseFloat(card.getAttribute("data-marks") || "0") || 0,
        anchor: card.id,
        label: card.getAttribute("data-q") || ""
      });
    });
    return { cards: cards, specs: specs };
  }

  function initSolvedCheckboxes(engine, file, cardData) {
    var cards = cardData.cards;
    var cardSpecs = cardData.specs;
    if (!cards.length) return;

    var saved = engine.loadLessonState(file, window.location.pathname);
    var stateMap = {};
    (saved.solvedIds || []).forEach(function (id) {
      stateMap[id] = true;
    });

    engine.saveLessonState(file, cardSpecs, stateMap);

    cards.forEach(function (card, idx) {
      var meta = card.querySelector(".meta-row");
      if (!meta) return;

      if (!meta.querySelector("[data-drill-type]")) {
        var typeBadge = document.createElement("span");
        typeBadge.className = "badge p1";
        typeBadge.setAttribute("data-drill-type", "1");
        typeBadge.textContent = engine.classifyDrillType({
          hasRecall: !!card.querySelector("[data-recall]"),
          hasNumeric: !!card.querySelector("[data-num-check]")
        });
        if (meta.firstElementChild) {
          meta.insertBefore(typeBadge, meta.firstElementChild.nextSibling);
        } else {
          meta.appendChild(typeBadge);
        }
      }

      var id = String(idx);
      var label = document.createElement("label");
      label.className = "solved-toggle";
      label.title = "Mark this question as solved";

      var cb = document.createElement("input");
      cb.type = "checkbox";
      cb.setAttribute("aria-label", "Mark question as solved");
      cb.checked = !!stateMap[id];

      var text = document.createElement("span");
      text.textContent = cb.checked ? "Solved" : "Done";

      if (cb.checked) card.classList.add("is-solved");

      cb.addEventListener("change", function () {
        if (cb.checked) {
          stateMap[id] = true;
          card.classList.add("is-solved");
          label.classList.remove("is-ready-to-solve");
          text.textContent = "Solved";
        } else {
          delete stateMap[id];
          card.classList.remove("is-solved");
          text.textContent = "Done";
        }
        engine.saveLessonState(file, cardSpecs, stateMap);
        renderProgressPanel(engine, file);
        updatePageTocSolved(engine, file);
      });

      label.appendChild(cb);
      label.appendChild(text);
      meta.appendChild(label);
    });
  }

  function initFlashcards(engine, file) {
    document.querySelectorAll("[data-flashcards]").forEach(function (deck) {
      var cards = deck.querySelectorAll(".fc-card");
      var statusEl = deck.querySelector(".fc-status");
      var missedBtn = deck.querySelector(".fc-filter-missed");
      var resetBtn = deck.querySelector(".fc-reset");
      var groups = Array.prototype.slice.call(deck.querySelectorAll(".fc-group[data-chapter]"));
      var activeChapter = "all";
      var filterMissed = false;
      var filterStarred = false;
      var cardSpecs = [];
      cards.forEach(function (card) {
        var group = card.closest ? card.closest(".fc-group[data-chapter]") : null;
        cardSpecs.push({
          id: card.getAttribute("data-fc-id") || "",
          chapter: group ? group.getAttribute("data-chapter") : "",
          isStar: card.getAttribute("data-star") === "true"
        });
      });
      var starCount = deck.querySelectorAll('.fc-card[data-star="true"]').length;
      var starBtn = null;
      if (starCount > 0) {
        var ctrl = deck.querySelector(".fc-controls");
        if (ctrl && !ctrl.querySelector(".fc-filter-star")) {
          starBtn = document.createElement("button");
          starBtn.type = "button";
          starBtn.className = "btn sm secondary fc-filter-star";
          starBtn.textContent = "★ Starred Only (" + starCount + ")";
          starBtn.addEventListener("click", function () {
            filterStarred = !filterStarred;
            starBtn.classList.toggle("is-active", filterStarred);
            starBtn.textContent = filterStarred ? "Show All Cards" : "★ Starred Only (" + starCount + ")";
            updateStatus();
          });
          if (missedBtn) ctrl.insertBefore(starBtn, missedBtn); else ctrl.appendChild(starBtn);
        }
      }
      var fcState = engine.loadFlashcardState();
      var chapterButtons = [];

      if (groups.length > 0 && !deck.querySelector(".fc-chapter-tabs")) {
        var controls = deck.querySelector(".fc-controls");
        var tabs = document.createElement("div");
        tabs.className = "fc-chapter-tabs";

        function makeTab(chKey, label) {
          var b = document.createElement("button");
          b.type = "button";
          b.className = "fc-tab" + (chKey === "all" ? " is-active" : "");
          b.textContent = label;
          b.setAttribute("data-chapter-tab", chKey);
          b.addEventListener("click", function () {
            activeChapter = chKey;
            chapterButtons.forEach(function (btn) {
              btn.classList.toggle("is-active", btn.getAttribute("data-chapter-tab") === activeChapter);
            });
            updateStatus();
          });
          chapterButtons.push(b);
          tabs.appendChild(b);
        }

        makeTab("all", "All (" + cards.length + ")");
        groups.forEach(function (g) {
          var gCount = g.querySelectorAll(".fc-card").length;
          makeTab(g.getAttribute("data-chapter"), g.getAttribute("data-chapter-label") + " (" + gCount + ")");
        });

        if (controls && controls.parentNode) {
          controls.parentNode.insertBefore(tabs, controls.nextSibling);
        } else {
          deck.insertBefore(tabs, deck.firstChild);
        }
      }

      cards.forEach(function (card) {
        if (card.getAttribute("data-star") === "true") {
          var front = card.querySelector(".fc-front");
          if (front && !front.querySelector(".fc-star-pill")) {
            var sp = document.createElement("span");
            sp.className = "fc-star-pill";
            sp.textContent = "★ 2×";
            front.appendChild(sp);
          }
        }
        if (!card.querySelector(".fc-hint")) {
          var hint = document.createElement("div");
          hint.className = "fc-hint";
          hint.textContent = "Click to reveal";
          var back = card.querySelector(".fc-back");
          if (back) card.insertBefore(hint, back); else card.appendChild(hint);
        }
        if (!card.querySelector(".fc-actions")) {
          var actions = document.createElement("div");
          actions.className = "fc-actions";
          actions.innerHTML =
            '<button type="button" class="btn sm fc-got">Got It</button>' +
            '<button type="button" class="btn sm amber fc-miss">Missed It</button>';
          card.appendChild(actions);
        }
      });

      cards.forEach(function (card) {
        var id = card.getAttribute("data-fc-id");
        if (!id) return;
        if (fcState[id] === "got") card.classList.add("is-got");
        if (fcState[id] === "missed") card.classList.add("is-missed");
      });

      function updateStatus() {
        var evalRes = engine.evaluateFlashcardDeck(cardSpecs, engine.loadFlashcardState(), {
          chapter: activeChapter,
          missedOnly: filterMissed,
          starredOnly: filterStarred
        });
        cards.forEach(function (c) {
          var cid = c.getAttribute("data-fc-id") || "";
          c.classList.toggle("is-hidden", !evalRes.visibleIds[cid]);
        });
        groups.forEach(function (g) {
          var ch = g.getAttribute("data-chapter");
          g.style.display = evalRes.visibleChapters[ch] ? "" : "none";
        });
        if (statusEl) {
          statusEl.textContent = "Got: " + evalRes.got + " | Missed: " + evalRes.missed + " / " + evalRes.total;
        }
        if (missedBtn) {
          missedBtn.classList.toggle("is-active", filterMissed);
          missedBtn.textContent = filterMissed ? "Show All Cards" : "Drill Missed Only (" + evalRes.missed + ")";
        }
        renderProgressPanel(engine, file);
      }

      cards.forEach(function (card) {
        card.addEventListener("click", function (e) {
          if (e.target.closest(".fc-actions")) return;
          card.classList.toggle("is-flipped");
        });
        var gotBtn = card.querySelector(".fc-got");
        var missBtn = card.querySelector(".fc-miss");
        var id = card.getAttribute("data-fc-id");
        if (gotBtn) {
          gotBtn.addEventListener("click", function (e) {
            e.stopPropagation();
            var next = engine.toggleFlashcardState(id, "got");
            card.classList.toggle("is-got", next === "got");
            card.classList.remove("is-missed");
            updateStatus();
          });
        }
        if (missBtn) {
          missBtn.addEventListener("click", function (e) {
            e.stopPropagation();
            var next = engine.toggleFlashcardState(id, "missed");
            card.classList.toggle("is-missed", next === "missed");
            card.classList.remove("is-got");
            updateStatus();
          });
        }
      });

      if (missedBtn) {
        missedBtn.addEventListener("click", function () {
          filterMissed = !filterMissed;
          updateStatus();
        });
      }

      if (resetBtn) {
        resetBtn.addEventListener("click", function () {
          filterMissed = false;
          filterStarred = false;
          if (starBtn) {
            starBtn.classList.remove("is-active");
            starBtn.textContent = "★ Starred Only (" + starCount + ")";
          }
          if (missedBtn) missedBtn.classList.remove("is-active");
          activeChapter = "all";
          chapterButtons.forEach(function (btn) {
            btn.classList.toggle("is-active", btn.getAttribute("data-chapter-tab") === "all");
          });
          engine.resetFlashcardState();
          cards.forEach(function (c) {
            c.classList.remove("is-flipped", "is-got", "is-missed", "is-hidden");
          });
          updateStatus();
        });
      }

      updateStatus();
    });
  }

  function mountPageToc(engine, file, cardData) {
    var lessonMeta = engine.findLessonMeta(file);
    if (!lessonMeta) return;
    if (document.querySelector(".exam-toc")) return;

    var sections = [];
    document.querySelectorAll("section[id]").forEach(function (sec) {
      var h2 = sec.querySelector("h2");
      sections.push({ id: sec.id, title: h2 ? h2.textContent : sec.id });
    });

    var saved = engine.loadLessonState(file);
    var solvedSet = {};
    (saved.solvedIds || []).forEach(function (id) { solvedSet[id] = true; });

    var items = engine.buildPageTocModel(file, sections, cardData.specs, solvedSet);
    if (!items.length) return;

    var bar = document.createElement("div");
    bar.className = "topbar-drills exam-toc no-print";
    bar.setAttribute("role", "navigation");
    bar.setAttribute("aria-label", lessonMeta.isExam ? "Exam questions" : "Lesson drills");

    items.forEach(function (it) {
      var a = document.createElement("a");
      a.href = "#" + it.anchor;
      a.textContent = it.label;
      if (it.kind === "card") {
        a.setAttribute("data-card-idx", it.id);
        if (it.isSolved) a.classList.add("is-solved");
      }
      bar.appendChild(a);
    });

    var topbar = document.querySelector("nav.topbar");
    if (topbar) {
      var prog = document.getElementById("topbar-progress");
      if (prog && prog.parentNode === topbar) {
        topbar.insertBefore(bar, prog);
      } else {
        topbar.appendChild(bar);
      }
    } else {
      var anchorEl = document.getElementById("course-progress-panel") || document.querySelector("header.hero");
      if (anchorEl && anchorEl.parentNode) {
        anchorEl.parentNode.insertBefore(bar, anchorEl.nextSibling);
      }
    }
  }

  function initCapacitorSim(engine) {
    var connBtn = document.getElementById("sim-conn");
    var discBtn = document.getElementById("sim-disc");
    var actionSel = document.getElementById("sim-action");
    var tilesEl = document.getElementById("sim-tiles");
    var noteEl = document.getElementById("sim-note");
    if (!connBtn || !discBtn || !actionSel || !tilesEl || !noteEl) return;

    var scenarios = {
      pull12: {
        epsRatio: 1 / 12,
        dRatio: 1,
        connNote: "Battery keeps V₀ constant, so E = V₀/d stays fixed. Missing charge flows back into the battery; missing energy returns to the battery + mechanical pull work.",
        discNote: "Charge Q is trapped, so D = Q/A stays fixed. Removing the dielectric forces E, V₀, and W_E = Q²/(2C) UP by 12× (supplied by your mechanical pull work)."
      },
      sep10: {
        epsRatio: 1,
        dRatio: 10,
        connNote: "Exact setup of Sheet 6 Problem 2! V₀ stays fixed; every other quantity drops by a factor of 10.",
        discNote: "Parallel-plate field E = ρ_s/ε₀ is independent of d! With Q fixed, E and D stay constant while V₀ and W_E increase 10×."
      },
      ins4: {
        epsRatio: 4,
        dRatio: 1,
        connNote: "Battery supplies extra charge (4×) to keep V₀ fixed, increasing stored energy 4×.",
        discNote: "Trapped Q keeps D fixed, so E, V₀, and W_E all drop by a factor of 4 (field pulls the dielectric in)."
      },
      halve: {
        epsRatio: 1,
        dRatio: 0.5,
        connNote: "Halving d doubles C, which doubles E, D, Q, and W_E while V₀ stays clamped.",
        discNote: "With Q trapped, E and D remain unchanged while V₀ and W_E drop in half."
      }
    };

    var connected = true;
    function render() {
      var sc = scenarios[actionSel.value];
      if (!sc) return;
      var tiles = engine.simulateCapacitorChange(connected, sc.epsRatio, sc.dRatio);
      tilesEl.innerHTML = tiles.map(function (t) {
        return '<div class="sim-tile ' + t.cls + '"><div class="sym">' + t.sym +
               '</div><div class="val">' + t.val + '</div></div>';
      }).join("");
      noteEl.textContent = connected ? sc.connNote : sc.discNote;
    }

    connBtn.addEventListener("click", function () {
      connected = true;
      connBtn.classList.add("is-selected");
      discBtn.classList.remove("is-selected");
      render();
    });
    discBtn.addEventListener("click", function () {
      connected = false;
      discBtn.classList.add("is-selected");
      connBtn.classList.remove("is-selected");
      render();
    });
    actionSel.addEventListener("change", render);
    render();
  }

  function mountLessonRefs(engine, file) {
    document.querySelectorAll("article.card[data-refs]").forEach(function (card) {
      var meta = card.querySelector(".meta-row");
      if (!meta || meta.querySelector(".ref-link")) return;
      var refs = engine.resolveLessonRefs(card.getAttribute("data-refs"), file);
      var solvedToggle = meta.querySelector(".solved-toggle");
      refs.forEach(function (r) {
        var a = document.createElement("a");
        a.className = "badge ref-link";
        a.href = r.href;
        a.textContent = "Review: " + r.label;
        if (solvedToggle) {
          meta.insertBefore(a, solvedToggle);
        } else {
          meta.appendChild(a);
        }
      });
    });
  }

  function mountLessonFooter(engine, file) {
    if (document.querySelector(".lesson-pager")) return;
    var main = document.querySelector("main.page");
    if (!main) return;

    var adj = engine.getAdjacentPages(file);
    if (!adj.prev && !adj.next) return;

    var nav = document.createElement("nav");
    nav.className = "lesson-pager no-print";
    nav.setAttribute("aria-label", "Page navigation");

    if (adj.prev) {
      var prevA = document.createElement("a");
      prevA.className = "pager-link pager-prev";
      prevA.href = adj.prev.href;
      prevA.textContent = "← " + adj.prev.label;
      nav.appendChild(prevA);
    } else {
      nav.appendChild(document.createElement("span"));
    }

    if (adj.next) {
      var nextA = document.createElement("a");
      nextA.className = "pager-link pager-next";
      nextA.href = adj.next.href;
      nextA.textContent = adj.next.label + " →";
      nav.appendChild(nextA);
    }

    main.appendChild(nav);
  }

  function findCourseBySlug(slug) {
    for (var i = 0; i < COURSES_REGISTRY.length; i++) {
      if (COURSES_REGISTRY[i].slug === slug) return COURSES_REGISTRY[i];
    }
    return COURSE_TOPOLOGY;
  }

  function renderMainDashboard(container, model) {
    if (!container || !model) return;
    function renderActiveCard(c) {
      return '<a class="dash-card" data-course="' + c.slug + '" href="' + c.href + '">' +
        '<div class="dash-card-head">' +
          '<span class="dash-card-title">' + c.title + '</span>' +
          (c.code ? '<span class="badge">' + c.code + '</span>' : '') +
        '</div>' +
        '<div class="dash-card-sub">' + c.subtitle + '</div>' +
        '<div class="dash-stats">' +
          '<span>Lessons <strong>' + c.allLessonsPct + '%</strong></span>' +
          '<span>Revision <strong>' + c.revisionPct + '%</strong></span>' +
          '<span>Mastered <strong>' + c.masteredCount + '/' + c.totalMasterable + '</strong></span>' +
        '</div>' +
        '<div class="prog-track">' +
          '<div class="prog-fill prog-fill-all-lessons" style="width:' + c.allLessonsPct + '%"></div>' +
        '</div>' +
      '</a>';
    }

    function renderComingCard(c) {
      return '<div class="dash-card is-coming-soon" aria-disabled="true">' +
        '<div class="dash-card-head">' +
          '<span class="dash-card-title">' + c.title + '</span>' +
          '<span class="badge">Coming Soon</span>' +
        '</div>' +
        '<div class="dash-card-sub">' + c.subtitle + '</div>' +
      '</div>';
    }

    var batches = model.batches || [];
    container.innerHTML = batches.map(function (b) {
      return '<h2 class="hub-section-title">' + b.label + '</h2>' +
        '<div class="dash-grid">' +
          (b.active || []).map(renderActiveCard).join("") +
          (b.comingSoon || []).map(renderComingCard).join("") +
        '</div>';
    }).join("");
  }

  function mountDashboardAuthUI(host) {
    if (!host || !window.CourseCloudSync) return;

    function render(s) {
      host.innerHTML = "";
      if (!s || !s.available) {
        host.hidden = true;
        return;
      }
      host.hidden = false;

      if (!s.user) {
        var inBtn = document.createElement("button");
        inBtn.type = "button";
        inBtn.className = "topbar-auth-btn";
        inBtn.textContent = s.syncing ? "Syncing…" : "Sign in";
        inBtn.disabled = !s.ready;
        inBtn.setAttribute("title", "Sign in with Google to sync progress across devices");
        inBtn.addEventListener("click", function () {
          window.CourseCloudSync.signIn();
        });
        host.appendChild(inBtn);
        return;
      }

      var chip = document.createElement("span");
      chip.className = "topbar-auth-chip";
      chip.textContent = s.user.displayName || s.user.email || "Signed in";
      chip.setAttribute("title", s.user.email || "Synced with Google");
      host.appendChild(chip);

      var outBtn = document.createElement("button");
      outBtn.type = "button";
      outBtn.className = "topbar-auth-btn";
      outBtn.textContent = "Sign out";
      outBtn.setAttribute("title", "Sign out and clear local progress on this browser");
      outBtn.addEventListener("click", function () {
        window.CourseCloudSync.signOut();
      });
      host.appendChild(outBtn);
    }

    window.CourseCloudSync.onChange(render);
  }

  document.addEventListener("DOMContentLoaded", function () {
    var storage = createBrowserStorageAdapter();
    var isDashboard = document.body && document.body.getAttribute("data-page") === "dashboard";
    var courseSlug = document.body ? document.body.getAttribute("data-course") : "";
    var activeTopology = courseSlug ? findCourseBySlug(courseSlug) : COURSE_TOPOLOGY;
    var engine = createCourseEngine(storage, activeTopology);
    var file = currentFileName();
    mountTopbar(engine, file);
    if (isDashboard) {
      var dashHost = document.querySelector("[data-dashboard]");
      function redrawDashboard() {
        applyDarkMode(engine.getDarkMode());
        if (dashHost) {
          renderMainDashboard(dashHost, buildDashboardModel(storage, COURSES_REGISTRY));
        }
      }
      redrawDashboard();
      if (window.CourseCloudSync && typeof window.CourseCloudSync.setOnDataChanged === "function") {
        window.CourseCloudSync.setOnDataChanged(redrawDashboard);
      }
      return;
    }
    initNumericChecks(engine);
    initSteps();
    var cardData = extractCardSpecs();
    initSolvedCheckboxes(engine, file, cardData);
    renderProgressPanel(engine, file);
    initExamTimer(engine, file);
    mountPageToc(engine, file, cardData);
    mountLessonRefs(engine, file);
    mountLessonFooter(engine, file);
    initCapacitorSim(engine);
    initFlashcards(engine, file);
    renderHubDashboard(engine);
  });

  function renderHubDashboard(engine) {
    var host = document.getElementById("course-hub");
    if (!host) return;
    var hub = engine.buildHubModel();

    function renderCard(item) {
      var cls = "hub-card" + (item.isMastered ? " is-mastered" : "");
      var badge = item.isMastered
        ? '<span class="badge ok">Mastered</span>'
        : '<span class="badge">' + item.navLabel + '</span>';
      return '<a class="' + cls + '" href="' + item.href + '">' +
        '<div class="hub-card-head"><span class="hub-card-title">' + item.title + '</span>' + badge + '</div>' +
        '<div class="hub-card-sub">' + item.subtitle + '</div>' +
        '<div class="prog-track">' +
          '<div class="prog-fill-star" style="width:' + item.starPct.toFixed(1) + '%"></div>' +
          '<div class="prog-fill-reg" style="width:' + item.regPct.toFixed(1) + '%"></div>' +
        '</div>' +
        '<div class="hub-card-meta">' + item.pct + '% complete' +
          (item.starTotal > 0 ? ' · ★ ' + item.starEarned + '/' + item.starTotal + ' (2×)' : '') +
        '</div>' +
      '</a>';
    }

    var continueHtml = "";
    if (hub.nextRecommended) {
      var nr = hub.nextRecommended;
      continueHtml = '<a class="hub-continue" href="' + nr.href + '">' +
        '<div><div class="kicker">Continue Studying</div>' +
        '<div class="hub-continue-title">' + nr.navLabel + ' — ' + nr.title + '</div>' +
        '<div class="hub-card-sub">' + nr.subtitle + '</div></div>' +
        '<span class="btn">Open →</span>' +
      '</a>';
    }

    var coreHeading = hub.coreLessons.length >= 2
      ? "Core Lessons (" + hub.coreLessons[0].navLabel + "–" + hub.coreLessons[hub.coreLessons.length - 1].navLabel + ")"
      : "Core Lessons";

    host.innerHTML =
      continueHtml +
      '<h2 class="hub-section-title">' + coreHeading + '</h2>' +
      '<div class="hub-grid">' + hub.coreLessons.map(renderCard).join("") + '</div>' +
      '<h2 class="hub-section-title">Revision &amp; Timed Exams</h2>' +
      '<div class="hub-grid">' + hub.revisionItems.map(renderCard).join("") + '</div>';
  }
})(typeof window !== "undefined" ? window : globalThis);
