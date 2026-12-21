"use strict";

const test = require("node:test");
const assert = require("node:assert/strict");
const {
  buildFractionSvg,
  splitIntoLines,
  formatStepItem,
} = require("../scripts/format-steps-svg.js");

test("buildFractionSvg renders accessible SVG with decoded entities and aria-label", () => {
  const svg = buildFractionSvg("C =", "&epsilon;A", "d", "= 10 pF");
  assert.ok(svg, "expected SVG output");
  assert.match(svg, /class="math-svg"/);
  assert.match(svg, /role="img"/);
  assert.match(svg, /aria-label="C = \(εA\)\/\(d\) = 10 pF"/);
  assert.ok(svg.includes("εA"));
  assert.ok(!svg.includes("&epsilon;"));
});

test("buildFractionSvg returns null for empty or overly long numerator/denominator", () => {
  assert.equal(buildFractionSvg("", "", "d", ""), null);
  assert.equal(buildFractionSvg("", "x".repeat(27), "d", ""), null);
});

test("splitIntoLines splits sentences while preserving abbreviations and table blocks", () => {
  const input =
    'Compute the field using Eq. 1.2 for the region. Then substitute the boundary condition; Verify units. <div class="table-scroll"><table><tr><td>a</td></tr></table></div>';
  const lines = splitIntoLines(input);
  assert.equal(lines.length, 4);
  assert.equal(lines[0], "Compute the field using Eq. 1.2 for the region.");
  assert.equal(lines[1], "Then substitute the boundary condition;");
  assert.equal(lines[2], "Verify units.");
  assert.equal(lines[3], '<div class="table-scroll"><table><tr><td>a</td></tr></table></div>');
});

test("formatStepItem wraps lines, preserves HTML entities, and avoids double-wrapping", () => {
  const raw =
    '<div class="step-item"><span class="step-label">Step 1</span> Substitute &epsilon; = 8.85 &times; 10<sup>-12</sup> F/m into the formula. <span class="math">E = V / d</span></div>';
  const out = formatStepItem(
    raw,
    "Step 1",
    ' Substitute &epsilon; = 8.85 &times; 10<sup>-12</sup> F/m into the formula. <span class="math">E = V / d</span>'
  );
  assert.match(out, /class="step-line"/);
  assert.match(out, /class="step-line step-eq"/);
  assert.ok(out.includes("&epsilon;"));
  assert.ok(out.includes("&times;"));
  assert.equal(formatStepItem(out, "Step 1", out), out);
});
