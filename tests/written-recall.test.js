"use strict";

const test = require("node:test");
const assert = require("node:assert/strict");
const { mount } = require("../assets/written-recall.js");

const { terms, interference } = require("../courses/telecommunication/recall.js");

// Minimal DOM for exercising the same click handlers used by the offline page.
function element(tag) {
  return {
    tag, children: [], classList: { toggle() {} },
    append(...children) { this.children.push(...children); },
    setAttribute(key, value) {
      this[key] = value;
      if (key === "aria-pressed") this.ariaPressed = value;
    },
    all(selector) {
      return this.children.filter(child => typeof child !== "string").flatMap(child => {
        const matches = selector === "[aria-pressed=false]" ? child.ariaPressed === "false"
          : selector.startsWith(".") ? child.className?.split(" ").includes(selector.slice(1))
          : child.tag === selector;
        return [...(matches ? [child] : []), ...child.all(selector)];
      });
    },
    querySelector(selector) { return this.all(selector)[0]; }
  };
}

function drill(groups) {
  const section = element("section");
  section.ownerDocument = { createElement: element };
  mount(section, groups);
  return section;
}

test("all four interference names start hidden and behave like inline phrases", () => {
  const page = drill(interference);
  const names = page.all("ul").slice(0, 4).map(group => group.querySelector(".tile"));
  assert.equal(names.length, 4);
  assert.ok(names.every(card => card.ariaPressed === "false" && card["aria-label"].startsWith("Hidden")));

  names[0].onclick();
  page.querySelector(".row").onclick({ target: names[0] });
  assert.equal(page.querySelector(".row").all(".tile")[1].ariaPressed, "false");
  assert.equal(names[0]["aria-label"], "Co-channel interference (CCI)");
  assert.ok(names.slice(1).every(card => card.ariaPressed === "false"));
});

test("abbreviation punctuation stays inside a phrase and sentence punctuation stays outside", () => {
  const row = drill([["Term", ["[No. 7], [cont.]."]]]).querySelector(".row");
  assert.deepEqual(row.all(".tile").map(card => card.textContent), ["No. 7", "cont."]);
  assert.deepEqual(row.querySelector("div").children.filter(c => typeof c === "string").join(""), ", .");
});

test("line toggle completes a partial answer and hides it again", () => {
  const page = drill(terms);
  const row = page.querySelector(".row");
  row.querySelector(".tile").onclick();
  assert.equal(page.querySelector("progress").value, 4);
  row.onclick({ target: row });
  assert.ok(row.all(".tile").every(card => card.ariaPressed === "true"));
  row.onclick({ target: row });
  assert.equal(page.querySelector("progress").value, 0);
});

test("reveal and hide all include headings and leave other drills untouched", () => {
  const page = drill(interference);
  const other = drill(terms);
  const progress = page.querySelector("progress");
  page.querySelector(".show").onclick();
  assert.equal(progress.value, progress.max);
  assert.equal(other.querySelector("progress").value, 0);
  page.querySelector(".hide").onclick();
  assert.equal(progress.value, 0);
});

const fs = require("node:fs");
const path = require("node:path");
const { inspectCourseHtml, inspectAnswers } = require("../scripts/lib/course-html-inspector.js");
const answers = require("../courses/telecommunication/recall.js");
const root = path.join(__dirname, "../courses/telecommunication/lessons");
const pages = fs.readdirSync(root).filter(f => f.endsWith(".html")).sort()
  .map(f => inspectCourseHtml(fs.readFileSync(path.join(root, f), "utf8")));

test("written questions offer recall without duplicate steps while calculations keep worked steps", () => {
  const expected = require("../scripts/lib/telecom-answers.js");
  assert.equal(pages.length, expected.length);
  pages.forEach((page, i) => {
    assert.deepEqual(inspectAnswers(page, expected[i], answers), [], "lesson " + (i+1));
    for (const card of page.cards.filter(c => c.recall)) {
      const view = drill(answers[card.recall]);
      assert.ok(view.all(".tile").length > 1);
      assert.equal(view.querySelector("progress").value, 0);
      const isMixed = /data-num-check/.test(card.html);
      if (!isMixed) {
        assert.equal(card.hasStepsContainer, false, `lesson ${i+1} recall=${card.recall} should not keep duplicate steps`);
      }
    }
  });
});

test("Telecom figures are traceable crops of supplied PDF pages", () => {
  const files = fs.readdirSync(root).filter(f => f.endsWith(".html"));
  const html = files.map(file => fs.readFileSync(path.join(root, file), "utf8")).join("");
  assert.doesNotMatch(html.match(/<svg\b/i)?.[0] || "", /svg/i);
  const crops = JSON.parse(fs.readFileSync(path.join(root, "../figures/crops.json"), "utf8"));
  for (const name of ["multipath", "irs", "neural", "interlacing", "middleware"]) {
    assert.ok(html.includes("../figures/" + name + ".png"));
  }
  for (const [name, crop] of Object.entries(crops)) {
    const source = path.join(__dirname, "../Sources/Telecommunication", crop.source);
    assert.ok(fs.existsSync(source), crop.source);
    assert.ok(crop.page > 0 && crop.box.length === 4);
    const png = fs.readFileSync(path.join(root, "../figures", name + ".png"));
    assert.equal(png.readUInt32BE(16), crop.box[2]);
    assert.equal(png.readUInt32BE(20), crop.box[3]);
  }
});
