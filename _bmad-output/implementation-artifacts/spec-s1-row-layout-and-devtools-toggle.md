---
title: 'S1 賽事列表改整列式清單，開發工具預設隱藏'
type: 'feature'
created: '2026-12-09'
status: 'done'
route: 'oneshot'
review_loop_iteration: 0
context: []
---

<frozen-after-approval reason="human-owned intent — do not modify unless human renegotiates">

## Intent

**Problem:** S1 賽事列表（`/`）的卡片用 `md:grid-cols-2`，又依狀態分組；每組通常只有一兩場賽事，所以桌機上卡片只佔左半，右半邊空白。另外，compose 跑的是 Vite 開發模式，TanStack Router 與 React Query 的 Devtools 浮動按鈕會出現在右下角，Demo 時也會看到。

**Approach:** 每場賽事改為一整列、滿版寬：桌機（`md` 以上）名稱與標籤在左，遊戲、名額、報名期間、開賽時間橫向排成欄位；手機退回現在的單欄卡片。保留依狀態分組（FR-34）、整列是連往 S2 的連結、尚未開放時另顯示「報名開始」。Devtools 改由環境變數 `VITE_SHOW_DEVTOOLS=true` 才顯示，預設隱藏。

**Decisions（使用者，2026-12-09）：**
- 從三個方案（整列式清單、狀態篩選＋三欄網格、主欄列表＋右側近期時程）中選擇整列式清單。
- `TournamentList.tsx` 屬 B 的 tournaments 模組（Story 2.4）。使用者決定由 A 修改：新增 `TournamentRow.tsx` 元件，`TournamentList` 只把卡片與網格換成它；PR 說明列出動到 B 的檔案並請 B 審查。
- Devtools 加開關、預設隱藏，不直接移除。
- 依使用者先前的決定，本 Story 不做 code review，留待最後統一審查。

</frozen-after-approval>

## Implementation Notes

- 新增 `frontend/src/features/tournaments/TournamentRow.tsx`：`TournamentRow` 與外層 `<ul>` 用的 `TOURNAMENT_ROWS_CLASS`。原本 `TournamentList.tsx` 裡的 `Field`、`TournamentCard` 移到這裡改寫；`TournamentList` 只換掉 import、`<ul>` 的 class 與列元件（B 的檔案，PR 說明列出）。
- 寬螢幕（`lg`，1024 px 以上）用 CSS subgrid：`ul` → `li` → 連結 → `dl` 一路沿用同一組欄。沒用 `display: contents`，因為它在部分瀏覽器會拿掉 `dl` 的語意。subgrid 是 Baseline 廣泛支援（2023-09 起）。
- 意外：第一版四個欄位用 `auto` 寬度，但每個狀態分組是各自的 `<ul>`，不同分組的欄位沒有上下對齊；而且 subgrid 會被連結自己的 `gap-3` 覆蓋欄距，欄位擠在右邊。改為固定欄寬（8rem／5rem／18rem／10rem），並在每一層 subgrid 再設一次 `lg:gap-x-8`。
- 尚未開放的賽事：寬螢幕不另顯示「報名開始」欄（`lg:hidden`），因為報名期間的起點就是報名開始時間；窄螢幕照舊顯示，單元測試的文字斷言不變。
- 選 `lg` 而不是 `md` 當切換點：四個欄位固定寬度加欄距約 46rem，768 px 寬放不下。
- Devtools：`__root.tsx` 以 `import.meta.env.VITE_SHOW_DEVTOOLS === "true"` 決定是否掛上；`compose.yml` 的 frontend 環境變數預設 `false`，`.env.example`、`vite-env.d.ts` 一併補上。
- 驗證：biome、typecheck 通過；前端單元測試 84 個檔案、1,278 個測試全部通過；Chrome 無頭截圖 1024、1440 px 檢查對齊；暫時寫一支 Playwright 測試在 desktop 與 mobile-375 檢查沒有橫向捲動並截圖（2 passed），檢查完已刪除。
- 依使用者決定不做 code review（見 Decisions）。

## 後續變更（使用者，2026-12-09）

- 使用者看過整列式清單後覺得不好看，改回上一版的卡片樣式，但要求兩場賽事一排，解決右半邊空白。上面 frozen 區塊的「整列式清單」決定由這次取代（待人工更新 frozen 區塊）。
- 做法：刪除 `TournamentRow.tsx`，`TournamentList.tsx` 還原成上一版卡片，外層分組改成桌機兩欄格線：只有一場賽事的分組佔半欄，相鄰兩組並排；兩場以上的分組佔滿整列，組內卡片兩兩一排。保留依狀態分組與 h2 標題（既有測試不變）。卡片加 `h-full`，並排時等高。
- Devtools 開關不變。
- 驗證：biome、tsc 通過；`tournament-pages.test.tsx` 21 個測試通過；Chrome 無頭 1440 px 截圖確認「開放報名」「賽程已公布」兩組並排。
