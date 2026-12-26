# Webber Hsu · Personal Hub

Webber Hsu（徐偉博）的個人網站，中英雙語：<https://tsuwebber.github.io>

不是一次性的求職作品集，而是長期的個人入口。網站負責介紹、策展與導流，內容分四個支柱：

- **Build**：做出來、可以點開操作的作品，原始碼放在 GitHub
- **Think**：產品觀點與深度文章，原文在 Medium
- **Learn**：知識筆記與學習紀錄，原文在 Substack
- **Explore**：旅行、登山、潛水等生活探索

## 技術

純靜態 HTML、CSS、Vanilla JS，不需要建置，部署在 GitHub Pages。

| 檔案 | 用途 |
|---|---|
| `styles.css` | 全站樣式；顏色只在 `:root` 定義，其他地方都用變數 |
| `content.js` | 全站雙語內容（作品、案例、文章、外部連結）的單一資料來源 |
| `shell.js` | 每頁共用的外殼：語言切換、共用字串、頁尾連結、導覽列、背景飄移與唯一的動畫迴圈 |
| `menu.js` | 手機與平板的選單 |
| `index.html`、`main.js` | 首頁 |
| `works.html`、`works.js` | 專案頁 |
| `works/*.html`、`projects.js`、`project.js` | 各專案的介紹頁，內容在 `projects.js` |
| `blog.html`、`blog.js`、`posts.json` | Blog 頁，列出 Medium 與 Substack 的全部文章 |
| `murmurs.html`、`murmurs.js`、`murmurs/` | Murmur（中文顯示「隨筆」）頁，stream 形式，一則一個 Markdown 檔 |
| `markdown.js` | 把 Markdown 轉成 HTML，Murmur 頁和專案頁共用 |
| `peek.js` | 連結的預覽卡片 |
| `scripts/sync-posts.mjs` | 把 Medium、Substack 的新文章同步進 `posts.json` |
| `scripts/serve.py` | 本機預覽用、不快取的小伺服器 |
| `PRODUCT.md`、`DESIGN.md` | 產品定位與設計系統說明 |

### 新增一頁

1. HTML 照現有頁面的外殼（導覽列、頁尾）寫，依序載入 `content.js`、`shell.js`、`menu.js`，最後才是這頁自己的 script。
2. 頁面 script 只寫這頁獨有的字串和畫面：

```js
var S = window.SHELL;
var UI = S.strings({ en: { skip: "…" }, zh: { skip: "…" } }); // 疊在共用字串上
S.start(UI, function (ui) { /* 用 S.lang() 畫這頁 */ });     // 一開始和每次切換語言都會跑
```

3. 要跟著捲動動的東西，用 `S.onFrame(fn)` 掛進同一個迴圈，`fn` 還在動時回傳 `true`。

## 本機預覽

```bash
python scripts/serve.py 5173
```

打開 <http://localhost:5173>。

## 同步文章

GitHub Actions 每天台北時間 06:00 會跑一次 `sync-posts.mjs`。不過 Substack 會擋 GitHub Actions 的請求，所以有新的 Substack 筆記時，要在本機手動跑一次再推上來：

```bash
node scripts/sync-posts.mjs
```

## 新增一篇 Murmur

隨筆頁是 stream：每則全文直接顯示，不用標題，編號照日期自動排。

1. 草稿放 `murmurs/drafts/YYYY-MM-DD.md`，直接寫內文就好。同一天要寫第二則，就加 `-2`，例如 `2026-12-17-2.md`。草稿不會進 git，只有本機預覽看得到。
2. 定稿後把檔案移到 `murmurs/`，再把檔名加進 `murmurs/index.json`。
3. 要放圖片，就把檔案放進 `img/murmurs/`，再在內文單獨一行寫 `![圖片說明](img/murmurs/檔名.webp)`。點圖會在原頁放大。
4. push 到 `main` 之後就會上線，單則連結是 `murmurs.html?p=YYYY-MM-DD`。

## 新增內容

- 新作品、精選文章：改 `content.js`，版面不用動
- 文章英文標題：在 `posts.json` 該篇加上 `title_en`（說明見 `sync-posts.mjs` 開頭註解）
