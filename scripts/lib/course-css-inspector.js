/* ==========================================================================
   Stylesheet Inspector — Lightweight CSS rule & custom-property seam
   Parses top-level CSS blocks (stripping comments) so tests assert resolved
   declarations and selector participation instead of brittle raw regexes.
   ========================================================================== */

"use strict";

function stripComments(css) {
  return String(css || "").replace(/\/\*[\s\S]*?\*\//g, "");
}

function normalizeSelector(selector) {
  return selector.trim().replace(/\s+/g, " ");
}

function parseRules(css) {
  const clean = stripComments(css);
  const rules = [];
  let i = 0;
  while (i < clean.length) {
    const open = clean.indexOf("{", i);
    if (open === -1) break;
    const rawHeader = clean.slice(i, open).trim();
    let depth = 1;
    let j = open + 1;
    while (j < clean.length && depth > 0) {
      if (clean[j] === "{") depth += 1;
      else if (clean[j] === "}") depth -= 1;
      j += 1;
    }
    const body = clean.slice(open + 1, j - 1);
    i = j;

    if (!rawHeader || rawHeader.startsWith("@")) continue;

    const selectors = rawHeader.split(",").map(normalizeSelector).filter(Boolean);
    const declarations = {};
    body.split(";").forEach((stmt) => {
      const colon = stmt.indexOf(":");
      if (colon === -1) return;
      const prop = stmt.slice(0, colon).trim().toLowerCase();
      const value = stmt.slice(colon + 1).trim();
      if (prop && value) declarations[prop] = value;
    });

    rules.push({ selectors, declarations });
  }
  return rules;
}

function resolveDeclarations(css, targetSelector) {
  const norm = normalizeSelector(targetSelector);
  const merged = {};
  for (const rule of parseRules(css)) {
    if (rule.selectors.includes(norm)) {
      Object.assign(merged, rule.declarations);
    }
  }
  return merged;
}

module.exports = {
  parseRules,
  resolveDeclarations
};
