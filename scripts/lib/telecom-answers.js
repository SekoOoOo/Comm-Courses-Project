"use strict";

// One entry per card, in page order. A dash keeps the original calculation only.
const lessons = [
  "fading protection fdr duplex relay emissions",
  "noma irs ran lastMile spatial",
  "learning leastSquares neural equalizer power",
  "- - - distribution spc traffic",
  "scanning analog interlace -",
  "- - - middleware",
  "- - quantizers",
  "- - - -",
  "- -",
  "fdr duplex analog -",
  "interference access -",
  "planning estimation terms loss tv five",
  "systems forecast numbering switching six broadcast"
];

module.exports = lessons.map(line => line.split(" ").map(key => key === "-" ? null : key));
