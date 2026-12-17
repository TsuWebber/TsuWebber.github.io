// Murmurs: short takes, one Markdown file each.
//   murmurs.html                 the list, newest first, grouped by year
//   murmurs.html?p=YYYY-MM-DD    one murmur in full
// Files:
//   murmurs/YYYY-MM-DD.md   the file name is the date; front matter holds the title
//   murmurs/index.json      the published file names
//   murmurs/drafts/         git-ignored; shown only on localhost, marked as drafts
(function () {
  "use strict";
  var S = window.SHELL, esc = S.esc;
  var UI = S.strings({
    en: { skip: "Skip to murmurs", "murmur.h": "Murmurs", back: "All murmurs", draft: "Draft", empty: "Nothing here yet.", missing: "This murmur isn’t here.", failed: "Couldn’t load the murmurs. Try again in a moment." },
    zh: { skip: "跳到內容", "murmur.h": "Murmur", back: "全部 Murmur", draft: "草稿", empty: "這裡還沒有內容。", missing: "找不到這一篇。", failed: "內容載入失敗，請稍後再試。" }
  });
  var LOCAL = /^(localhost|127\.0\.0\.1)$/.test(location.hostname);
  var id = new URLSearchParams(location.search).get("p");   // null on the list
  var items = null, failed = false;

  function get(url) {
    return fetch(url, { cache: "no-cache" }).then(function (r) { if (!r.ok) throw new Error(r.status); return r.text(); });
  }
  function load(f) {
    return get(f.dir + f.name).then(function (src) {
      var head = /^---\r?\n([\s\S]*?)\r?\n---/.exec(src);
      var title = head && /^title:\s*(.+)$/m.exec(head[1]);
      var key = f.name.replace(/\.md$/, "");
      return { id: key, date: key.slice(0, 10), title: title ? title[1].trim() : key, src: src, draft: f.draft };
    });
  }
  function files(dir, names, draft) { return names.map(function (n) { return { dir: dir, name: n, draft: draft }; }); }
  // The preview server lists a folder's files, so drafts need no index of their own.
  function drafts() {
    if (!LOCAL) return Promise.resolve([]);
    return get("murmurs/drafts/").then(function (html) {
      return (html.match(/\d{4}-\d{2}-\d{2}[^"<>/]*\.md(?=")/g) || []);
    }).catch(function () { return []; });
  }

  function draftTag(m, ui) { return m.draft ? '<span class="murmur-draft">' + esc(ui.draft) + "</span>" : ""; }
  function listHTML(ui) {
    var years = [], byYear = {};
    items.forEach(function (m) {
      var y = m.date.slice(0, 4);
      if (!byYear[y]) { byYear[y] = []; years.push(y); }
      byYear[y].push(m);
    });
    return years.map(function (y) {
      return '<section class="year" aria-labelledby="y' + y + '"><h2 class="year-h" id="y' + y + '">' + y + '</h2><ol class="posts">' +
        byYear[y].map(function (m) {
          return '<li class="post"><a href="murmurs.html?p=' + encodeURIComponent(m.id) + '">' +
            '<span class="post-meta"><time datetime="' + esc(m.date) + '">' + esc(m.date.slice(5).replace("-", ".")) + "</time></span>" +
            '<span class="post-title"><span lang="zh-Hant">' + esc(m.title) + "</span>" + draftTag(m, ui) + "</span></a></li>";
        }).join("") + "</ol></section>";
    }).join("");
  }
  function oneHTML(m, ui) {
    return '<article class="murmur"><h1 class="murmur-h" lang="zh-Hant">' + esc(m.title) + "</h1>" +
      '<p class="murmur-date"><time datetime="' + esc(m.date) + '">' + esc(m.date.replace(/-/g, ".")) + "</time>" + draftTag(m, ui) + "</p>" +
      '<div class="murmur-body" lang="zh-Hant">' + window.MD.render(m.src, location.href) + "</div></article>";
  }

  function render() {
    var ui = UI[S.lang()], el = document.querySelector("[data-murmurs]");
    function note(text) { return '<p class="empty">' + esc(text) + "</p>"; }
    document.querySelector("[data-head]").hidden = id !== null;
    var back = id === null ? "" : '<a class="murmur-back" href="murmurs.html">← ' + esc(ui.back) + "</a>";
    if (failed) { el.innerHTML = back + note(ui.failed); return; }
    if (!items) return;
    if (id === null) { el.innerHTML = items.length ? listHTML(ui) : note(ui.empty); }
    else if (items.length) {
      document.title = items[0].title + " · Webber Hsu";
      el.innerHTML = back + oneHTML(items[0], ui);
    } else { el.innerHTML = back + note(ui.missing); }
    S.wake();
  }

  S.start(UI, render);
  Promise.all([get("murmurs/index.json").then(JSON.parse), drafts()])
    .then(function (r) {
      var all = files("murmurs/", r[0], false).concat(files("murmurs/drafts/", r[1], true));
      // A single murmur fetches only its own file.
      if (id !== null) all = all.filter(function (f) { return f.name === id + ".md"; }).slice(0, 1);
      return Promise.all(all.map(load));
    })
    .then(function (all) { items = all.sort(function (a, b) { return a.id < b.id ? 1 : a.id > b.id ? -1 : 0; }); render(); })
    .catch(function () { failed = true; render(); });
})();
