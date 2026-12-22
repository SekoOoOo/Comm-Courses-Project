"use strict";

const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const {
  COURSES_REGISTRY,
  createSubbarController,
  buildThemedFaviconHref
} = require("../assets/drills.js");
const { resolveDeclarations } = require("../scripts/lib/course-css-inspector.js");

const CSS_PATH = path.resolve(__dirname, "../assets/course.css");

function createDomStub() {
  function makeEl(tag) {
    const classes = new Set();
    const attrs = {};
    const listeners = {};
    const children = [];
    const el = {
      tagName: tag.toUpperCase(),
      className: "",
      textContent: "",
      children,
      classList: {
        add: (...cs) => cs.forEach((c) => classes.add(c)),
        remove: (...cs) => cs.forEach((c) => classes.delete(c)),
        toggle: (c, force) => {
          const on = force === undefined ? !classes.has(c) : Boolean(force);
          if (on) classes.add(c); else classes.delete(c);
          return on;
        },
        contains: (c) => classes.has(c)
      },
      setAttribute: (k, v) => { attrs[k] = String(v); },
      getAttribute: (k) => (k in attrs ? attrs[k] : null),
      appendChild: (child) => { children.push(child); return child; },
      contains: (target) => target === el || children.some((c) => c.contains && c.contains(target)),
      addEventListener: (ev, fn) => { (listeners[ev] = listeners[ev] || []).push(fn); },
      dispatch: (ev, payload = {}) => {
        (listeners[ev] || []).forEach((fn) => fn(payload));
      }
    };
    return el;
  }
  const docListeners = {};
  const doc = {
    createElement: (tag) => makeEl(tag),
    addEventListener: (ev, fn) => { (docListeners[ev] = docListeners[ev] || []).push(fn); },
    dispatch: (ev, payload = {}) => {
      (docListeners[ev] || []).forEach((fn) => fn(payload));
    }
  };
  return { doc, makeEl };
}

test("topbar buttons share 34px pill height and back button is a 34px circle", () => {
  const css = fs.readFileSync(CSS_PATH, "utf8");

  const navBtn = resolveDeclarations(css, ".topbar-nav a");
  assert.equal(navBtn.height, "34px");
  assert.equal(navBtn["border-radius"], "999px");

  const navButton = resolveDeclarations(css, ".topbar-nav button");
  assert.equal(navButton.height, "34px");
  assert.equal(navButton["border-radius"], "999px");

  const back = resolveDeclarations(css, ".topbar-back");
  assert.equal(back.width, "34px");
  assert.equal(back.height, "34px");
  assert.equal(back["border-radius"], "50%");
});

test("theme tokens keep Fields Theory default and apply PO1 palette to Telecommunication", () => {
  const css = fs.readFileSync(CSS_PATH, "utf8");

  const root = resolveDeclarations(css, ":root");
  assert.equal(root["--navy"], "#1e3a8a");
  assert.equal(root["--amber-border"], "#d97706");
  assert.equal(root["--topbar-bg"], "#1e3a8a");

  const dark = resolveDeclarations(css, "body.dark-mode");
  assert.equal(dark["--topbar-bg"], "#0d1320");
  assert.equal(dark["--topbar-ctrl-hover-bg"], "#2563eb");
  assert.equal(dark["--topbar-ctrl-hover-fg"], "#ffffff");

  const tcLight = resolveDeclarations(css, 'body[data-course="telecommunication"]');
  assert.equal(tcLight["--navy"], "#4c1d95");
  assert.equal(tcLight["--amber-border"], "#ea580c");
  assert.equal(tcLight["--bg"], "#fcfbfe");
  assert.equal(tcLight["--topbar-bg"], "#4c1d95");

  const tcDark = resolveDeclarations(css, 'body.dark-mode[data-course="telecommunication"]');
  assert.equal(tcDark["--navy"], "#c4b5fd");
  assert.equal(tcDark["--amber-border"], "#f97316");
  assert.equal(tcDark["--bg"], "#120f1d");
  assert.equal(tcDark["--topbar-bg"], "#231247");
  assert.equal(tcDark["--topbar-ctrl-hover-bg"], "#7c3aed");
  assert.equal(tcDark["--topbar-ctrl-hover-fg"], "#ffffff");
});

test("all topbar controls, subbars, drills, and back arrow share hover token seam", () => {
  const css = fs.readFileSync(CSS_PATH, "utf8");

  for (const sel of [
    ".topbar-back:hover",
    ".topbar-nav a:hover",
    ".topbar-nav button:hover",
    ".topbar-nav a.active",
    ".topbar-subbar a:hover",
    ".topbar-subbar a.is-active",
    ".topbar-drills a:hover",
    ".topbar-drills a:active"
  ]) {
    const decl = resolveDeclarations(css, sel);
    assert.equal(decl.background, "var(--topbar-ctrl-hover-bg)", `Expected hover bg token on ${sel}`);
    assert.equal(decl.color, "var(--topbar-ctrl-hover-fg)", `Expected hover fg token on ${sel}`);
    assert.equal(decl["border-color"], "var(--topbar-ctrl-hover-border)", `Expected hover border token on ${sel}`);
  }

  assert.equal(Object.keys(resolveDeclarations(css, ".topbar-dropdown-menu")).length, 0);
  assert.equal(resolveDeclarations(css, ".topbar-subbar").flex, "0 0 100%");
  assert.equal(resolveDeclarations(css, ".topbar-subbar")["justify-content"], "center");
  assert.equal(resolveDeclarations(css, ".topbar-drills").flex, "0 0 100%");
  assert.equal(resolveDeclarations(css, ".topbar-subbar a")["border-radius"], "5px");
  assert.equal(resolveDeclarations(css, ".topbar-drills a")["border-radius"], "5px");
});

