// Work page: every side project, then past projects from school, programmes and teams.
(function () {
  "use strict";
  var HUB = window.HUB;
  var UI = {
    en: {
      wordmark: "Webber Hsu", skip: "Skip to projects",
      "nav.build": "Build", "nav.think": "Think", "nav.learn": "Learn", "nav.exp": "Experience", "nav.work": "Projects", "nav.blog": "Blog",
      "work.h": "Projects",
      side: "Products", past: "Cases", "f.all": "All", "f.side": "Products", "f.past": "Cases",
      status: { live: "Live", built: "Built", planned: "Planned" },
      pending: "Private for now", readMore: "Read the story", deck: "Pitch deck", details: "About this project",
      "foot.h": "Elsewhere", "foot.meta": "Taipei",
      links: { github: "GitHub", linkedin: "LinkedIn", medium: "Medium", substack: "Substack", facebook: "Facebook", heptabase: "Heptabase invite" }
    },
    zh: {
      wordmark: "徐偉博", skip: "跳到專案",
      "nav.build": "實作", "nav.think": "思考", "nav.learn": "學習", "nav.exp": "經歷", "nav.work": "專案", "nav.blog": "部落格",
      "work.h": "專案",
      side: "產品", past: "案例", "f.all": "全部", "f.side": "產品", "f.past": "案例",
      status: { live: "上線中", built: "已完成", planned: "規劃中" },
      pending: "目前不公開", readMore: "看這段的文章", deck: "提案簡報", details: "看專案介紹",
      "foot.h": "其他地方", "foot.meta": "台北",
      links: { github: "GitHub", linkedin: "LinkedIn", medium: "Medium", substack: "Substack", facebook: "Facebook", heptabase: "Heptabase 邀請連結" }
    }
  };
  var ARROW = '<svg viewBox="0 0 12 12" aria-hidden="true"><path d="M3 9 9 3M4 3h5v5"/></svg>';
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
  var lang = (function () {
    var saved = null;
    try { saved = localStorage.getItem("hub-lang"); } catch (e) {}
    if (saved === "en" || saved === "zh") return saved;
    return /^zh/i.test(navigator.language || "") ? "zh" : "en";
  })();
  function t(o) { return o && typeof o === "object" ? (o[lang] || o.en) : o; }
  // Each project: year, the name (opens its own page, or else its first outside link), a one-line intro,
  // then its outside links in a quiet line.
  function linkTo(url, label, peek, lang) {
    return '<a href="' + esc(url) + '" target="_blank" rel="noopener"' + (lang ? ' hreflang="' + lang + '"' : "") +
      (peek ? ' data-peek="' + esc(peek) + '"' : "") + ">" + esc(label) + ARROW + "</a>";
  }
  function row(o) {
    var title = esc(o.name) + (o.href && o.outside ? ARROW : "");
    title = o.href ? '<a class="work-name" href="' + esc(o.href) + '"' + (o.outside ? ' target="_blank" rel="noopener"' : "") + (o.peek ? ' data-peek="' + esc(o.peek) + '"' : "") + ">" + title + "</a>" : '<span class="work-name">' + title + "</span>";
    var extra = o.links;
    return '<li class="work-row" id="work-' + esc(o.id) + '">' +
      '<span class="post-meta">' + esc(o.year) + "</span>" +
      '<div class="work-main"><h3 class="post-title">' + title + "</h3>" +
      (o.intro ? '<p class="work-intro">' + esc(o.intro) + "</p>" : "") +
      (extra.length ? '<p class="work-more">' + extra.join('<span class="sep" aria-hidden="true">·</span>') + "</p>" : "") +
      "</div></li>";
  }
  function workRow(w) {
    var ext = (w.links || []).filter(function (l) { return l.url; });
    var first = !w.page && ext[0];
    return row({ id: w.id, year: t(w.year), name: t(w.name), intro: t(w.short) || t(w.summary),
      href: w.page || (first && first.url), outside: !w.page && !!first, peek: first && first.peek,
      links: (first ? ext.slice(1) : ext).map(function (l) { return linkTo(l.url, t(l.label), l.peek); }) });
  }
  function pastRow(p) {
    var ui = UI[lang];
    var links = [];
    if (p.deck) links.push(linkTo(p.deck, t(p.deckLabel) || ui.deck, p.deckPeek));
    if (p.link) links.push(linkTo(p.link, ui.readMore, p.linkPeek, "zh-Hant"));
    return row({ id: p.id, year: p.year, name: t(p.name), intro: t(p.short) || t(p.summary), links: links });
  }
  var filter = "all";
  function renderWorks() {
    var ui = UI[lang];
    // Side projects: everything on the Build track, the homepage picks first, then finished before planned.
    var rank = { live: 0, built: 1, planned: 2 };
    var side = (HUB.works || []).filter(function (w) { return w.orbit === "build"; }).slice()
      .sort(function (a, b) { return (b.featured ? 1 : 0) - (a.featured ? 1 : 0) || rank[a.status] - rank[b.status]; });
    var past = HUB.past || [];
    // The filter shows both groups, or only products, or only cases.
    var showSide = filter !== "past", showPast = filter !== "side";
    document.querySelector("[data-works]").innerHTML =
      (!showSide ? "" : '<section class="year" aria-labelledby="w-side"><h2 class="year-h" id="w-side">' + esc(ui.side) + '</h2><ol class="work-rows">' + side.map(workRow).join("") + "</ol></section>") +
      (past.length && showPast ? '<section class="year" aria-labelledby="w-past"><h2 class="year-h" id="w-past">' + esc(ui.past) + '</h2><ol class="work-rows">' + past.map(pastRow).join("") + "</ol></section>" : "");
  }

  function renderLinks() {
    var ui = UI[lang];
    document.querySelector("[data-links]").innerHTML = Object.keys(HUB.links).filter(function (k) { return HUB.links[k]; }).map(function (k) {
      // The Heptabase invite carries the official Heptabase mark, floating at its top-right corner.
      if (k === "heptabase") {
        return '<li><a class="ext-invite" href="' + esc(HUB.links[k]) + '" target="_blank" rel="noopener">' +
          '<span>' + esc(ui.links[k]) + "</span>" + ARROW +
          '<svg class="invite-logo" viewBox="0 0 28 28" aria-hidden="true" focusable="false"><path d="M27.96 24.466a3.495 3.495 0 1 1-6.99 0 3.495 3.495 0 0 1 6.99 0ZM0 20.388V2.913a2.913 2.913 0 0 1 5.825 0c0 .73 0 3.799.002 5.242v1.517c0 .848.501 1.616 1.278 1.956a5.34 5.34 0 0 0 4.115.073l.243-.096a2.145 2.145 0 0 0 1.354-1.994l-.001-2.038a2.913 2.913 0 0 1 5.825 0v17.475a2.913 2.913 0 0 1-5.825 0V18.35c0-.879-.536-1.669-1.353-1.993l-.243-.097a5.34 5.34 0 0 0-4.115.073 2.136 2.136 0 0 0-1.278 1.957v1.517l-.002.582a2.913 2.913 0 0 1-5.825 0Z"/></svg></a></li>';
      }
      return '<li><a href="' + esc(HUB.links[k]) + '" target="_blank" rel="noopener">' + esc(ui.links[k]) + ARROW + "</a></li>";
    }).join("");
  }

  function applyLang() {
    var ui = UI[lang];
    document.documentElement.lang = lang === "zh" ? "zh-Hant" : "en";
    document.querySelectorAll("[data-i18n]").forEach(function (el) { var v = ui[el.getAttribute("data-i18n")]; if (typeof v === "string") el.textContent = v; });
    document.querySelectorAll("[data-lang]").forEach(function (b) { b.setAttribute("aria-pressed", String(b.getAttribute("data-lang") === lang)); });
    renderLinks();
    renderWorks();
  }

  document.querySelector("[data-filter]").addEventListener("click", function (e) {
    var b = e.target.closest("button");
    if (!b) return;
    filter = b.getAttribute("data-src");
    document.querySelectorAll("[data-filter] button").forEach(function (x) { x.setAttribute("aria-pressed", String(x === b)); });
    renderWorks();
  });

  document.querySelectorAll("[data-lang]").forEach(function (b) {
    b.addEventListener("click", function () {
      lang = b.getAttribute("data-lang");
      try { localStorage.setItem("hub-lang", lang); } catch (e) {}
      applyLang();
    });
  });

  // Same fixed header and drifting background as the homepage.
  var bar = document.querySelector(".bar"), root = document.documentElement.style;
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
  function measureBar() { root.setProperty("--bar-h", bar.offsetHeight + "px"); }
  window.addEventListener("resize", measureBar);
  measureBar();
  var BG = [{ k: "gold", a0: -52, rx: 46, ry: 40 }, { k: "ember", a0: -8, rx: 44, ry: 36 }, { k: "blue", a0: 140, rx: 48, ry: 44 }];
  var turn = 0;
  (function tick() {
    bar.classList.toggle("is-scrolled", window.scrollY > 8);
    var max = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
    var target = reduce.matches ? 0 : (window.scrollY / max) * 150;
    turn += (target - turn) * (reduce.matches ? 1 : 0.06);
    BG.forEach(function (p) {
      var a = (p.a0 + turn) * Math.PI / 180;
      root.setProperty("--" + p.k + "-x", (50 + p.rx * Math.cos(a)).toFixed(2) + "%");
      root.setProperty("--" + p.k + "-y", (50 + p.ry * Math.sin(a)).toFixed(2) + "%");
    });
    requestAnimationFrame(tick);
  })();

  applyLang();
})();
