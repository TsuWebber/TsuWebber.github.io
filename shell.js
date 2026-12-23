// The page shell every page shares: language, the common strings, the footer links, the fixed header
// and the drifting background. Load it after content.js and before the page's own script.
//
//   var S = window.SHELL;
//   var UI = S.strings({ en: { skip: "…" }, zh: { skip: "…" } });   // page strings on top of the shared ones
//   S.start(UI, function (ui) { /* draw the page in S.lang() */ });  // runs now and on every language switch
//   S.onFrame(function () { /* per-frame work; return true while still moving */ });
(function () {
  "use strict";
  var HUB = window.HUB || {};
  var root = document.documentElement;

  // ---------- Strings every page uses ----------
  var SHARED = {
    en: {
      wordmark: "Webber Hsu",
      "nav.work": "Projects", "nav.blog": "Blog", "nav.murmur": "Murmurs",
      "foot.h": "Elsewhere", "foot.meta": "Taipei",
      status: { live: "Live", built: "Built", planned: "Planned" },
      pending: "Private for now", readMore: "Read the story", details: "About this project",
      links: { github: "GitHub", linkedin: "LinkedIn", medium: "Medium", substack: "Substack", facebook: "Facebook", heptabase: "Heptabase invite" }
    },
    zh: {
      wordmark: "徐偉博",
      "nav.work": "專案", "nav.blog": "部落格", "nav.murmur": "隨筆",
      "foot.h": "其他地方", "foot.meta": "台北",
      status: { live: "上線中", built: "已完成", planned: "規劃中" },
      pending: "目前不公開", readMore: "看這段的文章", details: "看專案介紹",
      links: { github: "GitHub", linkedin: "LinkedIn", medium: "Medium", substack: "Substack", facebook: "Facebook", heptabase: "Heptabase 邀請連結" }
    }
  };
  function strings(page) {
    var out = {};
    ["en", "zh"].forEach(function (l) {
      out[l] = {};
      [SHARED[l], (page && page[l]) || {}].forEach(function (src) { for (var k in src) out[l][k] = src[k]; });
    });
    return out;
  }

  // ---------- Language ----------
  var lang = (function () {
    var saved = null;
    try { saved = localStorage.getItem("hub-lang"); } catch (e) {}
    if (saved === "en" || saved === "zh") return saved;
    return /^zh/i.test(navigator.language || "") ? "zh" : "en";
  })();
  function t(o) { return o && typeof o === "object" ? (o[lang] || o.en) : o; }

  // ---------- Small helpers ----------
  var ARROW = '<svg viewBox="0 0 12 12" aria-hidden="true"><path d="M3 9 9 3M4 3h5v5"/></svg>';
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
  // Keep the outside-link arrow on the same line as the last word (the last two characters in Chinese).
  function withArrow(text) {
    text = String(text);
    var cut = text.lastIndexOf(" ");
    cut = cut < 0 ? text.length - Array.from(text).slice(-2).join("").length : cut + 1;
    return esc(text.slice(0, cut)) + '<span class="nowrap">' + esc(text.slice(cut)) + ARROW + "</span>";
  }

  // ---------- Footer links ----------
  var HEPTABASE_MARK = '<svg class="invite-logo" viewBox="0 0 28 28" aria-hidden="true" focusable="false"><path d="M27.96 24.466a3.495 3.495 0 1 1-6.99 0 3.495 3.495 0 0 1 6.99 0ZM0 20.388V2.913a2.913 2.913 0 0 1 5.825 0c0 .73 0 3.799.002 5.242v1.517c0 .848.501 1.616 1.278 1.956a5.34 5.34 0 0 0 4.115.073l.243-.096a2.145 2.145 0 0 0 1.354-1.994l-.001-2.038a2.913 2.913 0 0 1 5.825 0v17.475a2.913 2.913 0 0 1-5.825 0V18.35c0-.879-.536-1.669-1.353-1.993l-.243-.097a5.34 5.34 0 0 0-4.115.073 2.136 2.136 0 0 0-1.278 1.957v1.517l-.002.582a2.913 2.913 0 0 1-5.825 0Z"/></svg>';
  function renderLinks(ui) {
    var links = HUB.links || {};
    var html = Object.keys(links).filter(function (k) { return links[k]; }).map(function (k) {
      // The Heptabase invite carries the official Heptabase mark, floating at its top-right corner.
      if (k === "heptabase") {
        return '<li><a class="ext-invite" href="' + esc(links[k]) + '" target="_blank" rel="noopener"><span>' + esc(ui.links[k]) + "</span>" + ARROW + HEPTABASE_MARK + "</a></li>";
      }
      return '<li><a href="' + esc(links[k]) + '" target="_blank" rel="noopener">' + esc(ui.links[k]) + ARROW + "</a></li>";
    }).join("");
    document.querySelectorAll("[data-links]").forEach(function (ul) { ul.innerHTML = html; });
    var pending = document.querySelector("[data-links-pending]");
    if (pending) pending.hidden = !!html;
  }

  // ---------- Start: shared parts first, then the page draws itself ----------
  function start(UI, render) {
    function apply() {
      var ui = UI[lang];
      root.lang = lang === "zh" ? "zh-Hant" : "en";
      document.querySelectorAll("[data-i18n]").forEach(function (el) {
        var v = ui[el.getAttribute("data-i18n")];
        if (typeof v === "string") el.textContent = v;
      });
      document.querySelectorAll("[data-lang]").forEach(function (b) { b.setAttribute("aria-pressed", String(b.getAttribute("data-lang") === lang)); });
      renderLinks(ui);
      var owner = document.querySelector(".foot-meta > span");   // the year in the HTML is only the no-script fallback
      if (owner) owner.textContent = "© " + new Date().getFullYear() + " Webber Hsu";
      if (render) render(ui);
    }
    document.querySelectorAll("[data-lang]").forEach(function (b) {
      b.addEventListener("click", function () {
        lang = b.getAttribute("data-lang");
        try { localStorage.setItem("hub-lang", lang); } catch (e) {}
        root.classList.remove("js");   // no re-entrance animation on a language switch
        apply();
      });
    });
    apply();
  }

  // ---------- Header: publish its height, and veil it once the page scrolls ----------
  var bar = document.querySelector(".bar");
  function measureBar() { if (bar) root.style.setProperty("--bar-h", bar.offsetHeight + "px"); }
  window.addEventListener("resize", measureBar);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(measureBar);
  measureBar();

  // ---------- Background: on accretion pages the three colour patches orbit the centre as you scroll ----------
  // About 150° from top to bottom, eased so they glide rather than track the wheel. Reduced motion: they stay put.
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
  var drift = root.getAttribute("data-bg") === "accretion" && !root.classList.contains("is-reading");   // a reading view holds still
  var BG = [{ k: "gold", a0: -52, rx: 46, ry: 40 }, { k: "ember", a0: -8, rx: 44, ry: 36 }, { k: "blue", a0: 140, rx: 48, ry: 44 }];
  var bgTurn = 0, bgTarget = 0;
  function stepBackground() {
    if (!drift) return;
    var max = Math.max(1, root.scrollHeight - window.innerHeight);
    bgTarget = reduce.matches ? 0 : (window.scrollY / max) * 150;
    bgTurn += (bgTarget - bgTurn) * (reduce.matches ? 1 : 0.06);
    BG.forEach(function (p) {
      var a = (p.a0 + bgTurn) * Math.PI / 180;
      root.style.setProperty("--" + p.k + "-x", (50 + p.rx * Math.cos(a)).toFixed(2) + "%");
      root.style.setProperty("--" + p.k + "-y", (50 + p.ry * Math.sin(a)).toFixed(2) + "%");
    });
  }

  // ---------- One frame loop for the whole page ----------
  // It runs only while something moves: a scroll, a resize, a pointer, or anything still easing.
  // Idle, it stops (battery on phones). Pages add their own per-frame work with onFrame().
  var frames = [], running = false, lastY = -1, still = 0;
  function tick() {
    if (bar) bar.classList.toggle("is-scrolled", window.scrollY > 8);
    stepBackground();
    var moved = window.scrollY !== lastY || Math.abs(bgTarget - bgTurn) > 0.05;
    frames.forEach(function (f) { if (f()) moved = true; });
    lastY = window.scrollY;
    still = moved ? 0 : still + 1;
    if (still > 20) { running = false; return; }
    requestAnimationFrame(tick);
  }
  function wake() { if (!running) { running = true; still = 0; requestAnimationFrame(tick); } }
  ["scroll", "resize", "pointermove", "pointerdown", "keydown"].forEach(function (ev) { window.addEventListener(ev, wake, { passive: true }); });
  wake();

  window.SHELL = {
    strings: strings, start: start,
    lang: function () { return lang; }, t: t,
    esc: esc, withArrow: withArrow, ARROW: ARROW,
    onFrame: function (f) { frames.push(f); wake(); }, wake: wake
  };
})();