test("createSubbarController manages mutually exclusive drawers, Escape, and outside click", () => {
  const { doc, makeEl } = createDomStub();
  const navHost = makeEl("nav");
  const ctrl = createSubbarController(navHost, doc);

  const lessons = ctrl.add("Lessons", "lessons", [
    { href: "l1.html", file: "l1.html", label: "L1", isActive: true }
  ]);
  const exams = ctrl.add("Exams", "exams", [
    { href: "e1.html", file: "e1.html", label: "E1", isMastered: true }
  ]);
  navHost.appendChild(lessons.btn);
  navHost.appendChild(exams.btn);
  ctrl.mountSubbars();
  ctrl.bindGlobalDismiss();

  assert.equal(lessons.btn.className, "topbar-subbar-btn");
  assert.equal(lessons.btn.getAttribute("aria-expanded"), "false");

  lessons.btn.dispatch("click", { stopPropagation() {} });
  assert.equal(lessons.subbar.classList.contains("is-open"), true);
  assert.equal(lessons.btn.getAttribute("aria-expanded"), "true");
  assert.equal(navHost.classList.contains("has-open-subbar"), true);

  exams.btn.dispatch("click", { stopPropagation() {} });
  assert.equal(lessons.subbar.classList.contains("is-open"), false);
  assert.equal(exams.subbar.classList.contains("is-open"), true);
  assert.equal(navHost.classList.contains("has-open-subbar"), true);

  doc.dispatch("keydown", { key: "Escape" });
  assert.equal(exams.subbar.classList.contains("is-open"), false);
  assert.equal(navHost.classList.contains("has-open-subbar"), false);

  lessons.btn.dispatch("click", { stopPropagation() {} });
  doc.dispatch("click", { target: makeEl("div") });
  assert.equal(lessons.subbar.classList.contains("is-open"), false);
  assert.equal(navHost.classList.contains("has-open-subbar"), false);
});

test("dark-mode secondary buttons use theme tokens instead of hardcoded slate blue", () => {
  const css = fs.readFileSync(CSS_PATH, "utf8");

  const sec = resolveDeclarations(css, "body.dark-mode .btn.secondary");
  assert.equal(sec.background, "var(--surface-alt)");
  assert.equal(sec["border-color"], "var(--border)");

  const secHover = resolveDeclarations(css, "body.dark-mode .btn.secondary:hover");
  assert.equal(secHover.background, "var(--toc-hover)");
  assert.equal(secHover.color, "var(--ink)");
});

test("buildThemedFaviconHref sets stroke to active theme color and falls back cleanly", () => {
  const telecomHref = buildThemedFaviconHref("#4c1d95");
  assert.ok(telecomHref.startsWith("data:image/svg+xml,"));
  assert.ok(decodeURIComponent(telecomHref).includes('stroke="#4c1d95"'));

  const dashHref = buildThemedFaviconHref("#3f3f46");
  assert.ok(decodeURIComponent(dashHref).includes('stroke="#3f3f46"'));

  const fallbackHref = buildThemedFaviconHref("");
  assert.ok(decodeURIComponent(fallbackHref).includes('stroke="#3b82f6"'));
});

test("CSS prevents badge wrapping, dim dark cards, and orphan hub slots; footer clarifies sync", () => {
  const css = fs.readFileSync(CSS_PATH, "utf8");
  assert.equal(resolveDeclarations(css, ".badge")["white-space"], "nowrap");
  const darkSoon = resolveDeclarations(css, "body.dark-mode .dash-card.is-coming-soon");
  assert.ok(Number(darkSoon.opacity) >= 0.8, `Expected dark-mode coming-soon opacity >= 0.8, got ${darkSoon.opacity}`);
  assert.match(resolveDeclarations(css, ".hub-grid")["grid-template-columns"], /auto-fit/);

  const dashHtml = fs.readFileSync(path.resolve(__dirname, "../index.html"), "utf8");
  assert.match(dashHtml, /sign in.*sync/i);

  const telecom = COURSES_REGISTRY.find((c) => c.slug === "telecommunication");
  const l1 = telecom.lessons.find((l) => l.navLabel === "L1");
  const l1Html = fs.readFileSync(path.resolve(__dirname, "../courses/telecommunication/lessons", l1.file), "utf8");
  assert.match(l1Html, new RegExp(`>${l1.regular}\\s+Regular drills<`, "i"));
  assert.match(l1Html, new RegExp(`>${l1.starred}\\s+Starred drills<`, "i"));
});
