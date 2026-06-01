---
description: 設定 GitHub Actions，把專案自動 build 並部署到 GitHub Pages，完成後回報可瀏覽的 URL
argument-hint: "[GitHub repo，例如 我的帳號/repo名]（可省略，會嘗試從現有 remote 推斷）"
---

# 用 GitHub Actions 自動部署到 GitHub Pages

幫我設定 **GitHub Actions**，讓專案每次 push 到主分支就自動 build 並發佈到 **GitHub Pages**。設定完成、第一次發佈成功後，把線上 **URL** 回報給我。

目標 repo（可省略）：`$ARGUMENTS`

本專案是 **Vite + React** 的靜態 SPA：

- build 指令：`npm run build`
- 輸出目錄：`build`（注意不是預設的 `dist`）

部署策略：用 GitHub 官方的 Pages Actions（`actions/upload-pages-artifact` + `actions/deploy-pages`），Pages 來源設為 **「GitHub Actions」**，由 CI 直接發佈 build 產物，不經 `gh-pages` branch。
本機沒有 `gh` CLI，需要在 GitHub 網頁操作的部分，請一步步指引我。

請依照下列步驟執行，每一步若失敗就**停下來**向我說明原因，不要硬闖下一步。

## 步驟

1. **確認 git remote 與 repo 名稱**
   - 跑 `git remote -v`。
   - 若**還不是 git repo 或沒有 remote**：請我提供 GitHub repo（`帳號/repo名`）。在我提供前**不要**自行建立 repo 或亂猜 remote。
     - 我提供後，需要時執行 `git init`，並 `git remote add origin https://github.com/<帳號>/<repo名>.git`。
   - 從 remote URL 解析出 **帳號** 與 **repo 名稱**，後面要用。
   - 確認目前的主分支名稱（`git branch --show-current`，常見是 `main` 或 `master`），workflow 的觸發分支要對齊。

2. **設定 Vite 的 `base`（GitHub Pages 最常見的坑）**
   - project page 網址是 `https://<帳號>.github.io/<repo名>/`，子路徑會害資源 404，所以 `base` 必須對齊。
   - 編輯 `vite.config.ts`，在 `defineConfig({ ... })` 內加上（或更新）：
     ```ts
     base: '/<repo名>/',
     ```
   - 例外：若 repo 名是 `<帳號>.github.io`（user/organization page）或你已綁定自訂網域，則 `base` 用 `'/'`。
   - 改完跟我確認一句你設了什麼 `base`。

3. **建立 GitHub Actions workflow**
   - 建立檔案 `.github/workflows/deploy.yml`，內容如下（把 `branches:` 改成步驟 1 確認的主分支名）：
     ```yaml
     name: Deploy to GitHub Pages

     on:
       push:
         branches: [main]
       workflow_dispatch:

     permissions:
       contents: read
       pages: write
       id-token: write

     concurrency:
       group: pages
       cancel-in-progress: true

     jobs:
       build:
         runs-on: ubuntu-latest
         steps:
           - uses: actions/checkout@v4
           - uses: actions/setup-node@v4
             with:
               node-version: 20
               cache: npm
           - run: npm ci
           - run: npm run build
           - uses: actions/configure-pages@v5
           - uses: actions/upload-pages-artifact@v3
             with:
               path: build
       deploy:
         needs: build
         runs-on: ubuntu-latest
         environment:
           name: github-pages
           url: ${{ steps.deployment.outputs.page_url }}
         steps:
           - id: deployment
             uses: actions/deploy-pages@v4
     ```
   - 重點說明：`upload-pages-artifact` 的 `path` 指向本專案的 `build`（不是預設 `dist`）；`permissions` 三項與 `id-token: write` 是 `deploy-pages` 必需的。
   - 確認 repo 有 `package-lock.json`（`npm ci` 需要）。若沒有，請先跑 `npm install` 產生，並一起提交；或在 workflow 把 `npm ci` 改成 `npm install`，跟我說你選哪個。

4. **確認 `.gitignore`**
   - 確認 `node_modules/`、`build/`、`.vercel/` 等已被忽略，避免被提交。
   - `.github/workflows/deploy.yml` 與 `package-lock.json` **要**被提交。

5. **提交並推送**
   - `git add -A`，commit（訊息例如 `chore: add GitHub Pages deploy workflow`），再 `git push -u origin <主分支>`。
   - 若 git 推送要求**互動式帳密 / token** 而卡住：**不要**自己嘗試輸入或寫入任何憑證。停下來提示我自行處理（例如 `! git push`），完成後再請你繼續。

6. **開啟 Pages 來源（第一次必做）**
   - 因為本機沒有 `gh` CLI，請**指引我**手動操作：
     `repo → Settings → Pages → Build and deployment → Source 選 "GitHub Actions" → 存檔`。
   - 來源設成 GitHub Actions 後，剛才那次 push 觸發的 workflow 就會負責發佈（若沒自動跑，可到 Actions 分頁手動 `Run workflow`，或重 push 一次）。

7. **回報結果**
   - 提醒我到 repo 的 **Actions** 分頁看 workflow 是否成功（綠勾）。失敗的話請我把錯誤訊息貼給你一起看。
   - 組出最終網址：`https://<帳號>.github.io/<repo名>/`（user page 則為 `https://<帳號>.github.io/`），清楚貼給我。
   - 首次發佈可能要等 1～2 分鐘。用 `curl -sI <url>` 確認回應為 `200`（仍 `404` 可能還在發佈，提醒我稍候）。
   - 若 Playwright MCP 可用，開啟該 URL 並截圖讓我直接看到線上畫面。

## 注意

- 全程使用繁體中文回報。
- **絕對不要**把任何 token / 帳密寫進檔案或 commit。
- 設定 `base` 後之後只要 push 主分支就會自動重新部署，不必再手動跑部署指令。
- `base` 會影響本機 `npm run dev` 的路徑；若本機開發覺得路徑怪怪的跟我說，可改用環境判斷 `base`。
