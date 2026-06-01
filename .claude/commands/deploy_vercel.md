---
description: 把本地專案部署到 Vercel，完成後回報可瀏覽的 URL
---

# 部署到 Vercel

把目前這個本地專案部署到 Vercel，部署成功後把線上 **URL** 回報給我，讓我能直接打開看部署後的樣子。

本專案是 **Vite + React** 的靜態 SPA：

- build 指令：`npm run build`
- 輸出目錄：`build`（注意不是預設的 `dist`）

請依照下列步驟執行，每一步若失敗就停下來向我說明原因，不要硬闖下一步。

## 步驟

1. **確認前置作業**
   - 確認 repo 可建置：先跑 `npm install`，再跑 `npm run build`，確認 `build/` 有正確產出。build 失敗就先回報錯誤、不要繼續部署。
   - 用 `npx vercel --version` 檢查 Vercel CLI 是否可用（本機未全域安裝也沒關係，一律用 `npx vercel`，不要自行 `npm i -g`）。

2. **確認登入狀態**
   - 跑 `npx vercel whoami` 看是否已登入。
   - 若未登入，**不要** 自己跑 `npx vercel login`（那是互動式流程，需要我本人操作）。請提示我在輸入框輸入：`! npx vercel login`，由我自己完成登入後再請你繼續。

3. **建立 / 確認 Vercel 設定**
   - 確認專案根目錄有 `vercel.json`。若沒有，請建立一份，內容對應本專案的靜態 SPA 設定：
     ```json
     {
       "buildCommand": "npm run build",
       "outputDirectory": "build",
       "rewrites": [{ "source": "/(.*)", "destination": "/index.html" }]
     }
     ```
     （`rewrites` 讓 SPA 路由 fallback 到 `index.html`。）

4. **部署到 production**
   - 跑 `npx vercel --prod --yes`。
     - `--yes` 會用預設值跳過互動式提問（首次部署會自動建立並連結 Vercel 專案）。
     - 若 CLI 仍要求互動輸入（例如選擇 scope / 專案名稱）而卡住，停下來把它問的問題轉述給我，由我決定。

5. **回報結果**
   - 部署成功後，從 CLI 輸出中抓出 **Production URL**（`https://....vercel.app`）。
   - 把這個 URL 清楚地貼給我。
   - 接著用 Playwright MCP 開啟該 URL 並截圖，讓我直接看到部署後的線上畫面；若 Playwright 不可用，至少用 `curl -sI <url>` 確認回應為 200 並回報。

## 注意

- 全程使用繁體中文回報。
- 不要把任何 token / 帳密寫進檔案或 commit。
- 部署過程若產生 `.vercel/`，確認它已被 `.gitignore` 忽略（通常 Vercel 會自動加），避免被提交。
