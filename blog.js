(function () {
  "use strict";
  var HUB = window.HUB;
  var S = window.SHELL, esc = S.esc, t = S.t, ARROW = S.ARROW;
  var lang = S.lang();
  var UI = S.strings({
    en: {
      skip: "Skip to posts", "blog.h": "Blog", "f.all": "All",
      empty: "No posts here yet.", failed: "Couldn’t load the post list. Try again in a moment."
    },
    zh: {
      skip: "跳到文章", "blog.h": "部落格", "f.all": "全部",
      empty: "這裡還沒有文章。", failed: "文章清單載入失敗，請稍後再試。"
    }
  });
  var data = null, failed = false, filter = "all";

  // English titles written for the homepage are reused here, matched by URL.
  var EN_TITLES = {};
  HUB.writing.concat(HUB.notes).forEach(function (e) { if (e.url && e.title && e.title.en) EN_TITLES[norm(e.url)] = e.title.en; });
  function norm(u) { try { return decodeURIComponent(u).split("?")[0].replace(/\/$/, ""); } catch (e) { return u; } }

  function renderPosts() {
    var ui = UI[lang], el = document.querySelector("[data-posts]");
    if (failed) { el.innerHTML = '<p class="empty">' + esc(ui.failed) + "</p>"; return; }
    if (!data) return;
    var posts = data.posts.filter(function (p) { return filter === "all" || p.source === filter; });
    if (!posts.length) { el.innerHTML = '<p class="empty">' + esc(ui.empty) + "</p>"; return; }
    var years = [], byYear = {};
    posts.forEach(function (p) {
      var y = p.date.slice(0, 4);
      if (!byYear[y]) { byYear[y] = []; years.push(y); }
      byYear[y].push(p);
    });
    el.innerHTML = years.map(function (y) {
      return '<section class="year" aria-labelledby="y' + y + '"><h2 class="year-h" id="y' + y + '">' + y + '</h2><ol class="posts">' +
        byYear[y].map(function (p) {
          // Most English titles are AI translations; the footer says so once, on every page.
          var en = lang === "en" && (p.title_en || EN_TITLES[norm(p.url)]);
          return '<li class="post"><a href="' + esc(p.url) + '" target="_blank" rel="noopener" hreflang="zh-Hant">' +
            '<span class="post-meta"><time datetime="' + esc(p.date) + '">' + esc(p.date.slice(5).replace("-", ".")) + "</time></span>" +
            '<span class="post-title"' + (en ? "" : ' lang="zh-Hant"') + ">" + esc(en || p.title) + ARROW + "</span></a></li>";
        }).join("") + "</ol></section>";
    }).join("");
  }

  document.querySelector("[data-filter]").addEventListener("click", function (e) {
    var b = e.target.closest("button");
    if (!b) return;
    filter = b.getAttribute("data-src");
    document.querySelectorAll("[data-filter] button").forEach(function (x) { x.setAttribute("aria-pressed", String(x === b)); });
    renderPosts();
  });

  S.start(UI, function () { lang = S.lang(); renderPosts(); });
  fetch("posts.json", { cache: "no-cache" })
    .then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); })
    .then(function (j) { data = j; renderPosts(); })
    .catch(function () { failed = true; renderPosts(); });
})();
