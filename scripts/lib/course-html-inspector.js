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
  for (const m of src.matchAll(/<article\b[^>]*\bclass="[^"]*\bcard\b[^"]*"[^>]*>/gi)) {
    const tag = m[0];
    cards.push({
      tag,
      id: getAttr(tag, "id"),
      isStar: getAttr(tag, "data-star") === "true",
      dataQ: getAttr(tag, "data-q"),
      dataMarks: getAttr(tag, "data-marks"),
      dataRefs: getAttr(tag, "data-refs"),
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

module.exports = { inspectCourseHtml };
