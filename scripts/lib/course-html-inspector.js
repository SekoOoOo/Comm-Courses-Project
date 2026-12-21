"use strict";

function getAttr(tag, name) {
  const re = new RegExp(`\\b${name}="([^"]*)"`);
  const m = tag.match(re);
  return m ? m[1] : null;
}

function hasClass(tag, cls) {
  const val = getAttr(tag, "class");
  if (!val) return false;
  return val.split(/\s+/).includes(cls);
}

/**
 * Parses a course HTML document into a structured page model for verification.
 * @param {string} html
 */
function inspectCourseHtml(html) {
  const src = String(html || "");

  const bodyMatch = src.match(/<body\b[^>]*>/i);
  const bodyTag = bodyMatch ? bodyMatch[0] : "";
  const bodyCourse = bodyTag ? getAttr(bodyTag, "data-course") : null;
  const bodyPage = bodyTag ? getAttr(bodyTag, "data-page") : null;

  const assetHrefs = [];
  const externalUrls = [];
  for (const m of src.matchAll(/\b(?:href|src)="([^"]+)"/gi)) {
    const val = m[1];
    if (/^https?:\/\//i.test(val)) {
      externalUrls.push(val);
    } else if (/(?:^|\/)assets\//.test(val)) {
      assetHrefs.push(val);
    }
  }

  const panelMatch = src.match(/<[a-z0-9]+\b[^>]*\bid="course-progress-panel"[^>]*>/i);
  const progressPanel = {
    exists: Boolean(panelMatch),
    hasProgressPanelClass: panelMatch ? hasClass(panelMatch[0], "progress-panel") : false,
  };

  const cards = [];
  for (const m of src.matchAll(/<article\b[^>]*\bclass="[^"]*\bcard\b[^"]*"[^>]*>[\s\S]*?<\/article>/gi)) {
    const block = m[0];
    const openMatch = block.match(/<article\b[^>]*>/i);
    const tag = openMatch ? openMatch[0] : block;
    const cardMeta = block.match(/<div class="meta-row">([\s\S]*?)<\/div>/);
    const badges = cardMeta
      ? [...cardMeta[1].matchAll(/<span class="([^"]*badge[^"]*)">([\s\S]*?)<\/span>/g)].map((bm) => ({
          cls: bm[1].trim(),
          text: bm[2]
            .replace(/<[^>]+>/g, "")
            .replace(/&middot;/g, "·")
            .replace(/&times;/g, "×")
            .replace(/&#9733;/g, "★")
            .replace(/\s+/g, " ")
            .trim(),
        }))
      : null;

    const hasStepsContainer = /<div class="steps-container"[^>]*\bdata-steps\b/.test(block);
    const stepsContainer = block.match(
      /<div class="steps-container"[^>]*\bdata-steps\b[^>]*>([\s\S]*?)<\/div>\s*<\/article>/
    );
    const stepsSrc = stepsContainer ? stepsContainer[1] : block;
    const steps = hasStepsContainer
      ? stepsSrc.split(/<div class="step-item">/).slice(1)
      : [];

    cards.push({
      tag,
      html: block,
      recall: getAttr(block, "data-recall"),
      id: getAttr(tag, "id"),
      isStar: getAttr(tag, "data-star") === "true",
      dataQ: getAttr(tag, "data-q"),
      dataMarks: getAttr(tag, "data-marks"),
      dataRefs: getAttr(tag, "data-refs"),
      badges,
      hasStepsContainer,
      steps,
    });
  }

  const flashcards = [];
  for (const m of src.matchAll(/<div\b[^>]*\bclass="[^"]*\bfc-card\b[^"]*"[^>]*>/gi)) {
    const tag = m[0];
    const id = getAttr(tag, "data-fc-id");
    if (id !== null) {
      flashcards.push({
        id,
        isStar: getAttr(tag, "data-star") === "true",
      });
    }
  }

  const flashcardChapters = [];
  for (const m of src.matchAll(/<[a-z0-9]+\b[^>]*\bclass="[^"]*\bfc-group\b[^"]*"[^>]*>/gi)) {
    const ch = getAttr(m[0], "data-chapter");
    if (ch !== null) flashcardChapters.push(ch);
  }

  const hasPlaybook = /\bid="playbook"/.test(src);

  return {
    scripts: Array.from(src.matchAll(/<script\b[^>]*>/gi), m => getAttr(m[0], "src")),
    bodyCourse,
    bodyPage,
    assetHrefs,
    externalUrls,
    progressPanel,
    cards,
    flashcards,
    flashcardChapters,
    hasPlaybook,
  };
}

function validRecall(groups) {
  function masked(line) {
    if (typeof line !== "string") return false;
    const rest = line.replace(/\[([^\[\]]+)\]/g, (phrase, text) => text.trim() ? "" : phrase);
    return rest !== line && !/[\[\]\p{L}\p{N}]/u.test(rest);
  }
  return Array.isArray(groups) && groups.length > 0 && groups.every(group =>
    Array.isArray(group) && typeof group[0] === "string" && group[0].trim() &&
    Array.isArray(group[1]) && group[1].length > 0 && group[1].every(masked) &&
    (group[2] === undefined || typeof group[2] === "boolean")
  );
}

function inspectAnswers(page, expected, answers) {
  const issues = [];
  if (!expected || expected.length !== page.cards.length) return ["unexpected answer count"];
  if (expected.some(Boolean)) {
    const renderer = page.scripts.indexOf("../../../assets/written-recall.js");
    if (renderer < 0 || page.scripts.indexOf("../recall.js") <= renderer) {
      issues.push("missing or misordered recall scripts");
    }
  }
  page.cards.forEach((card, index) => {
    const key = expected[index] || null;
    if (key && !validRecall(answers[key])) {
      issues.push(`card #${index + 1}: missing or malformed recall answer ${key}`);
    }
    if (card.recall !== key) {
      issues.push(`card #${index + 1}: expected ${key || "no recall"}, found ${card.recall || "none"}`);
    }
  });
  return issues;
}

module.exports = { inspectCourseHtml, inspectAnswers };
