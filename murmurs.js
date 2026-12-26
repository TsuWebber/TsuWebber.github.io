// Murmurs: a stream of short notes, one Markdown file each, shown in full.
//   murmurs.html                 every note, newest first
//   murmurs.html?p=YYYY-MM-DD    one note on its own, to share
// Files:
//   murmurs/YYYY-MM-DD.md   the file name is the date (add -2, -3 for more on one day);
//                           a title in front matter is optional
//   murmurs/index.json      the published file names
//   murmurs/drafts/         git-ignored; shown only on localhost, marked as drafts
(function () {
  "use strict";
  var S = window.SHELL, esc = S.esc;
  var UI = S.strings({
    en: { skip: "Skip to murmurs", "murmur.h": "Murmurs", back: "All murmurs", draft: "Draft", empty: "Nothing here yet.", missing: "This murmur isn’t here.", failed: "Couldn’t load the murmurs. Try again in a moment.", close: "Close" },
    zh: { skip: "跳到內容", "murmur.h": "隨筆", back: "全部隨筆", draft: "草稿", empty: "這裡還沒有內容。", missing: "找不到這一篇。", failed: "內容載入失敗，請稍後再試。", close: "關閉" }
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
      return { id: key, date: key.slice(0, 10), title: title ? title[1].trim() : "", src: src, draft: f.draft, n: f.n };
    });
  }
  // Published notes are numbered in date order, #1 the oldest; drafts carry no number.
  function files(dir, names, draft) {
    var key = function (n) { return n.replace(/\.md$/, ""); };
    return names.slice().sort(function (a, b) { return key(a) < key(b) ? -1 : key(a) > key(b) ? 1 : 0; }).map(function (name, i) { return { dir: dir, name: name, draft: draft, n: draft ? 0 : i + 1 }; });
  }
  // The preview server lists a folder's files, so drafts need no index of their own.
  function drafts() {
    if (!LOCAL) return Promise.resolve([]);
    return get("murmurs/drafts/").then(function (html) {
      return (html.match(/\d{4}-\d{2}-\d{2}[^"<>/]*\.md(?=")/g) || []);
    }).catch(function () { return []; });
  }

  function noteHTML(m, ui) {
    var meta = '<a class="murmur-link" href="murmurs.html?p=' + encodeURIComponent(m.id) + '"><time datetime="' + esc(m.date) + '">' +
      esc(m.date.replace(/-/g, ".")) + "</time></a>" +
      (m.n ? '<span class="murmur-n">#' + m.n + "</span>" : "") +
      (m.draft ? '<span class="murmur-draft">' + esc(ui.draft) + "</span>" : "");
    return '<article class="murmur" id="' + esc(m.id) + '"><p class="murmur-meta">' + meta + "</p>" +
      (m.title ? '<h2 class="murmur-h" lang="zh-Hant">' + esc(m.title) + "</h2>" : "") +
      '<div class="murmur-body" lang="zh-Hant">' + window.MD.render(m.src, location.href) + "</div></article>";
  }

  function render() {
    var ui = UI[S.lang()], el = document.querySelector("[data-murmurs]");
    function note(text) { return '<p class="empty">' + esc(text) + "</p>"; }
    document.querySelector("[data-head]").hidden = id !== null;
    var back = id === null ? "" : '<a class="murmur-back" href="murmurs.html">← ' + esc(ui.back) + "</a>";
    if (failed) { el.innerHTML = back + note(ui.failed); return; }
    if (!items) return;
    if (id === null) {
      el.innerHTML = items.length ? '<div class="murmur-stream">' + items.map(function (m) { return noteHTML(m, ui); }).join("") + "</div>" : note(ui.empty);
    } else if (items.length) {
      document.title = ui["murmur.h"] + " " + items[0].date.replace(/-/g, ".") + " · Webber Hsu";
      el.innerHTML = back + '<div class="murmur-stream">' + noteHTML(items[0], ui) + "</div>";
    } else { el.innerHTML = back + note(ui.missing); }
    S.wake();
  }

  // A picture opens large over the page. On a phone it stays wide enough to read and pans sideways.
  // A click with a modifier key still follows the link to the file.
  var view = null;
  function openPicture(img) {
    if (!view) {
      view = document.createElement("dialog");
      view.className = "pic-view";
      view.innerHTML = '<div class="pic-pan"><img alt=""></div><button type="button" class="pic-close"><span aria-hidden="true">×</span></button>';
      view.addEventListener("click", function (e) { if (e.target.tagName !== "IMG") view.close(); });
      document.body.appendChild(view);
    }
    var big = view.querySelector("img"), pan = view.firstChild;
    big.src = img.src; big.alt = img.alt;
    view.setAttribute("aria-label", img.alt);
    view.lastChild.setAttribute("aria-label", UI[S.lang()].close);
    view.showModal();
    pan.scrollLeft = (pan.scrollWidth - pan.clientWidth) / 2;
    pan.scrollTop = 0;
  }
  document.querySelector("[data-murmurs]").addEventListener("click", function (e) {
    var img = e.target.closest("figure a") && e.target.closest("figure").querySelector("img");
    if (!img || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || !window.HTMLDialogElement) return;
    e.preventDefault();
    openPicture(img);
  });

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
