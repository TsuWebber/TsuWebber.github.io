// Work page: every side project, then past projects from school, programmes and teams.
(function () {
  "use strict";
  var HUB = window.HUB;
  var S = window.SHELL, esc = S.esc, t = S.t, ARROW = S.ARROW;
  var lang = S.lang();
  var UI = S.strings({
    en: {
      skip: "Skip to projects", "work.h": "Projects",
      side: "Products", past: "Cases", "f.all": "All", "f.side": "Products", "f.past": "Cases", deck: "Pitch deck"
    },
    zh: {
      skip: "跳到專案", "work.h": "專案",
      side: "產品", past: "案例", "f.all": "全部", "f.side": "產品", "f.past": "案例", deck: "提案簡報"
    }
  });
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

  document.querySelector("[data-filter]").addEventListener("click", function (e) {
    var b = e.target.closest("button");
    if (!b) return;
    filter = b.getAttribute("data-src");
    document.querySelectorAll("[data-filter] button").forEach(function (x) { x.setAttribute("aria-pressed", String(x === b)); });
    renderWorks();
  });

  S.start(UI, function () { lang = S.lang(); renderWorks(); });
})();
