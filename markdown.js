// A small Markdown renderer, shared by the project pages (skill file preview) and the Murmurs page.
// Load it after shell.js. window.MD.render(text, baseUrl) returns HTML; front matter is skipped.
(function () {
  "use strict";
  var esc = window.SHELL.esc;
  function cjk(ch) { return /[\u3000-\u303f\u3400-\u9fff\uff00-\uffef]/.test(ch || ""); }
  function mdInline(s, blob) {
    var keep = [];
    function hold(html) { keep.push(html); return "\u0000" + (keep.length - 1) + "\u0000"; }
    s = s.replace(/`([^`]+)`/g, function (_, c) { return hold("<code>" + esc(c) + "</code>"); });
    s = s.replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, function (_, txt, u) {
      var href;
      try { href = new URL(u, blob).href; } catch (e) { return txt; }
      if (!/^https:/.test(href)) return txt;
      return hold('<a href="' + esc(href) + '" target="_blank" rel="noopener">' + mdInline(txt, blob) + "</a>");
    });
    s = esc(s).replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>");
    return s.replace(/\u0000(\d+)\u0000/g, function (_, i) { return keep[+i]; });
  }
  // A picture alone on its line shows only when it is a file of this site; it links to the full size.
  function sitePicture(u, blob) {
    try { var url = new URL(u, blob); return url.origin === location.origin ? url.href : ""; } catch (e) { return ""; }
  }
  var BLOCK = /^(```|#{1,6}\s|\s*>|\s*([-*+]|\d+\.)\s|\s*\||\s*(-{3,}|\*{3,})\s*$)/;
  function mdRender(src, blob) {
    var lines = src.replace(/^---\r?\n[\s\S]*?\r?\n---\r?\n/, "").split(/\r?\n/), i = 0, out = "", m;
    function cells(l) { return l.trim().replace(/^\||\|$/g, "").split(/(?<!\\)\|/).map(function (c) { return mdInline(c.trim().replace(/\\\|/g, "|"), blob); }); }
    while (i < lines.length) {
      var l = lines[i];
      var fig = /^\s*!\[([^\]]*)\]\(([^)\s]+)\)\s*$/.exec(l), pic = fig && sitePicture(fig[2], blob);
      if (pic) {
        out += '<figure><a href="' + esc(pic) + '" target="_blank" rel="noopener"><img src="' + esc(pic) + '" alt="' + esc(fig[1]) + '"></a></figure>'; i++;
      } else if (/^\s*```/.test(l)) {
        var code = []; i++;
        while (i < lines.length && !/^\s*```/.test(lines[i])) code.push(lines[i++]);
        i++; out += "<pre><code>" + esc(code.join("\n")) + "</code></pre>";
      } else if (/^\s*$/.test(l)) { i++; }
      else if ((m = /^(#{1,6})\s+(.*)$/.exec(l))) {
        var h = Math.min(m[1].length + 2, 6); out += "<h" + h + ">" + mdInline(m[2], blob) + "</h" + h + ">"; i++;
      } else if (/^\s*(-{3,}|\*{3,})\s*$/.test(l)) { out += "<hr>"; i++; }
      else if (/^\s*\|/.test(l) && /^\s*\|?\s*:?-{2,}/.test(lines[i + 1] || "")) {
        var head = cells(l); i += 2; var rows = [];
        while (i < lines.length && /^\s*\|/.test(lines[i])) rows.push(cells(lines[i++]));
        out += '<div class="mdv-table"><table><thead><tr>' + head.map(function (c) { return "<th>" + c + "</th>"; }).join("") + "</tr></thead><tbody>" +
          rows.map(function (r) { return "<tr>" + r.map(function (c) { return "<td>" + c + "</td>"; }).join("") + "</tr>"; }).join("") + "</tbody></table></div>";
      } else if (/^\s*>/.test(l)) {
        var q = [];
        while (i < lines.length && /^\s*>/.test(lines[i])) q.push(lines[i++].replace(/^\s*>\s?/, ""));
        out += "<blockquote>" + mdRender(q.join("\n"), blob) + "</blockquote>";
      } else if (/^\s*([-*+]|\d+\.)\s/.test(l)) {
        var items = [];
        while (i < lines.length) {
          var li = /^(\s*)([-*+]|\d+\.)\s+(.*)$/.exec(lines[i]);
          if (li) { items.push({ d: li[1].length, o: /\d/.test(li[2]), x: li[3] }); i++; }
          else if (/^\s+\S/.test(lines[i]) && items.length) { var last = items[items.length - 1], nx = lines[i++].trim(); last.x += (cjk(last.x.slice(-1)) && cjk(nx[0]) ? "" : " ") + nx; }
          else if (/^\s*$/.test(lines[i]) && /^\s*([-*+]|\d+\.)\s/.test(lines[i + 1] || "")) i++;
          else break;
        }
        var k = 0;
        (function list(d) {
          var tag = items[k].o ? "ol" : "ul", html = "<" + tag + ">";
          while (k < items.length && items[k].d >= d) {
            if (items[k].d > d) { html = html.replace(/<\/li>$/, "") + list(items[k].d) + "</li>"; continue; }
            html += "<li>" + mdInline(items[k].x, blob) + "</li>"; k++;
          }
          html += "</" + tag + ">";
          if (d === items[0].d) out += html;
          return html;
        })(items[0].d);
      } else {
        var para = l.trim(); i++;
        while (i < lines.length && !/^\s*$/.test(lines[i]) && !BLOCK.test(lines[i])) {
          var n2 = lines[i++].trim(); para += (cjk(para.slice(-1)) && cjk(n2[0]) ? "" : " ") + n2;
        }
        out += "<p>" + mdInline(para, blob) + "</p>";
      }
    }
    return out;
  }
  window.MD = { render: mdRender };
})();
