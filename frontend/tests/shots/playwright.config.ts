import { defineConfig, devices } from "@playwright/test"

// F《專案測試報告》〈壹、一〉畫面操作個案的截圖。不是測試，不在 test-all.sh 與一般 E2E 裡執行。
// 截圖裡的帳號、隊伍與賽事名稱固定（不帶亂數字尾），所以每次都要用全新的資料庫。
// 執行（repo 根目錄，Git Bash；先停掉平常的 compose，避免連接埠衝突）：
//   docker compose -p flow-shots up -d --build --wait
//   MSYS_NO_PATHCONV=1 docker compose -p flow-shots --profile e2e run --rm \
//     -v "$(pwd -W)/docs/final/shots/F:/out" e2e bunx playwright test -c tests/shots/playwright.config.ts
//   docker compose -p flow-shots down -v
// 獨立的 compose 專案（-p flow-shots）有自己的資料庫，不會動到平常開發用的資料；跑完用 down -v 刪掉。
// 截圖寫到 docs/final/shots/F/<個案編號>.png；畫面改版後重跑即可全部更新。
export default defineConfig({
  testDir: ".",
  testMatch: /.*\.shots\.ts$/,
  globalSetup: "../e2e/support/proxy.ts",
  outputDir: "../../test-results/shots",
  workers: 1,
  retries: 0,
  reporter: [["list"]],
  use: {
    baseURL: process.env.PLAYWRIGHT_BASE_URL ?? "http://localhost:5173",
    ...devices["Desktop Chrome"],
    // 截圖統一桌機寬度、明亮版（明亮版在每個 context 的 init script 設定）
    viewport: { width: 1280, height: 800 },
    trace: "retain-on-failure",
  },
})
