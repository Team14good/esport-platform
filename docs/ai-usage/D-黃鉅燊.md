# 黃鉅燊 的 AI 使用紀錄

格式與等級定義見 [README](README.md)。只在檔尾新增，最新的在最下面。

### 2026-10-28｜專案管理與流程／改善 AI 工作流程｜盤點 BMAD 文件，修正 epic context 每次都重新產生

- Story／範圍：PR #1
- 工具：Claude Code（Opus 5.5）
- 怎麼用：請 AI 盤點 repo 的文件與架構，確認是否符合 BMAD；先開分支提出方案，討論後再執行
- AI 產出：盤點報告；刪除 2 份備份（共 5756 行）；`_bmad/custom/bmad-build.toml` 與 `bmad-build-auto.toml`
- 人做了什麼：決定處理範圍與協作原則（標準軟體工程流程、對 AI 協作友善）
- 驗證：實際執行 BMAD 的 render，確認規則有注入 workflow；在分支上模擬判斷，結果是「context 有效、不重新產生」
- 問題與修正：AI 讀 bmad-build 的步驟時發現，它用檔案修改時間判斷 epic context 是否過期，但 git 不保存檔案時間，所以每個人 clone 或 pull 後都會被判定過期而重新產生（這可能是組長 token 燒很快的原因之一）。改成依 git commit 判斷。另外發現 `epics.backup-*.md` 會被 `*epic*` 檔名比對抓到，可能被當成需求來源讀進去
- 成熟度：L5（用 AI 找出並修正 AI 工作流程本身的缺陷，有驗證）
- 證據：PR #1（squash commit `97bfb90`）、`_bmad/custom/bmad-build.toml`

### 2026-10-28｜測試／CI｜每個 PR 自動跑全部測試，並擋下 AI 常漏的兩種錯誤

- Story／範圍：PR #1
- 工具：Claude Code（Opus 5.5）、GitHub Actions
- 怎麼用：請 AI 依 README 的測試指令寫 CI，另外檢查 Alembic 只有一個 head、API client 與後端一致
- AI 產出：`.github/workflows/ci.yml`（10 個步驟）
- 人做了什麼：把 repo 改成 public（CI 不受分鐘數限制），決定直接合併
- 驗證：PR 上實際跑 CI，接著 `main` 上再跑一次，兩次都全綠
- 問題與修正：CI 第一次執行就抓到 `main` 上的真實錯誤：Story 1.5 的 Code Review 修正改了後端 docstring，但沒有重新產生 `frontend/src/client`。這是 AI 實作時漏掉、人工審查也沒看出來的，已補一個 commit 修正
- 成熟度：L5（以外部自動驗證取代「AI 自己說測試通過」，並實際擋下 AI 的錯誤）
- 證據：PR #1、GitHub Actions run `40710158556`（失敗）與 `40712474316`（main，成功）

### 2026-10-28｜專案管理與流程／協作規則｜讓四個人的 Claude Code 照同一套流程協作

- Story／範圍：PR #1、本紀錄機制
- 工具：Claude Code（Opus 5.5）、GitHub CLI
- 怎麼用：請 AI 依標準軟體工程流程定案協作規則，並寫成每個人的 Claude 都會讀到的規則
- AI 產出：CONTRIBUTING 第 3 節（Draft PR 即認領、Squash merge、合併前改 `done`）、`CLAUDE.md` 的 Git 規則、PR 範本、CODEOWNERS、`main` 的保護規則；本資料夾的 AI 使用紀錄格式，以及 BMAD 結束時自動提示記錄的 `on_complete`
- 人做了什麼：完成 repo 轉移到 Team14good；提供分工與成員對應；提出要記錄 AI 使用情形
- 驗證：PR #1 在 approve 前被 GitHub 擋下（`BLOCKED / REVIEW_REQUIRED`），確認保護規則有生效
- 問題與修正：CODEOWNERS 中兩位組員的帳號是 AI 依帳號名稱推斷的，已請使用者確認無誤
- 成熟度：L4（AI 把協作規則同時寫成給人看的文件和給 AI 讀的規則，並由 GitHub 強制執行）
- 證據：PR #1、`CONTRIBUTING.md`、`CLAUDE.md`、`docs/ai-usage/`

### 2026-10-29｜程式／商業規則實作｜Story 5.3 第一階段：逐局比分與系列結果規則（scoring.py，含 5.4）

- Story／範圍：Story 5.3（第一階段，含 5.4 的送出條件），PR #8
- 工具：Claude Code（Opus 5.5）、BMAD `bmad-build`、子代理（與 5.1 在兩個 git worktree 平行實作）
- 怎麼用：AI 讀 Story 5.3、5.4 寫 spec，主動推演「送出前可覆寫某一局」會出什麼問題；核准後由子代理實作、三個審查代理審查
- AI 產出：`competition/scoring.py`（勝局門檻、單局輸入檢查、能否登錄／覆寫／刪除第 N 局、系列結果與能否送出）、`tests/competition/test_scoring.py`（134 個測試，含 BO1～7 隨機登錄、覆寫、刪除的性質測試與手寫案例表）
- 人做了什麼：核准 spec；決定「會造成多餘局的覆寫要拒絕，另外允許送出前刪除最後一局」
- 驗證：全套 387 個測試通過，`scoring.py` 分支覆蓋率 100%；拿掉多餘局檢查 → 11 個測試失敗，勝局門檻算錯 → 30 個失敗
- 問題與修正：PRD 只寫「以同一局號覆寫、系列結果跟著重算」（還標了 [ASSUMPTION]）。AI 推演出 BO3 已登錄 a、b、a 時把第 1 局改成 b，b 在第 2 局就贏了、第 3 局變成不該存在的局；若只禁止這種覆寫，裁判輸錯時會無法自行修正，所以提出三個選項交給人決定。審查代理又指出性質測試的預期邏輯與程式分支相同（5.5 犯過的同一個錯），已另加手寫的固定案例表
- 成熟度：L4（spec 階段推演出原文沒想到的狀態並交給人決定；多代理審查）
- 證據：PR #8、`spec-5-3-score-rules.md` 的 Review Triage Log

### 2026-10-29｜程式／前端元件｜Story 5.3：Score entry panel（含 5.4 的送出與 AlertDialog）

- Story／範圍：Story 5.3（第一階段之二，含 5.4 的送出），PR #8
- 工具：Claude Code（Opus 5.5）、BMAD `bmad-build`、子代理、Vitest＋Testing Library
- 怎麼用：AI 依 UX-DR31、EXPERIENCE.md〈比分登錄（S24）〉與 mockup 寫 spec，元件只吃 props、系列結果由後端 `scoring.py` 計算後傳入，前端不重寫規則；新增共用的 shadcn AlertDialog
- AI 產出：`ScoreEntryPanel.tsx`、`components/ui/alert-dialog.tsx`、54 個元件與單元測試
- 人做了什麼：核准 spec 與 AI 補的錯誤訊息文字（例如「這樣修改後，後面的局就不需要打了。請先刪除後面的局再修改」）
- 驗證：新增測試全過，整體 216 個通過，build、biome、`bun install --frozen-lockfile` 通過；拿掉「編輯中不能送出」→ 2 個測試失敗
- 問題與修正：實作子代理自己發現「正在修改某一局時仍可送出系列結果，未存的修改會被丟掉」並回報，三個審查代理也都指出；送出後無法再改，屬於最嚴重的一項，改為編輯中停用送出並說明原因。審查也抓到中文輸入法的全形數字會被整個清空、沒有對應文字的錯誤代碼會完全沒有訊息。另有一個依審查要求新增的測試，子代理以 mutation 證明它不可能失敗（對話框第一次點擊就關閉），因此刪除而不是保留一個假的測試
- 成熟度：L4（多代理審查、mutation 驗證，刪除無效測試）
- 證據：PR #8、`spec-5-3-score-entry-panel.md` 的 Review Triage Log
### 2026-10-29｜程式／商業規則實作｜Story 5.1 第一階段：隊長報到的時間規則（checkin.py）

- Story／範圍：Story 5.1（第一階段），PR #7
- 工具：Claude Code（Opus 5.5）、BMAD `bmad-build`、子代理（與 5.3 在兩個 git worktree 平行實作）
- 怎麼用：AI 讀 Story 5.1 與 epic context 寫 spec，寫的時候主動找出原文沒講清楚的地方交給人決定；核准後由不帶對話脈絡的子代理實作，三個審查代理審查
- AI 產出：`competition/checkin.py`（報到開放時間、能否報到與原因代碼、賽事開始時間）、`tests/competition/test_checkin.py`（38 個測試）
- 人做了什麼：核准 spec；決定「棄權期限一到就不能報到，即使系統還沒判棄權」
- 驗證：全套 291 個測試通過，`checkin.py` 分支覆蓋率 100%；故意改錯期限邊界 → 2 個測試失敗，改錯提前時間 → 12 個失敗
- 問題與修正：PRD 只寫「過了棄權期限判棄權」，沒寫期限到了、worker 還沒執行的那一兩分鐘能不能報到；照原文實作，遲到幾十秒的隊伍可能因 worker 晚跑而逃過棄權。AI 在寫 spec 時就列為問題交給人決定。審查代理另外發現性質測試只檢查「允許或拒絕」、沒檢查拒絕原因，原因順序寫錯也不會被發現，已改為逐項比對
- 成熟度：L4（spec 階段主動找出需求缺口；平行子代理實作與多代理審查）
- 證據：PR #7、`spec-5-1-check-in-rules.md` 的 Review Triage Log

### 2026-10-29｜程式／前端元件｜Story 5.1：Check-in panel（後端未完成前先做只吃 props 的元件）

- Story／範圍：Story 5.1（第一階段之二），PR #7
- 工具：Claude Code（Opus 5.5）、BMAD `bmad-build`、子代理（與 Score entry panel 在兩個 worktree 平行實作）、Vitest＋Testing Library
- 怎麼用：後端 API 要等上游，AI 讀 UX-DR30、EXPERIENCE.md、mockup 寫 spec，把元件做成只吃 props、動作用 callback；倒數留插槽給 Epic 2 的共用元件，不重複實作
- AI 產出：`CheckInPanel.tsx`、`match-time.ts`（台北時間格式）、29 個元件與單元測試
- 人做了什麼：核准 spec 與 AI 補的介面文字
- 驗證：新增測試全過，整體 191 個通過，build、biome 通過；拿掉連按防護 → 測試失敗
- 問題與修正：三個審查代理指出：對手未定時元件根本無法表示（props 要求兩隊都有名稱）、觀眾看不到「對手確定後才能報到」、時間字串錯誤會讓整頁當掉；Verification Gap 代理證明「連按只送出一次」的測試拿掉防護也會通過（第二次點擊時按鈕已停用）。子代理第一次補的測試仍抓不到，改成在同一個 `act()` 裡連點兩次才有效。另外發現兩個分支各自寫的 `match-time.ts` 行為相同但內容不同，合併時會衝突，已統一成同一份
- 成熟度：L4（平行子代理實作、多代理審查、mutation 驗證）
- 證據：PR #7、`spec-5-1-check-in-panel.md` 的 Review Triage Log

### 2026-10-29｜測試／測試穩定性｜確認前端舊測試的偶發失敗不是新元件造成的

- Story／範圍：Story 5.1、5.3 前端元件驗證
- 工具：Claude Code（Opus 5.5）、Docker、Vitest
- 怎麼用：新元件加入後整體單元測試出現 4～32 個失敗，全在登入、註冊等舊測試；AI 在沒有任何前端改動的分支與新分支上，以相同條件各跑兩次比較
- AI 產出：對照結果與 deferred-work 項目
- 人做了什麼：無（AI 自行判斷是否阻擋合併）
- 驗證：未改動的分支第一次 14 個失敗、第二次全過；新分支第一次 7 個失敗、第二次 191 個全過。證明是既有的冷啟動逾時，不是新程式造成
- 問題與修正：子代理第一次回報時只說「應該是負載」；若直接採信或為了讓測試通過去改舊測試，都可能掩蓋真正的問題。對照實驗後才記入 deferred-work，並寫下可能的修法
- 成熟度：L4（以對照實驗取代「看起來像是負載」的猜測）
- 證據：`deferred-work.md` 的前端測試冷啟動項目
### 2026-10-29｜程式／商業規則實作｜Story 4.3 第一階段：排定與修改場次時間的規則（schedule.py）

- Story／範圍：Story 4.3（第一階段），PR #5
- 工具：Claude Code（Opus 5.5）、BMAD `bmad-build`、子代理
- 怎麼用：上游資料表還沒合併，先請 AI 寫 spec，把排程規則抽成不碰資料庫的純函式；人核准 spec 後交給不帶對話脈絡的子代理實作
- AI 產出：`competition/schedule.py`（各輪開始時間與順延提示、棄權期限、修改時間的允許範圍與檢查）、`tests/competition/test_schedule.py`（83 個測試）
- 人做了什麼：核准 spec；在審查發現需求缺口時決定「修改時間的上下限都要扣掉比賽長度」
- 驗證：全套 336 個測試通過，`schedule.py` 分支覆蓋率 100%，ruff 與 mypy 通過
- 問題與修正：第一版只檢查「不早於現在、不晚於下一場」，可以把一場改到和勝隊下一場同時開始，或把準決賽排到 8 強賽之前。原 spec 漏掉了這點，AI 實作也照著漏，測試全綠，是審查代理 Blind Hunter 抓出來的。AI 沒有自己猜，而是把它列為需求缺口交給人決定，之後撤回程式、改 spec、重新實作
- 成熟度：L4（spec → 子代理實作 → 多代理審查 → 人決定需求缺口 → 重做）
- 證據：PR #5、`spec-4-3-schedule-rules.md` 的 Spec Change Log 與 Review Triage Log #1、#2

### 2026-10-29｜測試／審查與測試充分性｜兩輪多代理審查加 mutation 測試，確認 4.3 的測試抓得到錯誤

- Story／範圍：Story 4.3（第一階段），PR #5
- 工具：Claude Code（Opus 5.5）、BMAD `bmad-build` 的三個平行審查代理（Blind Hunter、Edge Case Hunter、Verification Gap）
- 怎麼用：每輪實作後由三個互不知道實作過程的代理審查；人逐項判定真偽與處理方式，寫進 spec 的 Review Triage Log
- AI 產出：第 1 輪 19 項、第 2 輪 23 項發現；第 2 輪修正 8 項（補 8 個測試、改回傳型別、拿掉會讓錯誤呼叫默默通過的預設值）
- 人做了什麼：認可每一項判定；其中型別、溢位、沒檢查場次狀態等被判為不屬實，理由寫在紀錄裡
- 驗證：故意把程式改錯再跑測試。拿掉 `delayed_by` 的下限 0 → 12 個測試失敗；調換原因代碼的判斷順序 → 1 個測試失敗。這兩個錯誤在第 2 輪修正前都不會被測試發現
- 問題與修正：子代理一開始把修改後的測試掛載到容器裡錯的目錄，跑到的是舊檔，回報 78 個測試通過。它注意到測試數沒有增加，改掛正確的目錄重跑才得到 83 個。這說明要看測試數有沒有變，不能只看「全部通過」
- 成熟度：L5（用 mutation 驗證測試本身，而不是相信「全綠」）
- 證據：PR #5、`spec-4-3-schedule-rules.md` 的 Verification 結果
### 2026-10-29｜設計／介面設計｜competition 模組介面約定

- Story／範圍：CONTRIBUTING 6.5 約定介面（PR #3）
- 工具：Claude Code（Opus 5.5）
- 怎麼用：請 AI 讀 D 物件設計文件、B 文件的 MATCH 資料表與 epic 4～6 context，整理出 competition 對外提供與向上游要求的函式
- AI 產出：`contracts/competition.md`，內容包括 4 個 schema、2 個 HTTP API、12 個公開函式、6 個事件，以及要 tournaments、registration 提供的 12 個函式
- 人做了什麼：決定先約定介面、讓各模組不必等上游，請 A、B、C 審查
- 驗證：未記錄（等組員在 PR #3 確認）
- 問題與修正：AI 整理時發現設計文件沒有指定申訴相關函式（`mark_appealed` 等）由誰實作，列為待確認問題請 B 回覆；後來 4.1 實作時發現約定的 `is_bye` 不足以表示是哪一方輪空、輪次名「準決賽」與 UX 文件的「4 強」不一致，已在 PR #3 補一個 commit 修正
- 成熟度：L3（AI 依設計文件產出介面，人決定協作方式）
- 證據：PR #3、`_bmad-output/implementation-artifacts/contracts/competition.md`

### 2026-10-29｜程式／程式生成｜Story 4.1 第一階段：對戰表產生器 bracket.py

- Story／範圍：4.1 第一階段（PR #4）
- 工具：Claude Code（Opus 5.5）＋ bmad-build（spec → 實作子代理）
- 怎麼用：上游 2.2、3.x 還沒完成，請 AI 先做不碰資料庫的純函式。bmad-build 先寫 spec，人核准後交給沒有對話脈絡的子代理實作
- AI 產出：`backend/app/modules/competition/bracket.py`（`plan`、`assign`、`round_name`、`source_label`），以及 `tests/competition/test_bracket.py`（146 個測試案例，2～64 隊逐一檢查）
- 人做了什麼：在 spec checkpoint 核准；決定 spec 超過建議長度時保留不拆
- 驗證：全部 399 個後端測試通過；`bracket.py` 分支覆蓋率 100%（48 個分支，要求 90%）；lint 通過
- 問題與修正：AI 在 spec 初稿漏掉範本規定的 3 個區段，審查時才補回；輪次名稱兩份需求文件不一致（epic context 寫「準決賽」、UX 寫「4 強」），AI 以 UX 文件為準並記在 spec
- 成熟度：L4（spec → 實作 → 多審查者 → 自動驗證，人只在 checkpoint 決策）
- 證據：`_bmad-output/implementation-artifacts/spec-4-1-bracket-generator.md`

### 2026-10-29｜測試／測試審查與突變測試｜三位 AI 審查者找出測試沒釘住的規則

- Story／範圍：4.1 第一階段
- 工具：Claude Code（Opus 5.5）＋ bmad-build 的 3 位審查者（Blind Hunter、Edge Case Hunter、Verification Gap）
- 怎麼用：3 位沒有對話脈絡的審查子代理平行審查 diff；主代理逐項查證、判定後，把要修的交回實作子代理
- AI 產出：16 項發現。7 項修正（都是測試與 docstring）、1 項在完成步驟處理、3 項判定不屬實、2 項不修，分類紀錄寫在 spec 的 Review Triage Log
- 人做了什麼：未介入（依 bmad-build 規則，沒有需求缺口就不需要人決定）
- 驗證：主代理自己做突變測試。把輪空分散改成依序排列 → 39 個測試失敗；把季軍賽來源改錯 → 62 個測試失敗。兩者在修正前都不會被抓到
- 問題與修正：**實作子代理的測試全綠、覆蓋率 100%，但沒有真正驗證「輪空交替落在上、下半區」**：13 隊與 10 隊兩種順序結果相同，換掉演算法測試也不會失敗。Verification Gap 審查者指出這點，主代理用 14 隊補上精確測試，再用突變測試證明新測試有效。這個案例說明覆蓋率 100% 不等於規則有被驗證
- 成熟度：L5（以多個獨立 AI 審查者加上突變測試，抓出 AI 自己寫的測試的盲點）
- 證據：spec 的 Review Triage Log 與 Implementation Notes
### 2026-10-29｜程式／商業規則實作｜Story 4.3 第一階段：排定與修改場次時間的規則（schedule.py）

- Story／範圍：Story 4.3（第一階段），PR #5
- 工具：Claude Code（Opus 5.5）、BMAD `bmad-build`、子代理
- 怎麼用：上游資料表還沒合併，先請 AI 寫 spec，把排程規則抽成不碰資料庫的純函式；人核准 spec 後交給不帶對話脈絡的子代理實作
- AI 產出：`competition/schedule.py`（各輪開始時間與順延提示、棄權期限、修改時間的允許範圍與檢查）、`tests/competition/test_schedule.py`（83 個測試）
- 人做了什麼：核准 spec；在審查發現需求缺口時決定「修改時間的上下限都要扣掉比賽長度」
- 驗證：全套 336 個測試通過，`schedule.py` 分支覆蓋率 100%，ruff 與 mypy 通過
- 問題與修正：第一版只檢查「不早於現在、不晚於下一場」，可以把一場改到和勝隊下一場同時開始，或把準決賽排到 8 強賽之前。原 spec 漏掉了這點，AI 實作也照著漏，測試全綠，是審查代理 Blind Hunter 抓出來的。AI 沒有自己猜，而是把它列為需求缺口交給人決定，之後撤回程式、改 spec、重新實作
- 成熟度：L4（spec → 子代理實作 → 多代理審查 → 人決定需求缺口 → 重做）
- 證據：PR #5、`spec-4-3-schedule-rules.md` 的 Spec Change Log 與 Review Triage Log #1、#2

### 2026-10-29｜測試／審查與測試充分性｜兩輪多代理審查加 mutation 測試，確認 4.3 的測試抓得到錯誤

- Story／範圍：Story 4.3（第一階段），PR #5
- 工具：Claude Code（Opus 5.5）、BMAD `bmad-build` 的三個平行審查代理（Blind Hunter、Edge Case Hunter、Verification Gap）
- 怎麼用：每輪實作後由三個互不知道實作過程的代理審查；人逐項判定真偽與處理方式，寫進 spec 的 Review Triage Log
- AI 產出：第 1 輪 19 項、第 2 輪 23 項發現；第 2 輪修正 8 項（補 8 個測試、改回傳型別、拿掉會讓錯誤呼叫默默通過的預設值）
- 人做了什麼：認可每一項判定；其中型別、溢位、沒檢查場次狀態等被判為不屬實，理由寫在紀錄裡
- 驗證：故意把程式改錯再跑測試。拿掉 `delayed_by` 的下限 0 → 12 個測試失敗；調換原因代碼的判斷順序 → 1 個測試失敗。這兩個錯誤在第 2 輪修正前都不會被測試發現
- 問題與修正：子代理一開始把修改後的測試掛載到容器裡錯的目錄，跑到的是舊檔，回報 78 個測試通過。它注意到測試數沒有增加，改掛正確的目錄重跑才得到 83 個。這說明要看測試數有沒有變，不能只看「全部通過」
- 成熟度：L5（用 mutation 驗證測試本身，而不是相信「全綠」）
- 證據：PR #5、`spec-4-3-schedule-rules.md` 的 Verification 結果

### 2026-10-31｜專案管理／審查｜盤點組員 PR、審查上游約定與他人 PR、解掉合併衝突

- Story／範圍：PR #4、#6、#9、#10、#12、#13、#14
- 工具：Claude Code（Opus 5.5）、`gh` CLI、審查子代理
- 怎麼用：AI 盤點全組 PR 與分支，對照自己的 competition 程式檢查 B 的 tournaments 約定（#14）與 2.2 的狀態轉換表；另派一個子代理在容器裡審 A 的 4.6、5.8 前端
- AI 產出：#14 核准（附兩點 competition 端的處理方式）；#13 審查意見、#12 要求修改（場次卡連結的可及名稱只剩「M3」）；發現 1.7 與 2.1 的遷移會形成兩個 Alembic head，在 #9、#10 提醒；把 main 合進 #4、把 #4 合進 #6，解掉衝突
- 人做了什麼：授權 AI 處理全部後續；決定把約定的 `bye_side` 改成 `bye_a`／`bye_b`
- 驗證：#4、#6 由 CONFLICTING 變為 MERGEABLE；對戰樹與場次相關的前端測試 50 個（#13）、139 個（#12）在容器裡通過
- 問題與修正：審 A 的前端時才發現**我自己寫的約定有漏洞**：`bye_side` 只能標一方，但輪空多於 P÷4（9、10 隊等）時第二輪會有兩方都來自輪空的場次；A 的假資料剛好把這種情況丟掉，所以雙方的測試都沒抓到。審查子代理則把全套前端測試的逾時失敗歸因於環境，但沒在 base 上做對照，這點在審查意見中如實註明
- 成熟度：L4（AI 跨 PR 對照約定與實作，發現單看一個 PR 看不出的問題）
- 證據：PR #12、#13、#14 的審查，#9、#10 的留言

### 2026-10-31｜程式／後端實作｜Story 4.1 第二階段：對戰表資料表、抽籤 service 與 API

- Story／範圍：Story 4.1（第二階段），分支 `story/4-1-draw`（疊在 B 的 2.2 上）
- 工具：Claude Code（Opus 5.5）、BMAD `bmad-build`、實作子代理、3 個平行審查子代理
- 怎麼用：AI 寫 spec，人核准範圍與分支基底後交給不帶對話脈絡的子代理實作；C 的 registration 函式還沒寫，用轉接檔在呼叫時查找，缺少時回 503，測試用替身
- AI 產出：Bracket、Match 兩張表與遷移；`draw()`（鎖賽事、提前抽籤先呼叫截止補位、排定各輪時間、設定棄權期限、轉為已公布、操作紀錄與事件）、`transition_match`、`start_forfeit_clock`、公開對戰樹；抽籤與公開對戰樹兩支 API；前端 client 重新產生；84 個新測試
- 人做了什麼：核准 spec；決定 `bye_a`／`bye_b` 與空缺方不顯示待定字串；決定「開賽時間已過就拒絕抽籤」
- 驗證：容器內全套 784 個測試通過，ruff、mypy、ty 通過；competition 分支覆蓋率 100%；突變檢查（拿掉 `start_forfeit_clock`、允許 `confirmed→live`）各有測試失敗
- 問題與修正：實作子代理遇到 spec 沒寫的「兩方都輪空」時，自己把約定改成 `"both"`，沒有回報需求缺口；主代理改請人決定，改用兩個布林值。Edge Case Hunter 抓出「開賽時間已過仍可抽籤，第一輪會排在過去」，屬於需求缺口，交給人決定。Verification Gap 指出兩個 503 測試只是因為這個分支的 registration 剛好沒有函式才通過，C 合併後會壞掉，改用 `delattr` 固定前提
- 成熟度：L4（spec → 子代理實作 → 多代理審查 → 人決定需求缺口 → 修正）
- 證據：`spec-4-1-draw-backend.md` 的 Spec Change Log、Review Triage Log（19 項）、Implementation Notes

### 2026-10-29｜程式／商業規則實作｜Story 5.5 第一階段：晉級推進與名次規則（progression.py）

- Story／範圍：Story 5.5（第一階段，含 5.6 的季軍賽、雙方棄權與名次規則），PR #6
- 工具：Claude Code（Opus 5.5）、BMAD `bmad-build`、子代理
- 怎麼用：Match 資料表要等上游合併，先把「確認一場後要做哪些變更」寫成純函式 `advance()`，回傳依序套用的變更清單；人核准 spec 後交給不帶對話脈絡的子代理實作
- AI 產出：`competition/progression.py`（填位、連鎖輪空、季軍賽取消、起算棄權期限、賽事結束與名次）、`tests/competition/test_progression.py`（77 個測試，含 2～32 隊隨機打到結束的性質測試）
- 人做了什麼：核准 spec；決定「決賽被取消資格時亞軍從缺」
- 驗證：全套 476 個測試通過，`progression.py` 分支覆蓋率 99%，ruff 與 mypy 通過
- 問題與修正：spec 寫「亞軍＝決賽的另一隊」，AI 照字面實作，結果被取消資格的隊伍會拿亞軍，與 PRD FR-22「亞軍從缺」矛盾。實作子代理在回報時列為疑點、審查代理 Blind Hunter 也獨立指出；AI 對照 PRD 後交給人決定，再撤回程式重做。測試沒抓到，是因為測試的「預期名次」照抄了程式的邏輯（等於自己改自己的考卷），重做時改為逐案寫死預期值
- 成熟度：L4（spec → 子代理實作 → 多代理審查 → 人決定需求缺口 → 重做）
- 證據：PR #6、`spec-5-5-progression-rules.md` 的 Spec Change Log 與 Review Triage Log #1、#2

### 2026-10-29｜測試／性質測試與 mutation｜用隨機賽事與故意改錯程式，驗證晉級規則的測試是否可靠

- Story／範圍：Story 5.5（第一階段），PR #6
- 工具：Claude Code（Opus 5.5）、pytest、三個平行審查代理
- 怎麼用：請 AI 以 4.1 的對戰表產生器產生 2～32 隊的賽事，隨機決定每場結果（含雙方棄權、取消資格）一路推進到結束，檢查不變式；再故意把程式改錯，確認測試會失敗
- AI 產出：性質測試的不變式（每場最後已確認或已取消、只結束一次、同一位置不填兩次、被取消資格的隊伍不再出場、季軍賽只在準決賽沒有勝隊時取消、每次新湊齊兩隊的場次剛好起算一次棄權期限）
- 人做了什麼：逐項認可兩輪共 41 項發現的判定（含實作子代理的 5 個疑點；合併後記成 16＋11 筆）
- 驗證：故意改錯程式：決賽取消資格仍給亞軍 → 25 個測試失敗；只對直接確認的下一場起算棄權期限 → 31 個失敗
- 問題與修正：第 1 輪的 Verification Gap 審查代理指出，性質測試只檢查「發出起算訊號時兩隊都在」，沒檢查「該發的都有發」；若程式漏掉連鎖輪空後湊齊的場次，測試仍全綠，那場比賽就永遠不會自動判棄權。重做時改成比對「新湊齊的場次集合＝起算訊號集合」
- 成熟度：L5（用性質測試、mutation 與獨立審查代理檢驗測試本身）
- 證據：PR #6、`spec-5-5-progression-rules.md` 的 Verification 結果

### 2026-10-31｜程式／後端實作｜Story 5.5、5.6 第二階段：確認結果、晉級推進、申訴期滿自動確認與賽事結束

- Story／範圍：Story 5.5、5.6（第二階段），分支 `story/5-5-confirm`（疊在 4.1 第二階段 #19 上）
- 工具：Claude Code（Opus 5.5）、BMAD `bmad-build`、實作子代理、3 個平行審查子代理
- 怎麼用：AI 寫 spec、人核准；子代理把第一階段 `progression.py` 算出的變更寫進資料庫，加上 worker 工作
- AI 產出：`confirm_match`、`advance`、`confirm_walkover`、`auto_confirm_expired`、`get_podium`；`Match.confirmed_at` 遷移與索引；`MatchResultConfirmed`、`MatchOpponentsDecided` 事件；公開對戰樹加名次；2、3、8、13 隊從抽籤到賽事結束的整合測試
- 人做了什麼：核准 spec
- 驗證：容器內全套 907 個測試通過，lint 通過，competition 分支覆蓋率 99%；突變檢查（不套用起算棄權期限、拿掉期限條件）各有 6 個測試失敗
- 問題與修正：子代理把「待開打的場次能不能 `confirm_match`」當成待確認問題，其實 spec 已寫明要擋，主代理直接答覆。審查抓到兩個測試全綠卻存在的問題：(1) 申訴期滿但沒有結果的場次會永遠排在最前面，worker 每輪都卡在它，原本的測試用 monkeypatch 只回一次候選而遮住問題；(2) 呼叫端照約定先鎖場次、`advance` 才鎖賽事，和 worker 的加鎖順序相反，可能死結。兩者都改掉並補上用真查詢的測試
- 成熟度：L4（spec → 子代理實作 → 多代理審查 → 修正）
- 證據：`spec-5-5-confirm-advance.md` 的 Review Triage Log（15 項）與 Implementation Notes

### 2026-10-31｜審查回應｜回應 A 對 #5～#8 的審查並修正

- Story／範圍：PR #5（4.3）、#6（5.5）、#7（5.1）、#8（5.3）第一階段
- 工具：Claude Code（Opus 5.5）、容器內的測試與突變檢查
- 怎麼用：逐條查證 A 的審查意見，能直接修的就修並證明測試抓得到
- AI 產出：#5 補兩個測試並註明準決賽改時間要考慮季軍賽（記入 deferred-work）；#7 拿掉 list 上不被支援的 `aria-disabled`；#8 把列內錯誤改成依內容清除，避免第二階段輪詢時錯誤訊息消失
- 人做了什麼：無（授權 AI 處理）
- 驗證：A 指出改錯也不會失敗的兩處，補測試後在容器裡實際改錯，各有 1 個測試失敗；score-entry-panel 46 個、check-in-panel 20 個測試通過，build 通過
- 問題與修正：A 發現第一階段的測試有盲點：兩個最小間隔在測試裡剛好都是 85 分，把其中一個換成另一個測試仍全過。這是 AI 寫測試時用了相同數值造成的，說明測試資料要刻意讓不同參數取不同值
- 成熟度：L4（人審查加上 AI 查證與突變驗證）
- 證據：PR #5～#8 的留言與 commit

### 2026-10-31｜程式／後端實作｜Story 5.8 後端：公開單場 API

- Story／範圍：5.8（A 的 S4 場次頁需要的後端），分支 `story/5-8-api`（疊在 #20 上）
- 工具：Claude Code（Opus 5.5）、BMAD `bmad-build`、實作子代理、3 個平行審查子代理
- 怎麼用：依 A 在 deferred-work 的請求與 A 前端的 `PublicMatchDetail` 型別寫 spec，人核准後子代理實作
- AI 產出：`GET /tournaments/{id}/matches/{id}`、`PublicMatchDetail` 等 schema、從公開對戰樹抽出共用的 `PublicMatch` 組法、12 個 API 測試、重新產生前端 client、約定文件
- 人做了什麼：核准 spec
- 驗證：容器內全套 919 個測試通過，lint 通過；突變檢查（同輪列表納入自己、拿掉場次所屬賽事檢查、同輪不過濾輪次）分別有 4、1、4 個測試失敗
- 問題與修正：審查指出測試只用 8 隊與 2 隊，都沒有輪空；而單場 API 只拿同輪場次去組隊名與來源，最容易在有輪空的對戰表出錯。補上 3、5、6 隊的對照測試（單場與整棵對戰樹逐欄相同）。其餘 10 點審查意見逐條判定駁回或延後，理由記在 spec
- 成熟度：L4（spec → 子代理實作 → 多代理審查 → 修正）
- 證據：`spec-5-8-public-match-api.md` 的 Review Triage Log（11 項）

### 2026-11-01｜程式／後端實作｜Story 5.1 第二階段：報到 API、給 5.2 的查詢與賽事開始 worker

- Story／範圍：5.1（第二階段），分支 `story/5-1-checkin`（疊在 #21 上）
- 工具：Claude Code（Opus 5.5）、BMAD `bmad-build`、實作子代理、3 個平行審查子代理
- 怎麼用：AI 寫 spec，列出兩個需要人決定的問題（報到時間是否公開、棄權候選是否排除兩隊都已報到）；人選定後子代理實作
- AI 產出：CheckIn 資料表與遷移、`POST`／`GET .../check-in`、`list_check_ins`、`list_forfeit_due`、worker 工作 `start_due_tournaments`、公開單場帶出報到時間、39 個測試、client 與約定文件
- 人做了什麼：回答兩個需求問題、核准 spec；授權 AI 合併已核准的 #5～#8
- 驗證：後端全套 1132 個測試通過、lint 通過；突變檢查（棄權候選不排除兩隊都報到、不捕捉唯一鍵衝突、不依期限排序）各有 1～2 個測試失敗
- 問題與修正：審查抓到三個測試全綠卻存在的問題：(1) 狀態查詢回傳大寫 API 錯誤碼，但第一階段的報到面板吃小寫原因代碼，直接接上會全部顯示成預設文字；(2) 重複送出撞唯一鍵時回 500；(3) 場次缺棄權期限時規則函式拋錯變成 500。另外，子代理回報一次無法重現的 3 個測試失敗，查明是主代理同時在另一個 worktree 跑測試、共用同一個測試資料庫造成，之後改成不同時跑
- 成熟度：L4（spec → 子代理實作 → 多代理審查 → 修正 → 突變驗證）
- 證據：`spec-5-1-check-in-backend.md` 的 Review Triage Log（18 項）

### 2026-11-03｜程式／審查｜5.2 逾時判棄權接上 worker；審查 B 的 #32（2.4 第二階段）

- Story／範圍：5.2 的 deferred 收尾（A 的 story，轉接層由 D 寫）；B 的 #32
- 工具：Claude Code（Opus 5.5）、1 個審查子代理（只給 #32 的差異與 spec，不給 AI 的判斷）
- 怎麼用：AI 先查出 `forfeit_job` 沒有註冊進 `JOBS`，worker 實際上不會判棄權，提出幾件可先做的事給人選；照 A 寫在 `forfeit_job.py` 檔頭的對照表寫轉接層，註冊工作並補用真資料表跑 `run_once` 的整合測試，連同「申訴期滿自動確認、推進晉級」一起測。#32 由子代理先審，AI 再讀測試程式確認最主要的一項
- AI 產出：`forfeit_adapter.py`、`jobs.py` 註冊、`test_judge_forfeits.py` 6 個測試；刪除已完成的 deferred 項目；#32 的核准與 2 項測試穩定度建議
- 人做了什麼：從 AI 列出的選項中選「寫轉接層」與「代審 #32」
- 驗證：全套後端 1392 個測試通過、lint 通過；故意把轉接層的「已取消」改成 `FINISHED`，取消賽事的測試會失敗，確認測試真的在檢查轉接層，之後還原
- 問題與修正：整合測試第一次有 2 個失敗，場次完全沒被判棄權、也沒有錯誤日誌。AI 判斷是工作找不到到期場次，追查發現自己寫的 fixture 沒有依賴 `frozen_clock`，抽籤時用的是真實時間，開賽日不是測試假設的 10/26；讓 fixture 依賴凍結時鐘後通過。#32 子代理指出「不顯示」的測試只等 spy 被呼叫就斷言，AI 讀程式確認 banner 在查詢 pending 時本來就回傳 null，這幾則測試可能在查詢完成前就通過，才寫進審查
- 成熟度：L3（AI 實作、驗證與審查，人決定做哪些）
- 證據：轉接層 PR 與 CI 紀錄、#32 審查紀錄

### 2026-11-03｜審查｜審查 A 的 #33（4.6 第二階段：S3 對戰表頁接上真資料）

- Story／範圍：4.6 第二階段（A 的 PR，D 代審；改了 13 個 D 也在改的 `features/competition` 檔案）
- 工具：Claude Code（Opus 5.5）、1 個審查子代理（只給 #33 的差異、spec 與後端合約）
- 怎麼用：子代理審輪詢狀態機、狀態對畫面、型別遷移與測試；AI 自己負責和 D 的鏈的整合風險：用 `git merge-tree` 試合 #33 與 D 的 7 支分支，再比對 main 與 D 鏈尾的 `PublicBracket`、`PublicMatch`、`PublicMatchDetail` 型別，確認 #33 刪掉 `bracket-types.ts` 後不會讓 D 的分支編譯失敗
- AI 產出：#33 的核准與 2 項不擋合併的建議
- 人做了什麼：同意代審 #33
- 驗證：7 支分支試合都沒有衝突；三個公開型別在 main 與 D 鏈尾完全相同；D 鏈沒有新檔 import `bracket-types`；#33 的 CI 通過。沒有在本機跑 #33 的前端測試
- 問題與修正：子代理指出「已有對戰表後又收到 404 會停在舊畫面」，並說 main 上沒有刪對戰表的程式所以觸發不了。這個判斷只看了 main，AI 另外查 D 鏈上的 `clear_for_replay` 與所有 `session.delete`，確認 D 未合併的程式也不會刪對戰表，才維持「低風險、不擋合併」
- 成熟度：L3（AI 審查與整合檢查，人決定是否代審）
- 證據：#33 審查紀錄

### 2026-11-03｜程式｜`list_forfeit_due` 排除已取消賽事（5.1 第二階段，#22）

- Story／範圍：5.1 第二階段提供給 5.2 的查詢函式
- 工具：Claude Code（Opus 5.5）
- 怎麼用：#34 把判棄權接上 worker 後，AI 指出已取消賽事的場次會一直停在待開打、每輪被鎖住再略過，提出改法給人選。competition 的 repository 規定不碰其他模組的資料表，所以 AI 沒有 join 賽事表，改成 repository 多回傳賽事 id，service 依賽事去重後用 tournaments 現成的 `get_tournament` 查狀態再過濾，沒有新增別人模組的函式
- AI 產出：`find_forfeit_due` 改回傳（場次 id, 賽事 id）、`list_forfeit_due` 過濾已取消賽事、1 個新測試（兩場同時到期的賽事、其中一場已取消）；合併到 #25、#26、#27、#34
- 人做了什麼：從 AI 列的選項中選這一項
- 驗證：#34 分支全套 1393 個、鏈尾 1513 個後端測試通過，lint 通過，各自只有一個 Alembic head；拿掉過濾條件時新測試會失敗，之後還原
- 問題與修正：第一次反向驗證沒有生效，因為 ruff 格式化把過濾那行拆成多行，AI 的字串替換沒有比對到，測試照樣通過；AI 發現替換腳本的 assert 失敗，看過格式化後的程式重新改寫才確認測試會失敗。另外有一次 `test_worker.py` 的 SIGTERM 測試失敗，單獨重跑 5 則全過，判斷是多個測試同時跑時的計時不穩，與這次改動無關
- 成熟度：L3（AI 提出並實作，人選擇要做的項目）
- 證據：#22、#34 的 CI 紀錄
### 2026-11-01｜程式／後端實作｜Story 5.3、5.4 第二階段：逐局比分資料表、登錄／刪除／送出 API

- Story／範圍：5.3、5.4（第二階段），分支 `story/5-3-referee`（疊在 #22 上）
- 工具：Claude Code（Opus 5.5）、BMAD `bmad-build`、實作子代理、3 個平行審查子代理
- 怎麼用：AI 讀第一階段規則與現有程式後寫 spec，列出兩個需要人決定的問題（刪光所有局後場次狀態、回合數上限）；人選定後子代理實作
- AI 產出：`match_game` 資料表與遷移、`GET .../score-entry`、`PUT`／`DELETE .../games/{game_no}`、`POST .../submit`、公開單場帶出各局、75 個測試、client 與約定文件
- 人做了什麼：決定刪光後維持進行中、回合數上限 0–99；核准 spec
- 驗證：後端全套 1210 個測試通過、lint 通過；前端 239 個單元測試、biome、build 通過；5 種突變（拿掉報到檢查、不加鎖、送出不轉申訴期、BO 寫死 3、第一局不轉進行中）各有 2～8 個測試失敗
- 問題與修正：(1) 審查發現測試全部用 BO3，BO 讀錯也不會失敗，補上 BO1、BO5 測試後，`_bo` 寫死 3 的突變才被抓到；(2) 賽事不接受比分時，記分者讀面板的路徑沒有測試；(3) 一個測試名稱自稱測了併發，其實只是先後兩次請求，已改名。另外主代理自己做突變測試時，第一次的 sed 改到 5.1 報到裡同名的程式碼、另一條縮排不對，兩個突變都沒有生效卻顯示「全過」；逐行比對差異後才發現，修正後兩個突變都被測試抓到
- 成熟度：L4（spec → 子代理實作 → 多代理審查 → 修正 → 突變驗證）
- 證據：`spec-5-3-referee-score-backend.md` 的 Review Triage Log（17 項）

### 2026-11-01｜程式／後端實作｜Story 4.3 第二階段：S30 場次列表與修改場次時間 API

- Story／範圍：4.3（第二階段），分支 `story/4-3-reschedule`（疊在 #25 上）
- 工具：Claude Code（Opus 5.5）、BMAD `bmad-build`、實作子代理、3 個平行審查子代理
- 怎麼用：AI 寫 spec，先問 S30 頁面要不要現在做；審查後再把兩個會影響隊伍的問題交給人決定
- AI 產出：`GET .../manage/matches`（每場附可改時間的範圍與原因）、`PATCH .../schedule`、36 個測試、client 與約定文件
- 人做了什麼：決定 S30 先做後端；審查後決定最早可選時間＝現在＋30 分鐘、棄權期限已過的場次不能改；核准 spec 與修改
- 驗證：後端全套 1247 個測試通過、lint 通過；前端 biome、build 通過；5 種突變各有 1～7 個測試失敗
- 問題與修正：第一版照第一階段規則，允許把場次改到「現在」。審查指出這樣報到會立刻開放，兩隊只剩 15 分鐘棄權時限可報到；另一位指出棄權期限已過、worker 還沒判定的場次仍可改時間，等於把應判的棄權往後推。這兩點規格與測試都沒擋，交給人決定後修正。另外列表的最早時間帶秒數，訊息顯示的整分反而被拒絕，改為進位到整分。前端整批測試出現 3 個 identity 測試逾時，單獨重跑全過，確認是負載造成而非本次改動
- 成熟度：L4（spec → 子代理實作 → 多代理審查 → 人決策 → 修正 → 突變驗證）
- 證據：`spec-4-3-reschedule-backend.md` 的 Review Triage Log（17 項）與 Spec Change Log

### 2026-11-01｜程式／後端實作｜6.2 前置：重新比賽的清除函式（給 B）

- Story／範圍：6.2 前置（D 提供 competition 公開函式，B 的 `replay_match` 呼叫），分支 `story/6-2-replay-reset`（疊在 #26 上）
- 工具：Claude Code（Opus 5.5）、BMAD `bmad-build`、實作子代理、3 個平行審查子代理
- 怎麼用：AI 先讀約定文件，發現 `replay_match` 約定由 B 寫，於是把範圍縮成只清 D 的資料表；寫 spec 後人核准、子代理實作
- AI 產出：`clear_for_replay`（清報到紀錄、逐局比分與結果欄位，回傳清除前內容）、11 個測試、約定文件與 deferred-work
- 人做了什麼：同意先做這個前置、核准 spec
- 驗證：後端全套 1258 個測試通過、lint 通過；4 種突變各有 1～5 個測試失敗
- 問題與修正：審查指出實作把 5.1、5.3 留下的兩項待辦直接刪掉，但真正的修正要等 B 的 `replay_match` 依序呼叫並在同一個交易內完成，刪掉後沒人追；改為新增一項指向 6.2。另外「端對端」測試其實是手動照約定步驟，也沒驗證清除後判棄權 worker 能再選到這場，補上後才有 AC 的證據
- 成熟度：L4（spec → 子代理實作 → 多代理審查 → 修正 → 突變驗證）
- 證據：`spec-6-2-replay-clear-helper.md` 的 Review Triage Log（12 項）

### 2026-11-02｜審查／專案管理｜審查 A 的 #10（1.7）、#11（1.8），同步 D 的 draft 鏈

- Story／範圍：1.7、1.8（A 的 PR，D 被點名審查）；D 的 #19～#27 與 main 同步
- 工具：Claude Code（Opus 5.5）、2 個平行審查子代理
- 怎麼用：AI 分別審 #10 完整變更與 #11 比 #10 多出的部分，對照 epics、epic-1 context、各自的 spec 與 CLAUDE.md 規則；整理成留言草稿給人確認後送出
- AI 產出：兩則審查留言（各兩個輕微項目）；發現 #10 與 B 的 #15 遷移都接在 `c2a7d4e9f1b3` 後，提醒後合併者改 `down_revision`；#9 squash 合併後把 B 更新的 `story/2-2` 與 main 依序合進 D 的 7 支 draft 分支
- 人做了什麼：看過草稿後決定以 Approve 送出
- 驗證：審查子代理逐項讀程式碼確認（例如 1.8 的併發測試用兩條真實連線）；7 支 draft 同步後 CI 全部通過
- 問題與修正：#9 squash 合併後，D 的整串直接合 main 會在 `tournaments/models.py` 衝突；AI 改成先合 B 已同步的 `story/2-2`，只剩 `sprint-status.yaml` 一個日期衝突。這次 Rancher 已關，沒有在本機跑測試，改以 CI 結果為準
- 成熟度：L3（AI 審查、人決定送出）
- 證據：#10、#11 的審查留言；#19～#27 的 CI 紀錄

### 2026-11-02｜審查／專案管理｜#15 合併後同步 D 的鏈、審查 B 的 #29（2.4）

- Story／範圍：D 的 #19～#27 與 main（含 2.2）同步；B 的 #29（2.4 第一階段，D 被詢問代審）
- 工具：Claude Code（Opus 5.5）
- 怎麼用：AI 先合 B 修好遷移的 `story/2-2`，#15 合併後再合 main，依序往下傳到 7 支分支，`frontend/src/client/` 衝突一律重新產生；審 #29 時讀後端與 Countdown、S2 頁面，並用 `git merge-tree` 試合 #29 與 D 的鏈
- AI 產出：7 支分支的同步 merge commit；#19 轉正式 PR；在 #19 說明 A 舊審查第 1 點已由 #26 處理；#29 的核准與 3 項不擋合併的建議
- 人做了什麼：同意由 AI 代審 #29
- 驗證：鏈尾全套後端 1319 個測試中 1318 個通過，唯一失敗的寄信測試在啟動 mailpit 後重跑通過；`alembic heads` 只剩一個；lint 通過；7 支 CI 全部通過。#29 只確認到 CI 綠與程式閱讀，沒有在本機跑它的測試
- 問題與修正：第一次全套測試有 1 個失敗，AI 先判斷為環境問題；第二次跑仍失敗，檢查才發現 `docker compose up -d mailpit db` 只起了 db，單獨啟動 mailpit 後重跑通過，確認不是程式問題。另外 A 在 #19 上的審查其實是 10/31 對 4.3 第一階段的意見，AI 確認已在 #26 處理後才留言說明，避免審查者以為 4.1 有未解問題
- 成熟度：L3（AI 同步與審查、人決定是否代審）
- 證據：#19 留言、#29 審查紀錄、#19～#27 的 CI 紀錄

### 2026-11-02｜審查／專案管理｜審查 A 的 #16（5.2）、#17（7.2），處理全組 PR 衝突

- Story／範圍：5.2、7.2（A 的 PR，D 被指名審查）；D 的 #19～#27 與 main 同步；C 的 #24、#28，A 的 #17，B 的 #30 與 main 同步
- 工具：Claude Code（Opus 5.5）、1 個審查子代理（只看 #17 相對 `story/5-8` 的差異）
- 怎麼用：#16 動到 D 的 competition 模組，AI 自己逐一對照 D 分支上的實際函式簽名、狀態轉換表、5.5 自動確認與 4.3 改時間的互動；#17 交給子代理審，AI 再自己讀程式確認最嚴重的一項
- AI 產出：#16、#17 的核准與建議；D 的 7 支分支兩輪同步（main 期間又合了 #12、#16），`sprint-status.yaml` 衝突逐筆保留雙方較新的內容；其他人 4 支 PR 以 merge 同步，不 force push
- 人做了什麼：決定兩支都以核准加留言送出；要求把全部衝突處理完
- 驗證：D 的鏈尾後端全套 1376 個測試通過、lint 通過、只有一個 Alembic head；全部 11 支開著的 PR 的 CI 通過且可合併
- 問題與修正：子代理指出 #17 的審核清單換頁會誤判，AI 讀 `useAdminApplications` 確認換頁時保留上一頁資料、不會出現 `aria-busy`，才寫進審查。前端單元測試在本機跑出 44～58 個逾時失敗，AI 在 main 上跑同一套也失敗 44 個，確認是本機 Docker 資源不足而非改動造成，改以 CI 為準。#17 本機試合沒有衝突但 GitHub 一直顯示衝突，合一次 main 後狀態才更新
- 成熟度：L3（AI 審查與同步、人決定送出方式與範圍）
- 證據：#16、#17 的審查紀錄；各 PR 的 CI 紀錄

### 2026-11-03｜審查／專案管理｜審查 A 的 #18（7.1），#19 squash 合併後同步 D 的鏈

- Story／範圍：7.1（A 的 PR，D 被指名審查）；D 的 #20～#27 與 main（含 #19、#18、3.1）同步；A 的 #17、C 的 #28 與 main 同步
- 工具：Claude Code（Opus 5.5）
- 怎麼用：審 #18 時 AI 對照 main 上的 `rename_school`、`prestart.sh` 與示範帳號建立流程；同步時 AI 先確認 #19 的 squash commit 與 `story/4-1-draw` 末端的樹完全相同，才用 `merge -s ours` 吸收它，再正常合 main
- AI 產出：#18 的核准與 2 項建議；6 支分支的同步 merge commit；5.5 遷移改接在 3.1 後面；#21、#22 的 base 改成前一支分支，#20 轉正式 PR；#17、#28 的 `sprint-status.yaml` 衝突解決
- 人做了什麼：指示代審 #18；先前已授權處理全部衝突
- 驗證：鏈尾後端全套 1512 個測試通過、lint 通過、`alembic heads` 只剩一個；6 支分支與 #17、#28 都重新產生 client，確認沒有差異或已提交
- 問題與修正：#19 用 squash 合併後，D 的 3 支 PR 在 competition 模組出現大量假衝突，原因是鏈上仍留著 4-1 的原始 commit，以樹比對確認內容相同後才用 ours 策略。3.1 的遷移也接在 4.1 後面，與 D 的 5.5 遷移形成兩個 head，因 3.1 已合進 main，改 D 這邊的 `down_revision`。#18 審查時找到示範資料失敗會讓 backend 起不來的路徑（學校改名後再設 `DEMO_PASSWORD`），寫成建議而不擋合併
- 成熟度：L3（AI 審查與同步、人指定審查對象）
- 證據：#18 審查紀錄；#20～#27 的 CI 紀錄
### 2026-11-03｜程式／測試｜依 A 對 #20（5.5、5.6）的 Request changes 修正自動確認

- Story／範圍：5.5 第二階段的 `auto_confirm_expired`、5.5 spec
- 工具：Claude Code（Opus 5.5）
- 怎麼用：A 指出一場結果不自洽的場次會讓所有賽事的自動確認永遠停住。AI 讀 `progression` 確認它拋的是 `ValueError`、`confirm_match` 本身不擋，改成每個候選在 savepoint 內確認，出錯就退回、記錄並排除，再找下一場；補 A 要求的兩個測試，並依 A 的清單更新 spec 與 PR 說明
- AI 產出：`auto_confirm_expired` 與 `find_expired_appeal_id(exclude_matches=)`；壞資料不擋其他賽事的測試、`confirm_match`／`confirm_walkover` 先鎖賽事的測試；spec 的 Code Map、已被取代的決定、驗證數字說明、第 2 輪 triage
- 人做了什麼：A 審查並提出修正項目；使用者要求確認最新狀況後處理
- 驗證：全部後端 1337 個測試通過、lint 通過、單一 Alembic head；`service.py` 分支覆蓋率 99%。突變：拿掉 `ValueError` 處理，壞資料測試失敗；拿掉兩個函式開頭的鎖，兩個鎖測試都失敗
- 問題與修正：第 1 輪 AI 審查時把這個問題判成「那一輪停在它、駁回」，低估了 worker rollback 後下一輪會重選同一場，是 A 的人工審查抓到的。A 建議用第二個 session 的 `FOR UPDATE NOWAIT` 驗證鎖，但測試的所有 session 共用同一條連線與外層交易，另一條連線看不到未 commit 的資料，AI 改成記錄呼叫順序。第一版鎖測試只檢查「有呼叫過 `lock_tournament`」，突變時仍然通過，因為後面的 `advance` 也會鎖；改成斷言第一個動作就是鎖賽事後才抓到
- 成熟度：L3（人審查找出問題，AI 修正並驗證）
- 證據：#20 的審查與 CI 紀錄

### 2026-11-03｜除錯｜#33 合併後 D 的 7 支 PR 前端建置失敗

- Story／範圍：D 的 #20～#27、#34 與 main（含 A 的 #33）同步後的前端建置
- 工具：Claude Code（Opus 5.5）
- 怎麼用：AI 讀 CI 失敗 log，找出唯一的型別錯誤，在本機前端容器跑 `typecheck` 與 `tsconfig.build.json` 確認修好，並檢查 3 支分支上沒有其他直接建立 `PublicBracket` 的地方
- AI 產出：`bracket-fixtures.ts` 補 `podium: null`，傳到 7 支分支
- 人做了什麼：無（使用者要求確認狀況時發現）
- 驗證：本機 typecheck 只剩映像過舊造成的「找不到 `@radix-ui/react-alert-dialog`」（套件已在 package.json，CI 會重建映像），`podium` 錯誤消失；以 CI 為最終依據
- 問題與修正：這正是 AI 審 #33 時說「合併後不會編譯失敗」的那種衝突。D 的 5.5 在 `PublicBracket` 加了必填的 `podium`，#33 讓假資料改用 client 型別，缺了這個欄位。當時 AI 用 Python 正則比對 main 與 D 鏈尾的型別定義，兩邊都沒比對到（回傳 None），`None == None` 被印成「same」，於是在 #33 的審查與 AI 紀錄裡寫了錯誤的結論。教訓：比對腳本找不到目標時要報錯，不能預設成相同；之後改用實際建置驗證整合，而不是比對文字
- 成熟度：L2（AI 除錯修正；先前的錯誤判斷由 CI 抓到）
- 證據：#20～#27、#34 的 CI 紀錄

### 2026-11-03｜整合｜#24（3.2）先合併後 #20 的遷移分岔

- Story／範圍：D 的 #20（5.5）與 main 同步
- 工具：Claude Code（Opus 5.5）
- 怎麼用：AI 發現 #20 已核准但落後 main，main 新合的 3.2 遷移 `a3f6b9d2c8e1` 與 5.5 的 `a3d5e7f9b1c4` 都接在 3.1 的 `c5d2e8a4f913` 後面，會變成兩個 head；合 main 後把 5.5 改接 3.2，並更新 spec 的 Code Map
- AI 產出：`a3d5e7f9b1c4` 的 `down_revision` 改成 `a3f6b9d2c8e1`
- 人做了什麼：無（使用者要求確認狀況時發現）
- 驗證：容器內 `alembic heads` 只有一個 head，後端全套測試與 lint 通過，再以 CI 為準
- 問題與修正：原本約定 #20 先合、#24 再改接，結果 #24 先合，改由 #20 這邊改接，結果相同
- 成熟度：L2（AI 整合，CI 驗證）
- 證據：#20 的 commit 與 CI 紀錄

### 2026-11-03｜實作｜Story 7.1 第二階段：示範資料的 competition 步驟

- Story／範圍：7.1（A 的 Story）裡 D 負責的 competition 示範資料，依 7.1 腳本骨架的擴充方式新增步驟檔
- 工具：Claude Code（Opus 5.5）
- 怎麼用：AI 讀 7.1 spec、`demo_data` 擴充說明與 4.1 的 `draw`，新增 `demo_data/competition.py`：替 `context.tournament_to_draw` 指定的賽事抽籤（固定亂數種子），沒有指定、已抽過、或抽籤被業務規則拒絕時記錄並略過；抽籤放在 savepoint 裡，失敗不會讓整段示範資料回滾
- AI 產出：`demo_data/competition.py`、`DemoContext.tournament_to_draw` 欄位、`STEPS` 加入 competition、7 個測試、deferred-work 一項
- 人做了什麼：使用者決定先做這項
- 驗證：後端全套 1456 passed、lint 通過；突變測試 3 項（拿掉「已抽過」檢查、拿掉固定種子、改成不攔截業務錯誤）都會讓測試失敗，已還原
- 問題與修正：第一次在容器裡跑測試時，指令經過管線過濾輸出而卡住 10 分鐘，改成把輸出寫進檔案、加上 timeout 後正常。本機用 `ruff check tests` 會把 `app.*` 當第三方套件，提出錯誤的 import 排序建議；CI 只 lint `app/`，所以不採用
- 成熟度：L2（AI 實作，測試與突變驗證）
- 證據：本 PR 的 CI 紀錄

### 2026-11-04｜修正｜依 A 對 #36 的審查讓抽籤不受報名回傳順序影響

- Story／範圍：#36（7.1 competition 步驟）與 4.1 的 `draw`
- 工具：Claude Code（Opus 5.5）
- 怎麼用：A 指出固定種子只保證「同樣的輸入順序得到同樣結果」，C 的 `list_accepted_teams` 若依 UUID 或無 ORDER BY 回傳，示範對戰表每次會不同，而測試用固定順序的替身測不出來。AI 採用 A 的第二個做法：`draw` 洗牌前依隊名（相同再比 id）排序，並補「registration 回傳順序相反時同種子得到同一張表」的測試
- AI 產出：`service.draw` 多呼叫一次 `get_team_names` 並排序；`rng` 說明改為測試與示範資料都會用；兩個測試的呼叫順序與 13 隊完整賽事的季軍預期值隨之更新
- 人做了什麼：A 審查時提出問題
- 驗證：後端全套 1457 passed、lint 通過；拿掉排序時新測試失敗，已還原
- 問題與修正：13 隊完整賽事測試的季軍從隊伍4 變隊伍2，因為替身隊名「隊伍10」排在「隊伍2」前面，洗牌輸入順序改變；這是固定種子的預期值，不是規則改變
- 成熟度：L3（人審查找出問題，AI 修正並驗證）
- 證據：#36 的審查與 CI 紀錄
### 2026-11-04｜文件｜依 A 對 #21 的建議補充 id 格式錯誤的回應

- Story／範圍：#21（5.8 公開單場 API）的約定 `contracts/competition.md`
- 工具：Claude Code（Opus 5.5）
- 怎麼用：A 核准時建議約定補一句：id 不是 UUID 時 FastAPI 回 422 而不是 404。AI 在單場 API 那一列補上，寫法比照 tournaments.md 的公開 API
- AI 產出：約定一句說明
- 人做了什麼：A 審查時提出
- 驗證：只改文件；A 的另一項建議（取同一輪場次會先抓整張對戰表）A 說留著就好，未修改
- 成熟度：L1（AI 依審查意見改文件）
- 證據：#21 的審查紀錄

### 2026-11-04｜審查｜代審 B 的 #40（2.7 第一階段：邀請裁判的後端）

- Story／範圍：B 的 2.7 第一階段（B 請 D 代審）
- 工具：Claude Code（Opus 5.5）
- 怎麼用：AI 讀 service、repository、router、models、遷移、約定與 spec Decisions，檢查上鎖順序（產生與接受都先鎖賽事）、冪等新增（ON CONFLICT DO NOTHING RETURNING）、作廢後取最新邀請的排序、檢查順序是否符合 Decisions、公開預覽是否符合 AD-19，並對照 competition 4.4 需要的 `is_referee`、`list_referees` 簽名；以 `git merge-tree` 確認與最新 main 無衝突
- AI 產出：核准與三項不擋合併的建議：遷移與 #35、#22 同接 `a3d5e7f9b1c4`，後合的要改接；`is_referee` 可改用主鍵查一列；token 放在 URL 路徑會進 access log
- 人做了什麼：使用者轉達 B 的請求並要求直接審
- 驗證：送出後查證審查裡「與隊伍邀請做法一致」的說法：registration 也是 `/team-invites/{token}`，屬實。CI 由 B 的 PR 跑過（綠）
- 成熟度：L2（AI 審查，人決定送出）
- 證據：#40 的審查紀錄

### 2026-11-04｜整合｜#21、#36 合併後同步 5.x PR 鏈，並核對程式與文件

- Story／範圍：D 的 #22、#25、#26、#27、#34（5.1、5.3／5.4、4.3、6.2 前置、5.2 收尾）
- 工具：Claude Code（Opus 5.5）
- 怎麼用：#21、#36 squash 合併後，AI 依序把 main 合進鏈上各分支（#21 的 squash 先確認與分支樹相同再以 `-s ours` 吸收）；`contracts/competition.md` 的單場 API 一列，5.3 加的 `games` 說明與 5.8 補的 422 說明衝突，兩者都保留。#36 改了抽籤洗牌順序，推送前在鏈尾跑後端全套確認沒有測試依賴舊順序。使用者問為何不一次開放審查後，把 #25、#26、#27、#34 一起改為可審查；再核對各分支是否包含上游、`sprint-status` 與 PR 說明是否過時
- AI 產出：5 支分支的合併 commit；`sprint-status` 的 5.1 說明移除已合併的「待 C 的 is_captain」；4 支 PR 說明的「維持 Draft」改成目前的審查方式
- 人做了什麼：使用者決定一次開放全部審查，並要求核對同步
- 驗證：鏈尾（含 5.1、5.3、4.3、6.2）後端全套 1636 passed、lint 通過；每支分支只有一個 Alembic head、沒有衝突標記；CI 全綠
- 問題與修正：上一輪把審查紀錄推到 5.1 後沒有再往下同步，5.3、5.2 收尾兩支少了 1 個 commit，這次核對時發現並補上
- 成熟度：L2（AI 整合，測試與 CI 驗證）
- 證據：#22、#25、#26、#27、#34 的 commit 與 CI 紀錄

### 2026-11-04｜修正｜依 C 對 #22（5.1 第二階段）的審查修正兩個 worker 問題

- Story／範圍：5.1 第二階段（#22）
- 工具：Claude Code（Opus 5.5）
- 怎麼用：C 核准時提出 5 項。AI 判斷其中兩項是真的錯誤並修正：棄權查詢沒核對報到的是不是這場兩隊；賽事開始 worker 會被一直出錯的候選卡住，改用 savepoint 加略過集合，做法與 #20 的自動確認相同。另外讓 503 訊息依用途顯示「報到」，並補上用 registration 真實隊長報到的整合測試。第 5 項（改成 `VerifiedAccount`）查證後不改，因為建立和加入隊伍都要求已驗證帳號
- AI 產出：`repository.find_forfeit_due`、`find_unstarted_bracket_id(exclude=)`、`service.start_due_tournament`、`registration_port` 的修改，4 個新測試，spec 的 Review Triage Log
- 人做了什麼：C 審查提出問題；使用者決定接下來所有人的 PR 由 D 這邊審
- 驗證：拿掉兩個修正時對應的新測試都失敗；後端全套 1513 passed、lint 通過
- 成熟度：L3（人審查找出問題，AI 修正並驗證）
- 證據：#22 的審查與 CI 紀錄

### 2026-11-04｜審查／合併｜A 的 token 用完後，代審並合併全組的 PR

- Story／範圍：A 的 #39、#41，B 的 #40、#42，C 的 #28、#35；D 的 #22、#25、#26、#27、#34 依序合併
- 工具：Claude Code（Opus 5.5），#28、#35、#41 由子代理先審，AI 再對照原始碼查證後送出
- 怎麼用：使用者說「A 的 token 不夠用了，接下來所有人的都我來審」。AI 逐支讀 diff、spec 與約定，檢查上鎖順序、冪等、遷移鏈與跨模組介面；子代理對 #28 的分配規則做了 21 個突變與 2 萬組隨機輸入對照暴力解。核准後，D 的鏈依序同步並 squash 合併，A 的 #39 由 AI 合 main 後合併。#35、#40 的遷移同接在新 head 上，在兩支 PR 留言說明合併順序
- AI 產出：6 份審查（全部核准，附不擋合併的建議）、5 支 D 的 PR 合併、#39 同步與合併、遷移協調留言
- 人做了什麼：使用者決定由 D 這邊審全部 PR、授權「都處理好」
- 驗證：子代理的每個發現都由 AI 回到原始碼抽查（例如 #35 的 `assert`、#28 的篩選條件與 docstring 前提、#41 的 workers 設定與 spec 驗收紀錄）；合併前每支 CI 都是綠的，main 只有一個 Alembic head
- 問題與修正：#41 子代理建議撤回 `workers: 1`，查證後發現作者有寫理由（CPU 滿載），改成較輕的建議
- 成熟度：L2（AI 審查與整合，人決定授權範圍）
- 證據：#22、#25、#26、#27、#28、#34、#35、#39、#40、#41、#42 的審查與合併紀錄

### 2026-11-04｜實作｜公開單場 API 加申訴期開始時間（給 S4 倒數進度條）

- Story／範圍：5.8 公開單場 API（D）與 S4 倒數（A 的 #39 延後項目）
- 工具：Claude Code（Opus 5.5）
- 怎麼用：A 在 #39 記了延後項目，請 D 讓 API 帶申訴開始時間。AI 查證送出結果與判棄權都把截止設為「當下＋`appeal_minutes`」，賽事建立後時限也不能修改，所以用「截止－時限」推算，不加資料表欄位。前端同步更新型別與假資料，S4 把它傳給 `Countdown` 的 `startsAt`
- AI 產出：`PublicMatchDetail.appeal_started_at`、測試、client 型別、前端型別與假資料、S4 路由、約定一句；刪除已完成的延後項目
- 人做了什麼：使用者要求處理所有後續
- 驗證：單場 API 測試涵蓋 6 種狀態的開始時間；前端 biome 通過、相關 110 個單元測試通過；其餘以 CI 為準
- 成熟度：L2（AI 實作與驗證）
- 證據：本 PR 的 CI 紀錄

### 2026-11-04｜審查／合併｜第二輪代審：解 #35 衝突與遷移鏈、審 #44 架構測試與 #45

- Story／範圍：A 的 #41、#44，B 的 #45，C 的 #28、#35；D 的 #43
- 工具：Claude Code（Opus 5.5）
- 怎麼用：#40 合併後 #35 與 main 衝突（`authz.py`、`identity/service.py` 兩邊各加一個函式），遷移也與 #40 接在同一個 head。AI 兩邊都保留，把 3.3 遷移的 `down_revision` 改接 2.7，本機跑完整後端測試後推上並留言給 C。審 A 的 #44（AST 架構測試）時，AI 另外寫了幾種繞法實測，找到兩個 AI 繞得過的洞：新開的模組資料夾整個被當成進入點略過、相對 import 不檢查，附改法寫在審查。#45 逐點對照 #42 程式與 sprint-status 才核准
- AI 產出：#35、#28 的衝突解法與同步、3 份審查（#44、#45 核准；#44 附兩個洞與改法）、6 支 PR 依序合併（每合一支就把 main 合進其餘 PR 再等 CI）
- 人做了什麼：使用者授權「這邊你都處理好就行」；A 說明 #44 的用途是 AI 寫完後的第二道檢查
- 驗證：#35 合併前本機後端 1747 passed、`alembic heads` 只有一個；#44 在 Docker 跑 53 passed，繞法用探測腳本實際執行確認；最後 main（a469f95）CI 綠
- 問題與修正：第一次在 worktree 跑 compose 失敗（worktree 沒有 `.env`），改在主 repo 執行並掛載 worktree
- 成熟度：L2（AI 審查與整合，人決定授權範圍）
- 證據：#28、#35、#41、#43、#44、#45 的審查、留言與合併紀錄

### 2026-11-04｜實作／測試｜Story 4.4 指派裁判到場次（後端）

- Story／範圍：4.4（D），含 5.5 留下的晉級後裁判衝突
- 工具：Claude Code（Opus 5.5）＋ BMAD `bmad-build`；實作與三個審查員（Blind Hunter、Edge Case Hunter、Verification Gap）都是子代理
- 怎麼用：AI 先對照 Line 討論與 spec-2-7 的 Decisions，確認「主辦方不能兼任裁判、沒有裁判時主辦方代登」已有定案；再查 epics、架構與 contracts（事件 `RefereeAssigned`／`RefereeUnassigned` 早已定義），寫 spec，範圍由使用者選「只做後端」
- AI 產出：`spec-4-4-assign-referee-backend.md`；`PUT`／`DELETE .../matches/{match_id}/referee`、S30 列表的 `assignable_referee_ids`／`can_assign_referee`、`advance` 填位後自動收回；`test_assign_referee.py` 30 個測試；contracts、deferred-work、sprint-status（順便修正 4.1、4.3、5.1、5.3、5.4 過時的「待合併」註記）；重新產生 client
- 人做了什麼：使用者決定範圍（只做後端）、確認照 2.7 文件（選手自行登錄比分期中不做）
- 驗證：後端全套 1867 passed、覆蓋率 97%、lint 通過；前端 biome 通過
- 問題與修正：審查共 17 項，修 9 項、駁回 8 項（理由記在 spec 的 Review Triage Log）。實際修正的錯誤：賽事進行中能指派沒有測試、真正的 `registration_port.is_member` 轉接沒被測到、已取消場次的錯誤訊息寫成「已送出結果」；實作子代理的列表測試把同時接受邀請的兩位裁判順序寫死，跑一次就失敗，改比對集合。AI 自己更新 sprint-status 時把 `last_updated` 寫成另一種日期格式，又因 Git Bash 不認 `Asia/Taipei` 而寫成 UTC 時間，對照原值後改正
- 成熟度：L3（AI 實作、審查與修正，人決定範圍）
- 證據：spec 的 Review Triage Log；本 PR 的 CI 紀錄

### 2026-11-04｜審查｜審 A 的 #47（S4 接上真資料、報到與比分面板）

- Story／範圍：5.8 第二階段（A），使用 D 的 `CheckInPanel`、`ScoreEntryPanel` 與單場、報到、比分 API
- 工具：Claude Code（Opus 5.5），一個審查子代理讀 diff、spec 與 contracts，AI 再回到後端原始碼查證
- 怎麼用：A 點名請 D 看錯誤碼對照與 `forfeit_deadline`。AI 對照 contracts 確認 7 個錯誤碼一致，逐條核對 #47 刪除的延後項目確實完成；審查子代理找到 4 個問題，AI 查證最嚴重的一個：score-entry 的 query key 只看 `updated_at`，但後端 `repository.add_check_in` 不更新 `match.updated_at`，記分者面板在兩隊報到後會停在「等待雙方報到」
- AI 產出：核准審查（附 4 點：報到不觸發重抓由 D 在後端修、`keepPreviousData` 跨場次、時鐘偏差、e2e 改 `page.route`）
- 人做了什麼：A 指定審查重點
- 驗證：問題 1 由 AI 讀 `repository.add_check_in` 與 `MatchScoreEntry.tsx` 確認；單元測試的 harness 在 refresh 時改 `updated_at`，所以 A 的測試沒抓到
- 成熟度：L2（AI 審查，人決定合併）
- 證據：#47 的審查紀錄

### 2026-11-04｜實作／測試｜S30 場次管理頁：修改時間與指派裁判（4.3、4.4 前端）

- Story／範圍：4.3 S30 頁面、4.4 S30 指派選單（D）
- 工具：Claude Code（Opus 5.5）＋ BMAD `bmad-build`；前端調查、實作與三個審查員都是子代理
- 怎麼用：AI 調查 B 的主辦方後台寫法（側欄、`DataTable`、錯誤處理、測試方式）後寫 spec；UX 文件沒定的部分（裁判選定即送出、停用原因文字、不做狀態篩選）寫成 Design Notes，由使用者核准
- AI 產出：`spec-4-3-s30-matches-page.md`；`OrganizerMatchesPage`、`RescheduleDialog`、`RefereeSelect`、`organizer-matches-queries.ts`、路由與側欄「場次管理」；`roundName` 從假資料檔移到 `round-name.ts`；`isoToTaipeiLocal`；`organizer-matches.test.tsx` 等 3 個測試檔共 26 個測試
- 人做了什麼：使用者核准 spec 與 Design Notes
- 驗證：新測試 26 個通過、biome 通過、typecheck 只剩本機映像過舊的 2 個已知錯誤；本機全套前端單元測試因映像缺 `@radix-ui/react-alert-dialog` 與冷啟動逾時大量失敗，以 CI 為準。瀏覽器實測未做：本機沒有已抽籤的賽事（抽籤要等 C 的 registration 函式）
- 問題與修正：審查 22 項，修 8 項、駁回 13 項、延後 1 項。修正的錯誤包括：裁判清單載入失敗時誤顯示「還沒有裁判接受邀請」與「未知的裁判」、Dialog 被 `open && can` 遮住後會自己重開、預定時間早於可選範圍時預填值不合法、收回裁判的測試用了後端不會回傳的資料。兩個審查員都說「最早時間只取到分會被後端拒絕」，AI 查 contracts（最早＝現在進位到整分＋30 分鐘）判定為誤報。實作者發現側欄「總覽」在子頁也亮起，是 B 的 `BackofficeLayout` 用前綴比對，記入延後項目交給 B
- 成熟度：L3（AI 實作、審查與修正，人核准設計）
- 證據：spec 的 Review Triage Log；本 PR 的 CI 紀錄

### 2026-11-04｜審查／合併｜審 C 的 #50（3.4 第二階段：優先期結束自動分配）

- Story／範圍：C 的 3.4 第二階段（+2083 行、28 個檔案）
- 工具：Claude Code（Opus 5.5）；審查子代理逐行讀程式並做心智突變檢查
- 怎麼用：子代理在獨立 worktree 讀完整支 PR，查鎖、冪等、交易範圍、遷移鏈、worker 順序與前端字串；AI 再回到程式碼親自查證影響 D 的那一點
- AI 產出：核准審查（2 中、4 低）；合併 #50
- 人做了什麼：使用者授權由 D 審查並合併所有人的 PR
- 驗證：AI 親自讀 `settle_priority_window` 與 `contracts/competition.md:253`，確認「優先期內抽籤時結算函式直接回傳 False」與約定的 `finalize_for_draw` 衝突；合併前 CI 綠燈
- 問題與修正：子代理說它把鎖換成不加鎖的讀取後「所有測試仍會通過」，這是推演不是實跑，所以審查只寫成「建議補併發測試」，不寫成已證實的缺陷
- 成熟度：L2（AI 審查，人決定授權）
- 證據：#50 的審查與合併紀錄

### 2026-11-04｜實作／測試｜S13 我執法的場次與「裁判」身分（4.4 最後一塊）

- Story／範圍：4.4（D）的 S13
- 工具：Claude Code（Opus 5.5）＋ BMAD `bmad-build`；實作與三個審查員（Blind Hunter、Edge Case Hunter、Verification Gap）都是子代理
- 怎麼用：AI 查到身分清單由 identity（最底層）產生，依架構不能往上查 tournaments 的裁判名單，提出三種做法讓使用者選；使用者選「identity 開註冊點、由組裝層接上」。另外三個細節（列出含已結束的場次、依賽事分組、不分頁）寫進草稿請使用者核准
- AI 產出：`GET /me/referee/matches`、`/me/referee` 頁面、`IdentityKey.REFEREE` 與 `register_referee_lookup`、`has_referee_role`；後端 24 個、前端 6 個測試；contracts、deferred-work、sprint-status；重新產生 client 與 routeTree
- 人做了什麼：使用者決定先做 S13、選身分的接法、核准 spec
- 驗證：後端全套 1891 passed、lint 通過；合併 main 後相關 320 個測試通過、重新產生的 client 與 commit 相同；前端 biome 通過、新的 6 個單元測試通過
- 問題與修正：三個審查員合計約 40 項，去重後修 10 項、駁回 8 項（理由在 spec 的 Review Triage Log）。實際修正的錯誤：取消賽事不會把場次改成取消，已取消賽事的場次會繼續列出甚至標「可開始」；依位置配對場次，順序一變就會配錯或 500；身分查詢一出錯整個身分切換器就壞；「未註冊」的測試在結尾自己裝回註冊，刪掉組裝層的註冊時測試可能照樣通過（修正後實際刪掉註冊確認會紅）。實作子代理寫平手依賽事名排序的測試時用「甲盃」「乙盃」，以為甲在前，但字碼「乙」較小而失敗，改用英文名稱
- 成熟度：L3（AI 實作、審查與修正，人決定設計與範圍）
- 證據：spec 的 Review Triage Log；本 PR 的 CI 紀錄
### 2026-11-04｜實作／測試｜公開單場加報到截止、報到更新 updated_at、季軍賽裁判衝突測試

- Story／範圍：5.8 公開單場 API（D）後續；#47、#46 審查時承諾的後端
- 工具：Claude Code（Opus 5.5）；審查用一個子代理（Sonnet）只看 diff
- 怎麼用：審 A 的 #47 時，AI 查到 `repository.add_check_in` 只插入報到紀錄、不動 `match.updated_at`，而 S4 面板的 query key 只看 `updated_at`，所以兩隊報到後面板不會解鎖；A 的單元測試 harness 在重抓時會改 `updated_at`，才沒抓到。這支 PR 讓報到成功時更新場次 `updated_at`，並在公開單場加 `forfeit_deadline` 給 S4 報到倒數
- AI 產出：`repository.touch_match`、`PublicMatchDetail.forfeit_deadline`；5 個新測試（欄位值、待定與非待開打為 null、報到後 `updated_at` 變成報到時間、被拒絕的報到不變、準決賽敗隊進季軍賽時收回裁判）；contracts 補欄位與「6.2、6.5 改隊伍也要重新檢查裁判衝突」；重新產生 client
- 人做了什麼：使用者指示「先把自己能做的事情做」
- 驗證：後端全套 1872 passed、覆蓋率 97%、lint 通過
- 問題與修正：審查子代理指出 `forfeit_deadline` 在比賽中、申訴期仍回傳舊的過期值，前端可能顯示錯的倒數，改成只在待開打時給並補測試；也指出約定新寫的「6.2、6.5 要重新檢查」目前沒有實作，會被誤讀成現況，改標「目前只有 `advance` 實作」。AI 第一次套用修正時，取代字串在 `service.py` 出現 3 次而失敗，卻在同一個指令裡接著跑了全套測試（跑的是沒修正的版本），發現後停掉重跑
- 成熟度：L2（AI 實作與驗證）
- 證據：本 PR 的 CI 紀錄

### 2026-11-05｜審查／合併｜B 的 #55（disputes 介面約定）

- Story／範圍：6.x disputes 模組介面約定（B）中用到 competition 的部分
- 工具：Claude Code（Opus 5.5）
- 怎麼用：AI 對照 competition 的程式審 B 的約定，指出重賽時間若直接用 `schedule.reschedule_window` 會漏掉相鄰場次與報到提前量、`disqualify` 頂替後要重新檢查裁判衝突、`correct_result` 要套 5.4 送出的兩個檢查，提議由 D 新增三個公開函式；B 依此更新後 AI 逐項核對再核准、合併
- AI 產出：COMMENT 審查（4 點）、核准審查；合併 #55
- 人做了什麼：使用者授權由 D 審查並合併所有人的 PR
- 驗證：合併前 CI 綠燈；逐項比對 B 更新的 diff 與審查意見
- 問題與修正：無
- 成熟度：L2（AI 審查，人決定授權）
- 證據：#55 的審查與合併紀錄

### 2026-11-05｜實作／測試｜6.2／6.5 前置：重賽時間與裁判收回的公開函式

- Story／範圍：competition（D）提供給 B 的 6.2 `replay_match`、6.5 `disqualify`
- 工具：Claude Code（Opus 5.5）＋ BMAD `bmad-build`；實作與兩個審查員（Blind Hunter、Edge Case Hunter 兼 Verification Gap）都是子代理
- 怎麼用：依 #55 合併的約定寫 spec，子代理只新增包住既有私有函式的公開函式，改期的錯誤訊息抽成共用 helper
- AI 產出：`check_replay_time`、`get_replay_window`、`unassign_referee_if_member`、`_reschedule_error`；37 個測試；contracts 補三列
- 人做了什麼：使用者決定 `get_replay_window` 也擋已取消賽事與非棄權場次（審查後問人）
- 驗證：修補前後端全套 2001 passed；修補後 competition 與架構測試 1003 passed、lint 通過（全套第二次跑在本機記憶體不足被系統停掉，以 CI 為準）；三個變異（先寫再拋、只看 `next_match_id`、拿掉讀最新值）都讓測試轉紅
- 問題與修正：審查找出測試「看起來有驗、其實不會紅」的四處：錯誤路徑在 rollback 之後才比對「不寫入」、錯誤訊息兩邊用同一個 helper 互比、季軍賽與決賽排同一時間所以測不到取較早一場、替身對待定隊伍回 False 所以測不到待定檢查；都改寫後用變異確認會紅。另外審查員指出 spec 對 `get_replay_window` 漏了賽事狀態與棄權條件，AI 沒有自行改 frozen 區塊，問使用者後才改
- 成熟度：L3（AI 實作、審查與修正，人決定規格）
### 2026-11-05｜實作／測試｜S27 抽籤按鈕與抽籤狀態（4.1 最後一塊）

- Story／範圍：4.1（D）的 S27 抽籤按鈕
- 工具：Claude Code（Opus 5.5）＋ BMAD `bmad-build`；實作與三個審查員（Blind Hunter、Edge Case Hunter、Verification Gap）都是子代理
- 怎麼用：AI 指出 UX 要求「正取不足 2 隊停用」，但開放報名中的正取名單要到抽籤當下才分配，前端沒資料可判斷，提出做法讓使用者選；使用者選「後端預估＋按下再確認」。AI 設計成在 savepoint 裡跑抽籤同一套分配再回滾，保證預估與實抽同一條程式路徑
- AI 產出：`GET /organizer/tournaments/{id}/draw-status`、`DrawStatus`；`draw` 的檢查抽成 `_draw_blocked` 與 `_DRAW_ERRORS` 共用；`DrawButton` 插入 B 的 S27 總覽；後端 29＋1 個、前端 9 個測試；contracts、deferred-work、sprint-status；重新產生 client
- 人做了什麼：使用者決定 S27 停用的做法、核准 spec
- 驗證：後端全套 2005 passed、lint 通過；前端 biome 通過、相關 45 個單元測試通過；實作者把 `raise` 改成 `return` 做變異，6 個「預估不留痕跡」測試都會紅；把成功提示改字，前端測試會紅
- 問題與修正：三個審查員無高嚴重度，修 4 類、延後 1 項、駁回 2 項（理由在 spec 的 Review Triage Log）。實際修正的問題：開放報名中每次預估都鎖住賽事並重做分配，而前端預設切回分頁就重抓，會卡住學生報名，改成 30 秒內不重抓、先驗主辦方再取鎖；狀態查詢失敗時按鈕無聲消失，改成顯示錯誤與重新載入；前端測試拿正式碼的常數比對 spec 文字，改字也不會紅（循環斷言），改用字面字串並以變異確認；原因代碼的檢查順序、`draw` 兩則錯誤訊息沒有測試固定
- 成熟度：L3（AI 實作、審查與修正，人決定設計與範圍）
- 證據：spec 的 Review Triage Log；本 PR 的 CI 紀錄

### 2026-11-08｜審查／合併｜C 的 #58（3.6 報名截止自動補位）與 #59（3.5 先搶期即時分配）

- Story／範圍：C 的 3.6 截止 worker、3.5 送出時即時分配，與 D 的抽籤、抽籤狀態的交互
- 工具：Claude Code（Opus 5.5）；審查子代理讀整份 diff 與相關 service
- 怎麼用：子代理逐項查鎖順序、交易邊界、冪等、截止與優先期邊界，並確認截止後與即時分配後，D 的 `draw` 與 `get_draw_status` 直接數正取名單或在 savepoint 預估仍正確；AI 再核對 deferred-work 的刪除沒有動到 D 的項目
- AI 產出：#58 核准審查（7 點建議）並合併；#59 核准審查（合併前同步 main，加 3 點測試與文件建議）
- 人做了什麼：使用者授權由 D 審查並合併所有人的 PR
- 驗證：合併前 CI 綠燈；同步 main 時發現 `deferred-work.md` 的 union 合併把 C 已刪除的項目帶回 #56 的分支，逐行與 main 比對後刪除
- 問題與修正：#58 合併時 GitHub 回 502，AI 沒有重試合併，先查 PR 狀態確認已合併；推送遇到 `commit_refs_rules` 錯誤，重試後成功
- 成熟度：L2（AI 審查，人決定授權）
- 證據：#58、#59 的審查紀錄；#58 合併紀錄

### 2026-11-08｜修正／測試｜S27 與 6.x 前置函式的審查後續

- Story／範圍：#56、#57 合併時 A、B 留下的建議
- 工具：Claude Code（Opus 5.5）＋ BMAD `bmad-build`；實作與審查都是子代理
- 怎麼用：AI 整理 A、B 的審查成 spec，B 的「停在 S27 不會更新」問使用者決定；A 對 `unassign_referee_if_member` 的決定照採用
- AI 產出：S27 切回分頁且超過 30 秒時重抓、只在開放報名／報名截止時查詢、抽籤後更新公開賽事快取；`unassign_referee_if_member` 對非待開打／進行中場次拋 `ValueError`；預估測試改比結算紀錄的值並補「優先期已結算」情境；contracts 五處
- 人做了什麼：使用者決定 S27 回到分頁時重抓（反轉上一輪審查關掉重抓的決定）
- 驗證：competition 與架構測試 1041 passed、lint 通過；修補後相關 129 個與前端 54 個通過；讓預估改到結算紀錄的變異會紅（全套以 CI 為準）
- 問題與修正：A 指出上一輪的「不留痕跡」測試比對的是 identity map 裡同一個 ORM 物件，必定相等，AI 自己的審查沒抓到；審查員又找到 contracts 寫的 503 條件只寫開放報名、錯誤狀態測試在 rollback 後才比對（空斷言）。實作子代理回報已把測試裡的 `"draft"` 改成合法狀態，實際上 sed 沒對到，下一輪 tsc 才抓到
- 成熟度：L3（AI 實作、審查與修正，人決定取捨）
- 證據：spec 的 Review Triage Log；本 PR 的 CI 紀錄

### 2026-11-09｜需求／程式／測試｜S12 我的隊伍顯示下一場（4.1、5.1、5.5 的 UX-DR37）

- Story／範圍：盤點時發現 4.1、5.1、5.5 共有的 AC「S12 顯示下一場對手、時間、報到倒數並可進 S4」沒有實作也沒有延後；`spec-5-1-s12-next-match.md`
- 工具：Claude Code（Opus 5.5）＋ BMAD `bmad-build`；調查、實作、三個審查員都是子代理
- 怎麼用：依專案規則以 git 判斷 epic-5-context 過期（#50 改過 epics.md）後重新產生；調查子代理整理 S12、registration 公開函式、S13 範本與報到倒數；AI 寫 spec，兩處使用者會看到的選擇先問人；實作子代理照 spec 做；Blind Hunter、Edge Case Hunter、Verification Gap 三層審查
- AI 產出：competition `GET /me/next-matches`（經 `registration_port` 呼叫 C 既有的 `list_my_teams`，不改 registration）、`NextMatch`；S12 卡片下方的下一場列（對手、時間、報到倒數、進行中／等待結果確認，連 S4）、`MyTeamsPage` 可選插槽；後端 `test_next_matches.py` 與 port 測試、前端 `next-match-row.test.tsx` 與 S12 兩案；contracts、traceability；5.1、5.5 改 done
- 人做了什麼：使用者決定補做而非延後；決定下一場放卡片下方另一列、進行中與申訴期也顯示並連 S4；核准 spec
- 驗證：實作子代理回報後端 competition＋registration 1443 passed、lint 通過，審查修正後相關 34 passed；AI 自己在容器重跑前端 tsc、相關 61 個測試、改動檔的 biome 通過；修正後的後端全套因本機記憶體不足被中止，改以 PR 的 CI 為準
- 問題與修正：三層審查共 13 點，修 7 點、駁回 6 點（理由在 spec 的 Review Triage Log）。實際修正：後端測試全用替身取代 `list_my_teams`，C 改欄位名稱時 S12 下一場會靜默消失而測試全過；停在 S12 時下一場不會更新，過棄權期限後列上沒有狀態；「對手未定」靠比對中文標籤；缺輪空與季軍賽的測試。mypy 抓到實作把前一個迴圈的 `match` 變數用在下一個迴圈，原本的測試沒抓到，補了回歸測試。AI 第一次重跑前端時新測試在冷啟動失敗一次（報到開放只留 1.5 秒），放寬到 3 秒後連跑 4 次都過
- 成熟度：L3（AI 實作、審查與修正，人決定範圍與版面）
- 證據：spec 的 Review Triage Log；本 PR 的 CI 紀錄
### 2026-11-09｜審查／合併｜#61、#63、#64、#66、#67 與 #65 的設計回覆

- Story／範圍：A 的 7.3（#61）、5.6 第二階段（#66）、7.1 第三階段（#67）；B 的 6.1（#63）、6.5 第一階段草稿（#65）；C 的 6.4（#64）
- 工具：Claude Code（Opus 5.5）；每個 PR 一個審查子代理讀整份 diff、spec、contracts 與相關 service
- 怎麼用：子代理查 AC、鎖順序與交易邊界（AD-5、AD-6）、呼叫方向、權限與 IDOR、遷移鏈、併發測試拿掉鎖會不會紅、前端查詢 key 與失效；#66 另在臨時 worktree 跑 tsc 與單元測試，並故意改壞兩處邏輯確認測試會紅；#63 用 `git merge-tree` 在記憶體裡試合併 main 列出衝突
- AI 產出：#61 確認修正後合併；#63 要求修改（遷移分岔成兩個 head、與 6.4 同名私有函式會互相覆蓋、產生的 client 不要手動解），B 修完後核准並合併；#64 核准附建議（併發測試沒證明拿掉鎖會失敗等），合併後留言請 C 補；#66 核准附建議並合併；#67 核准附建議（回滾時截圖留在磁碟），合併後留言請 A 修或登記；#65 轉達對手未定時先拒絕的決定
- 人做了什麼：使用者決定 #65 對手未定時回 409 拒絕取消資格；授權由 D 審查並合併所有人的 PR
- 驗證：每個 PR 合併前確認 CI 綠燈與核准；合併後查 PR 狀態
- 問題與修正：GitHub 不套用 `.gitattributes` 的 `merge=union`，`sprint-status.yaml` 與 AI 紀錄在本機能自動合併、GitHub 卻顯示衝突；AI 在 worktree 合併 main 準備推送時，A 已推了同樣的合併，推送被拒，確認兩邊內容相同後丟棄本機版本
- 成熟度：L2（AI 審查，人決定設計與授權）
- 證據：各 PR 的審查與留言

### 2026-11-09｜狀態盤點｜5.1、5.3、5.4、5.5、5.6 對照 AC

- Story／範圍：D 負責、仍標 in-progress／review 的五個 Story
- 工具：Claude Code（Opus 5.5）；稽核子代理逐條對照 epics.md 的 AC、期中版規則與 deferred-work
- 怎麼用：每條 AC 找實作位置與至少一支測試，分成實作＋測試、實作無測試、未實作、期中後延後
- AI 產出：5.3、5.4 改 done；5.6 AC 全部完成，等統一 code review；5.1、5.5 缺 S12 我的隊伍的「下一場」顯示（UX-DR37），4.1 已 done 的同一條 AC 也沒做
- 人做了什麼：使用者同意盤點並更新狀態
- 驗證：AI 自己再查 `MyTeamCard` 與前端，確認 S12 沒有下一場欄位、deferred-work 也沒有記錄
- 成熟度：L2（AI 盤點，人決定）
- 證據：本 PR 的 sprint-status 變更

### 2026-11-09｜統一 code review｜5.6、5.8、7.1、7.3

- Story／範圍：標 review 的四個 Story（5.6 D、5.8／7.1／7.3 A）
- 工具：Claude Code（Opus 5.5）；兩個唯讀審查子代理分別對照 5.6＋5.8、7.1＋7.3 的 AC、spec 與 deferred-work
- 怎麼用：每條 AC 找實作與測試位置，分成完成／部分／未完成，再列錯誤與失敗情境；AI 自己讀程式碼確認唯一的中低等級錯誤
- AI 產出：5.6、7.1、7.3 對照 AC 完成改 done；5.8 找到雙方棄權的場次確認後，下一輪對應位置仍顯示「M1 勝者」而不是「—」＋「輪空」（`_source` 只看本場狀態），修正為來源場次已確認卻沒送出隊伍時不顯示待定列，補後端回歸測試；7.1／7.3 的低等級問題與直播連結差異登記 deferred-work
- 人做了什麼：使用者同意由 D 統一審查所有人的 Story
- 驗證：改動檔 ruff、mypy 通過；資料庫測試以本 PR 的 CI 為準（本機記憶體不足以跑全套）
- 成熟度：L2（AI 審查與修正，人授權）
- 證據：本 PR 的 diff、CI 紀錄

### 2026-11-10｜接手審查與驗證｜Story 6.5 第二階段 C（#76）

- Story／範圍：B 的 #76（對戰樹取消資格標記與處理理由），B 的 AI 額度用完，依 PR 交接由 D 收尾
- 工具：Claude Code（Opus 5.5）；後端、前端各一個審查子代理；Playwright 實際開瀏覽器
- 怎麼用：子代理讀 diff、spec 與 contracts 找問題，AI 逐點判斷並修；在獨立的 compose 專案載入示範資料，經 API 檢舉並判屬實，再用 Playwright 開 S3、S4、S12、S17（桌面與 375 px）截圖並檢查標記數與橫向捲動
- AI 產出：S4 不穩的負向測試改成等對戰表快取有資料才斷言（故意改壞確認會紅）；補輪空、第一輪淘汰、一般隊員讀理由、公開單場與 S30 帶旗標的測試；對戰樹輪詢比對 `disqualified`；修正 contracts 與註解（S30 也帶真值）、503 訊息、理由查詢依賴的規則說明；spec 補 Review Triage Log 10 列與驗證結果
- 人做了什麼：使用者決定由 D 全部接手；介面文字「主辦方的處理理由」「處理時間：」交給 B 確認
- 驗證：容器內後端相關 38 passed、前端相關 61 passed，ruff、mypy、tsc、biome 通過；瀏覽器實走四個畫面桌面與 375 px 都正確；完整測試以 CI 為準
- 問題與修正：Chrome 擴充沒連上，改用本機 Python Playwright；本機 Playwright 版本對不上下載的瀏覽器，改指定已安裝的 chromium；中文 JSON 從 Git Bash 送出被截斷，改用 UTF-8 檔案送
- 成熟度：L3（AI 審查、修正與實測，人決定接手範圍與介面文字）
- 證據：#76 的 spec Review Triage Log、本次提交、CI 紀錄
- 後續（同日）：使用者確認介面文字照 B 的實作定案、不再回問 B；AI 依使用者指示把決定寫進 spec 的 Decisions，spec 與 sprint-status 的 6-5 改為 done

### 2026-11-10｜S4 比分登錄表 375 px 不橫向捲動｜Story 5.3（配合 7.2 #77）

- Story／範圍：A 的 #77（7.2 第三階段）在 mobile-375 失敗於 D 的 `ScoreEntryPanel` 表格內橫向捲動；使用者決定由 D 改版面
- 工具：Claude Code（Opus 5.5）；Playwright 量測
- 怎麼用：做暫時的測試頁（不提交）把面板五種狀態（逐局輸入、已登錄、勝負制輸入、勝負制已登錄、已送出，加上按「修改」後）放在一起，以 320／375／768 px 量 `table-container` 的 scrollWidth 與 clientWidth 差
- AI 產出：窄螢幕縮小欄距、隊名表頭與勝方按鈕可換行、比分框 `w-12`（`sm` 以上維持 `w-20`）、動作鈕直排；`sm` 以上版面不變
- 人做了什麼：使用者選擇改版面而不是把表格列為例外
- 驗證：375 px 五種狀態溢出由 143～295 px 降為 0，768 px 維持 0；比分面板單元測試 67 passed、tsc、biome 通過
- 問題與修正：第一次 `docker cp` 沒複製到測試頁，頁面顯示的是主程式，量不到；重新複製後正常
- 成熟度：L3（AI 實作與量測，人決定方向）
- 證據：本 PR 的 diff、CI 紀錄
- 後續（同日，#78 的審查意見）：A 指出沒有空格的英文長隊名仍溢出 272 px、`w-12` 比分框放不下 3 位數；AI 改用 `[overflow-wrap:anywhere]` 與窄螢幕 `px-1`，用同一個測試頁以中文長名、英文長名、短名各量 375／768 px，表格與比分框溢出都是 0；單元測試 67 passed、tsc、biome 通過

### 2026-11-10｜統一 code review｜Story 7.2

- Story／範圍：7.2 端對端演練（A，#77、#80），依組內決定由 D 做最後統一審查並結案
- 工具：Claude Code（Opus 5.5）；#77 用一個審查子代理找問題
- 怎麼用：逐條把 epics 的 7.2 AC（含期中版調整）對到 `tournament.spec.ts` 的步驟；#77 的 6 點審查意見由 AI 逐行對過程式碼後留言，#80 逐點確認修正
- AI 產出：AC 對照（32 隊兩款遊戲靠 `games.ts` 切換、第三款遊戲 3 人 BO5、AuditLog 查操作者與前後內容、觀眾 10 秒內看到結果、API 1 秒門檻、mobile-375）；sprint-status 7-2 改 done、spec 補結果、移除已解決的 375 px 延後項目
- 人做了什麼：使用者同意由 D 做統一審查並改 done；A 修正 6 點並跑完整 e2e
- 驗證：A 在 #80 的完整 e2e（desktop＋mobile-375）20 passed、0 failed；#78 分支 mobile-375《特戰英豪》32 隊通過
- 問題與修正：第三款遊戲的比分型態（rounds）與《特戰英豪》相同，只能和其中一款不同（比分型態只有兩種），人數與 BO 都不同，判定符合 AC
- 成熟度：L3（AI 審查與對照，人決定結案）
- 證據：#77、#80 的審查留言，本 PR 的 diff

### 2026-11-18｜文件／圖面對應程式｜B、C、D 的圖標註程式檔、函式與使用案例編號

- Story／範圍：期中文件 B、C、D（組內認為圖偏文件層，程式已完成，應標出實際程式位置；講評要求泳道圖標上使用案例編號）
- 工具：Claude Code（Opus 5.5）
- 怎麼用：AI 逐張對照 `backend/app` 的程式找出每個步驟、轉換、資料表實際所在的檔案與函式，改 Mermaid 與自訂語法的圖原始碼，重新排版 PDF／Word，並看渲染後的圖檢查重疊
- AI 產出：泳道圖每一步標〔使用案例編號〕與函式；使用案例總覽圖的功能群標後端模組目錄；賽事、報名狀態圖標負責轉換的函式並把期中後才做的轉換標出；ERD、類別圖標 `models.py`；循序圖標 API 路徑與各步驟函式；C 的架構圖與模組依賴圖標程式位置
- 人做了什麼：使用者決定 B、C、D 都做、只標在圖上、立即開 PR
- 驗證：每個函式名稱都在 `main` 的程式中 grep 確認存在；看渲染後的圖，MATCH 自我關聯的欄位名與標籤重疊，改為放進實體的屬性列
- 問題與修正：程式裡沒有呼叫端的轉換（截止後延長報名、主辦方取消、退賽、退回、撤回）原本畫得像已實作，標註時一併標成期中後
- 成熟度：L3（AI 對照程式產出，人決定範圍）
- 證據：本 PR 的 diff

### 2026-11-20｜需求／設計｜Story 5.7 勝隊上傳結算截圖的 spec

- Story／範圍：5.7（FR-28、FR-36、AD-15）；`spec-5-7-settlement-screenshot.md`
- 工具：Claude Code（Fable 5.2 子代理）＋ bmad-build
- 怎麼用：派工給在獨立 worktree 的子代理，要求讀 epics、PRD、UX、架構與既有的段位截圖／申訴附件程式後寫 spec，在 Checkpoint 1 停下回報 Decisions 與使用者會察覺的需求缺口
- AI 產出：spec（Intent、Boundaries、7 個 Decisions、11 列 I/O 表、Code Map、13 個 task）與 4 個待決事項（上傳期限、改判後的舊截圖、S32 要不要連到場次頁、棄權場次能不能上傳）
- 人做了什麼：四題都選提案選項並核准 Decisions 1～7；決定 S32 這次不動，記進 deferred-work 留給 B
- 驗證：驗收條件逐條對照 epics.md Story 5.7、PRD FR-28、UX-DR32 的原文
- 問題與修正：epics 沒寫的四件事 AI 沒有自己假設，列成問題問人；資料表比期中 B 文件多 `team_id`、`uploaded_by` 兩欄，在 Decisions 與 PR 說明標出
- 成熟度：L3（AI 依既有規格產出 spec，人在 checkpoint 決策）
- 證據：`_bmad-output/implementation-artifacts/spec-5-7-settlement-screenshot.md`

### 2026-11-20｜程式／程式生成與審查｜Story 5.7 勝隊上傳結算截圖

- Story／範圍：5.7；後端 competition（資料表、遷移、三支 API）、前端 S4「結算截圖」Card
- 工具：Claude Code（Fable 5.2 子代理）＋ bmad-build；另開一個只拿到 diff 與期望結果的審查子代理
- 怎麼用：spec 核准後由同一個子代理實作，自己跑測試、lint、e2e 與突變檢查；審查子代理不看製作過程，只挑毛病
- AI 產出：後端 1 個新模組檔、1 支遷移、3 支 API、28 個整合測試；前端 3 個新檔、15 個單元測試、1 個走真 API 的 e2e（desktop＋mobile-375）；重新產生 API client
- 人做了什麼：核准 spec；session 中斷後指示接續並先合併 main
- 驗證：後端 competition／disputes／registration／core／worker 與架構、遷移測試 1973 passed；lint（mypy、ty、ruff）通過；前端 typecheck、biome 通過，單元測試 1040 passed；e2e 2 passed；突變檢查（拿掉勝隊隊長判斷）6 個測試失敗，還原後 28 passed
- 問題與修正：(1) 公開單場的新欄位原本叫 `result_submitted`，既有測試 `test_public_match_hides_submitter` 以「回應不含 submitted」檢查而失敗，AI 改欄位名稱而不是改那個測試；(2) 審查子代理發現圖片查詢的 key 放在場次前綴下，頁面每次重抓都重新下載圖片，已移出前綴並補測試；(3) 審查指出 3 個測試「實作壞掉也會過」（提交失敗的清檔、看不到上傳區的斷言太早、送出後被取消資格），已補強；(4) AI 自己寫的提交失敗測試用 `monkeypatch.undo()` 連 fixture 的替身一起還原，跑測試時失敗才發現，改用獨立的 MonkeyPatch；(5) 前端單元測試整套跑時有 1～4 個與本次無關的案例偶發逾時（每次不同），改兩個 worker 後全過，判斷是機器負載，未修
- 成熟度：L4（規劃 → 實作 → 獨立審查 → 測試與突變檢查，人只在 checkpoint 決策）
- 證據：本 PR 的 diff、spec 的 Review Triage Log
### 2026-11-20｜程式／程式生成＋測試｜Story 4.2 報名截止時自動抽籤

- Story／範圍：4.2（期中後的擱置 Story；分支 `story/4-2-auto-draw`，Draft PR）
- 工具：Claude Code（Opus 5.5）＋ bmad-build；1 個只讀的審查子代理
- 怎麼用：派工寫明期望結果（截止補位後同一週期由系統抽籤、正取不足只發一次事件、手動抽籤不變、不做延長報名與取消）與驗證方式（frozen_clock、併發、lint、架構測試、變異測試）；AI 寫 spec（spec-4-2-auto-draw.md）、實作、跑測試，再交給審查子代理挑毛病
- AI 產出：worker 工作 `auto_draw_closed`；competition `auto_draw`／`auto_draw_due`，把 `draw()` 後半抽成手動與自動共用的 `_create_bracket`；新資料表 `auto_draw_skip`（賽事＋報名截止時間唯一，讓事件只發一次）與遷移；事件 `AutoDrawSkipped`；tournaments 新增 `list_closed_tournament_ids`；3 個新測試檔（服務層、worker 一輪接真的 registration、兩條連線的手動／自動併發）
- 人做了什麼：派工時定下行為與界線（操作者為系統、只發事件、不做 2.5／2.6）；spec 的 Checkpoint 1 沒有經過本人核准，PR 維持 Draft 等本人核准
- 驗證：全部後端測試 2434 passed、1 failed（mailpit 沒啟動，SMTP 測試連不上，與本 Story 無關）；審查修正後相關模組加架構、遷移測試 1876 passed；`scripts/lint.sh` 通過；變異測試把自動抽籤改成不呼叫，worker 測試 3 項中 2 項失敗，還原後通過
- 問題與修正：AI 第一版測試以為 `BracketRead` 有 `team_count`，第一次執行 4 項失敗，改用場次中的隊伍比對；第一版 `service.py` 沒照 ruff format，被 lint 擋下；審查子代理指出已判定不足的賽事每一輪都會被 `lock_tournament`，改為先以不加鎖的讀取排除；另外 5 點（期中事件不補發、持續拋錯只寫 log、registration `mark_drawn` 型別、併發測試是機率性、2.5 必須轉回 `open`）寫進 spec 與 deferred-work
- 成熟度：L4（依 spec 實作，多層測試、變異測試與獨立審查子代理驗證；人只在派工與核准 spec 時決策）
- 證據：`_bmad-output/implementation-artifacts/spec-4-2-auto-draw.md`、本 PR 的 diff

### 2026-11-22｜需求／驗收條件與細部設計｜Story 4.5 抽籤後退賽與候補遞補 spec

- Story／範圍：4.5（期中擱置、期末照原版 AC）；連帶 6.5 抽籤後取消資格改走遞補
- 工具：Claude Code（Opus 5.5）＋ bmad-build（子代理在獨立 worktree 執行，停在 Checkpoint 1）
- 怎麼用：派工寫明既定方向（competition 主導、AD-6 鎖序、截止後順位與每校 2 隊、無候補 walkover、6.5 接上同一套）與驗證方式；AI 讀 epics 4.5／5.1／6.5、3.7／3.8／6.5／4.2 的 spec、架構 AD-4／6／7／20 與程式後寫 spec，需求沒講清楚的地方列成「待決定」
- AI 產出：spec（Intent、Boundaries、16 列 I/O 表、Code Map、14 個 task）與 8 題待決定（每題 2～3 個選項＋建議）：輪空隊對手未定又沒有候補、自訂模式遞補、6.5 怎麼接（含 4 個子項）、報到後不能退賽、對話框文字、通知對象、重賽中的第一場、4.2 的後續
- 人做了什麼：8 題全部採建議選項並核准，spec 超過 1,600 tokens 仍整份保留；自訂模式與 4.2 後續記進 deferred-work
- 驗證：每條規則對照 epics 原文與實際程式（`disqualification._plan`、`_backfill_released_locked` 對非 campus 直接 return、`create_tournament` 一律 campus、`confirm_walkover` 要求一方為空）
- 問題與修正：AI 查出 CONTRIBUTING 7.3「不改 B 的既有函式」與 6.5 必須改行為的衝突，沒有自己決定，列成選項；也查出 `backfill_vacancies` 以「名額 − 正取數」算空位、抽籤後不能沿用，寫進 Design Notes
- 成熟度：L3（AI 依既有規格產出 spec，人在 checkpoint 決策）
- 證據：`_bmad-output/implementation-artifacts/spec-4-5-post-draw-withdrawal.md`

### 2026-11-23｜程式＋測試／程式生成、審查與突變檢查｜Story 4.5 抽籤後退賽與候補遞補

- Story／範圍：4.5；competition 新檔 `retirement.py`、兩支 API、registration 新增 3 個公開函式、notifications 2 條規則、S17 退賽區塊
- 工具：Claude Code（Opus 5.5）＋ bmad-build；1 個實作子代理、3 個只拿 diff 的審查子代理（Blind Hunter、Edge Case Hunter、Verification Gap）
- 怎麼用：spec 核准後由子代理實作；三層審查找出問題，主 session 逐條判定後派回同一個子代理修正；主 session 自己跑完整測試與突變檢查
- AI 產出：後端 5 個新測試檔（51 個測試）加既有檔新增 14 個測試；前端 3 個新檔、7 個單元測試、1 支 e2e（desktop＋mobile-375）
- 人做了什麼：核准 spec 與 8 個決定；要求 6.5 只改 `service.disqualify` 那一行轉呼叫、B 的 `disqualification.py` 不動
- 驗證：完整 `scripts/test.sh` 2725 passed（第一輪 1 failed，見下）、覆蓋率 97%、`retirement.py` 97%；`scripts/lint.sh` 通過；前端 build、typecheck、biome 通過，單元測試 1151 passed；e2e 2 passed；突變檢查：讓 `backfill_drawn_from_waitlist` 直接回 None，6 個測試失敗、還原後 14 passed；拿掉報到／比分／截圖的 `lock_tournament`，3 個鎖序測試失敗、還原後通過
- 問題與修正：(1) 子代理的併發測試抓到報到只鎖場次、退賽先鎖賽事時會死結，報到改成先鎖賽事；審查再指出比分寫入與結算截圖是同一機制，一起修正並補確定性鎖序測試（順帶結掉 deferred 的兩項）；(2) 所有退賽測試都用替身、不看學校，「先讓離開的隊伍出局、再取候補」的順序沒有任何測試保護，補了真 registration 的測試，對調順序時失敗；(3) 寫入後才 `assert`，改成業務錯誤避免 500；(4) 退賽被拒後區塊被卸載、錯誤訊息一閃即逝（與 3.7 同一個 bug），改成確認框開著時保持掛載；(5) 第一輪完整測試因新測試檔沒寫進 `traceability.yaml` 失敗；(6) 21 項審查發現中 10 項駁回，理由記在 spec 的 Review Triage Log
- 成熟度：L4（規劃 → 實作 → 三層獨立審查 → 完整測試、e2e 與突變檢查，人只在 checkpoint 決策）
- 證據：spec 的 Implementation Notes、Review Triage Log；本 PR 的 diff

### 2026-11-23｜程式＋測試／修 bug、審查與突變檢查｜賽事取消後的公開場次頁（deferred 項目）

- Story／範圍：deferred-work「賽事取消後公開單場仍回傳申訴期限」（2.6 合併後的後續）；competition `get_public_match`、S4 場次頁
- 工具：Claude Code（Opus 5.5）＋ bmad-build；1 個實作子代理、3 個只拿 diff 的審查子代理（Blind Hunter、Edge Case Hunter、Verification Gap）
- 怎麼用：AI 先查程式找出影響範圍（「我的下一場」、申訴、比分、報到後端已擋取消賽事，不用改），把 3 個看得到的決定列成選項給人選；spec 核准後由子代理實作，三層審查後主 session 逐條判定並修正
- AI 產出：`PublicMatchDetail.tournament_status`；取消時 `appeal_deadline`、`appeal_started_at`、`forfeit_deadline` 回 null；場次頁取消橫幅；`MatchCheckIn` 取消時不顯示倒數與報到按鈕；後端 3 個、前端 3 個新測試
- 人做了什麼：3 個決定採建議（兩種倒數都不顯示、加橫幅、場次狀態標籤不變），把核准方式交給 AI 判斷
- 驗證：後端 `test_match_api.py`＋`test_traceability.py` 21 passed；前端 vitest 全套 1187 passed（修正前），修正後 `match-route`＋`match-check-in` 31 passed，tsc、biome、ruff、mypy 通過；突變檢查：拿掉 `MatchCheckIn` 的取消判斷，新測試失敗，放回後通過；後端全套與 CI 見本 PR
- 問題與修正：(1) AI 寫的 spec 以為後端把 `forfeit_deadline` 設為 null 就能讓報到倒數消失，三個審查子代理都指出「報到開放」「距預定開始」兩段倒數是用預定時間算的，取消後仍會顯示，隊長還會看到「目前無法報到，請重新整理頁面」，改在 `MatchCheckIn` 判斷並補測試；(2) spec 的 I/O 表把進行中寫成不存在的 `in_progress`，實作子代理發現；(3) 主 session 把「未取消」測試的斷言猜成 `ongoing`，執行失敗才發現抽籤後是 `published`；(4) 實作子代理在本機跑後端全套時 `test_rules.py` 有不固定的測試失敗（每次不同、通知模組未改），未查明，交給 CI；(5) 12 項審查發現中 6 項駁回，理由記在 spec 的 Review Triage Log
- 成熟度：L4（規劃 → 實作 → 三層獨立審查 → 測試與突變檢查，人只在 checkpoint 決策）
- 證據：`_bmad-output/implementation-artifacts/spec-deferred-public-match-cancelled.md`、本 PR 的 diff

### 2026-11-23｜程式＋測試／修 bug、審查與查證｜略過自動抽籤後正取補足再自動抽籤（deferred 項目）

- Story／範圍：4.5 留下的 deferred（4.2 正取不足略過後，同一次報名截止不再自動抽籤）；competition `auto_draw`、`auto_draw_due`
- 工具：Claude Code（Opus 5.5）＋ bmad-build；1 個實作子代理、3 個只拿 diff 的審查子代理（Blind Hunter、Edge Case Hunter、Verification Gap）
- 怎麼用：AI 依 deferred 的修法寫 spec，列 2 個看得到的決定給人選；子代理實作後三層審查，主 session 逐條判定、查證並修正
- AI 產出：略過紀錄改為只防重複事件，正取補足 2 隊時照常自動抽籤；預先排除抽成 `_skipped_and_still_short` 並放進 try；競賽契約文件同步；後端新增 6 個測試（含參數化 7 筆）
- 人做了什麼：先照建議選「補足後自動抽籤」「通知加一句說明」；審查發現前提不成立後，改決定為「程式保留、通知不改」
- 驗證：`test_auto_draw.py`、`test_auto_draw_concurrency.py`、worker `test_auto_draw.py`、`test_rules.py`、`test_traceability.py` 64 passed；ruff、mypy 通過；突變檢查：拿掉預先排除，「仍不足不鎖」測試失敗，放回後通過；後端全套見本 PR 的 CI
- 問題與修正：(1) 這項 deferred 是 AI 在 4.5 spec 寫的，前提「提高名額讓候補遞補到 2 隊」沒有查證；審查子代理質疑測試的候補是人為寫入，主 session 追 `fill_from_waitlist`、`waitlist_order` 才確認截止時已補滿、剩下的候補都超過每校上限，這條路目前走不到，原本要加的通知句子會誤導主辦方，改請人重新決定；(2) 預先排除的跨模組查詢放在 try 外，拋錯會讓同一輪後面的賽事都不抽籤；(3) 「不鎖」的測試原本只看結果，拿掉預先排除也會過，改用 spy；(4) 契約文件沒跟著改；(5) 11 項審查發現中 4 項駁回，理由記在 spec 的 Review Triage Log
- 成熟度：L4（規劃 → 實作 → 三層獨立審查 → 查證、測試與突變檢查，人在 checkpoint 與改決定時決策）
- 證據：`_bmad-output/implementation-artifacts/spec-deferred-auto-draw-after-skip.md`、本 PR 的 diff

### 2026-11-23｜程式＋測試／修 bug（審查建議）｜自動抽籤的預先排除放進 savepoint

- Story／範圍：#113 審查時 A 的行內建議；competition `auto_draw_due`
- 工具：Claude Code（Opus 5.5）＋ bmad-build（oneshot）；1 個只看改動的審查子代理（Blind Hunter）
- 怎麼用：AI 依 A 的建議把預先排除移進每個候選的 savepoint，寫一個會拋真 SQL 錯誤的測試，審查後逐條判定
- AI 產出：`auto_draw_due` 調整與 docstring；新測試 `test_due_prefilter_sql_error_skips_only_that_tournament`；deferred-work 新增 1 項
- 人做了什麼：A 在 #113 指出 docstring「查詢拋錯只略過這一場」對 SQL 錯誤不成立；擁有者指示「修」
- 驗證：自動抽籤 3 個測試檔 34 passed；ruff、mypy 通過；突變檢查：換回修正前的 `service.py`，新測試失敗，換回後通過；後端全套見本 PR 的 CI
- 問題與修正：(1) #113 的 AI 只把預先排除放進 try、沒放進 savepoint，以為例外都能就地吞掉，沒想到 PostgreSQL 的 SQL 錯誤會讓整個外層交易失效，由組員審查發現；(2) AI 做突變檢查時在容器內執行 `git show ... > service.py`，容器沒有 git，重新導向把檔案清空，靠事先備份還原（本機檔案未受影響）；(3) 審查 10 項中 3 項修正、1 項延後（`auto_confirm_expired` 同類問題，未驗證）、5 項駁回、1 項為本紀錄
- 成熟度：L3（AI 依組員建議修正並驗證，人決定要不要做）
- 證據：`_bmad-output/implementation-artifacts/spec-auto-draw-prefilter-savepoint.md`、本 PR 的 diff

### 2026-11-23｜程式＋測試／修 bug（防禦性）｜申訴期滿自動確認遇到非預期例外只略過那一場

- Story／範圍：deferred-work「auto_confirm_expired 只攔 ValueError」（未驗證）；competition `auto_confirm_expired`（5.5，D 寫的）
- 工具：Claude Code（Opus 5.5）＋ bmad-build（oneshot）；1 個只看改動的審查子代理（Blind Hunter）
- 怎麼用：AI 先查證能不能發生（讀 `confirm_match`、`advance` 的例外來源），結論是資料一致時走不到，依擁有者「自動照建議」的授權做防禦性修正並補測試
- AI 產出：`except Exception` 分支與 docstring；新測試 `test_unexpected_error_does_not_block_other_expired_matches`；刪除 deferred 項目
- 人做了什麼：授權之後的決定都自動採建議
- 驗證：`test_confirm_advance.py`、worker `test_confirm_expired_appeals.py` 50 passed；mypy 通過；突變檢查：換回修正前的 `service.py`，新測試失敗，換回後通過；後端全套見本 PR 的 CI
- 問題與修正：(1) AI 第一版測試用 `BusinessError(..., status_code=503)` 模擬 registration 無法使用，但 `BusinessError` 只接受 4xx，建構時就拋 `ValueError`，測試走的是舊分支，執行時斷言失敗才發現，改用實際的 `RegistrationUnavailableError`；(2) 第一次用 shell heredoc 一次寫 spec、程式與測試，引號沒配對而失敗，改成先寫成 Python 腳本再執行；(3) 審查子代理說確認流程不會呼叫 registration，查 `advance` → `_unassign_if_member` → `registration_port.is_member` 後判定為誤判；10 項中 2 項修正、8 項駁回或判定不成立
- 成熟度：L3（AI 查證、修正、驗證，人只授權）
- 證據：`_bmad-output/implementation-artifacts/spec-auto-confirm-catch-all.md`、本 PR 的 diff

### 2026-11-25｜專案管理／查證延後項目｜刪除兩個已不成立的 5.5 延後項目

- Story／範圍：deferred-work 中 D 負責的 `spec-5-5-confirm-advance.md` 兩項（皆標「未驗證，若為真屬 medium」）
- 工具：Claude Code（Opus 5.5）
- 怎麼用：AI 逐項讀呼叫端與狀態限制查證前提，不改程式，只刪除查證後不成立的項目
- AI 產出：查證結論與 `deferred-work.md` 的刪除
- 人做了什麼：授權「自動照建議處理」
- 驗證：(1) `confirm_walkover` 只有兩個呼叫端：`disqualification.py` 決賽頂替時，季軍賽另一方未定會先拋 `DISQUALIFY_OPPONENT_PENDING`，被清空的一方來源準決賽已確認；`retirement.py` 退賽時先確認對手已定。(2) `correct_result` 只接受申訴中的場次，晉級在確認時才發生，所以準決賽申訴期間季軍賽、決賽還沒有這場的隊伍，賽事也要決賽與季軍賽都確認後才結束
- 問題與修正：無程式變更；這兩項是 5.5 審查時預先假設 6.2／6.5 的實作方式，實作後前提不成立
- 成熟度：L3
- 證據：本 PR 的 diff

### 2026-11-25｜程式＋資料庫／整理延後項目｜S30 裁判名單共用查詢、場次裁判欄加索引

- Story／範圍：deferred-work 中 D 的兩項（spec-2-7 裁判名單查詢重複定義〔中〕、spec-4-4 `referee_account_id` 索引）；另查證 spec-2-6「賽事取消後 S30 仍可操作」的 competition 部分
- 工具：Claude Code（Opus 5.5）＋ bmad-build（dispatch：1 個實作子代理、3 個審查子代理）
- 怎麼用：AI 查證三項、寫 spec、子代理實作；AI 自己跑遷移來回與前端測試，再分類審查意見
- AI 產出：S30 改匯入 tournaments 的 `refereesQueryOptions`；`Match.referee_account_id` 索引與遷移 `d4b8f2a6c1e9`；刪除 2 個 deferred 項目、新增 2 個（tournaments 註解過時、spec-2-6 的 S30 查證結果）
- 人做了什麼：指示「做我們的事情就好」，並授權自動採建議
- 驗證：`test_migrations.py`＋`test_referee_matches.py` 26 passed；遷移 upgrade → downgrade -1 → upgrade，用 `pg_indexes` 確認索引出現、消失、再出現；前端 `referee-pages`＋`organizer-matches` 49 passed，tsc、biome 通過；後端全套見本 PR 的 CI
- 問題與修正：(1) 刪 deferred 項目時連章節標題一起刪掉，底下 S27、3.6 兩個別人的項目被歸到 spec-7-1，兩個審查子代理都發現後補回；(2) spec 寫的 S31 測試路徑 `referees*.test.tsx` 不存在，實際是 `referee-pages.test.tsx`；(3) 實作子代理沒跑 downgrade，由 AI 補做。審查共 11 項：修正 3 項、延後 1 項、駁回 7 項
- 查證結論：賽事取消後，competition 的改時間、指派裁判 API 已回 409，且有測試涵蓋，S30 不用改
- 成熟度：L3
- 證據：`_bmad-output/implementation-artifacts/spec-deferred-d-cleanup.md`、本 PR 的 diff

### 2026-11-25｜測試／壓力與負載測試｜五個情境的階梯加壓、找出執行緒池瓶頸

- Story／範圍：補做 A 文件 v1.2 移除的壓力測試，定位為補充量測，結果供 F 測試報告使用；涵蓋 NFR-1（同時報名不超收）與 NFR-2（API 1 秒內）
- 工具：Claude Code（Opus 5.5）＋ bmad-build（dispatch：1 個實作子代理、3 個審查子代理）、Locust 2.43.3、py-spy
- 怎麼用：AI 寫 spec，子代理寫壓測腳本並實跑；AI 讀回報後要求補資源紀錄、重跑上限階 3 次，並要它實證最重的結論；三個審查者交叉審查後交回修補，最後用縮小規模實跑 `run.sh all`
- AI 產出：`scripts/load/`（種子、locustfile、一鍵執行、正確性核對、資源摘要、README 結果表）；延後項目 3 筆（執行緒池與連線池互等、對戰表 CPU 成本、登入雜湊成本）
- 人做了什麼：決定趁進度有餘裕補做壓力測試；提醒本機效能會影響數字
- 驗證：
  - 觀眾輪詢 p95 < 1 秒的上限為 150 人（3 次 p95：900／240／760 ms）。
  - 32 隊同時報到全部成功、沒有重複（p95 1.4 秒）。
  - 200 隊同時報名不超收（正取 32 = 名額 32），但 129 筆回 500。
  - 同時登入上限 40 人。
  - 混合情境 75＋50＋32 時 p95 290 ms。
  - 根因對照實驗：只放大連線池沒有改善；執行緒池放大到 1000 後 RPS 從 1.5 升到 70。
  - 縮小版 `run.sh all` 五個情境都跑完。
- 問題與修正：
  - (1) 子代理第一版結論寫「伺服器卡死、不會自己恢復、要重啟」。AI 要求實證後，時間序列顯示約 9 分鐘會自己恢復，嚴重度由高降為中。py-spy 看到 40 條執行緒都卡在等連線，再用對照實驗證實根因是執行緒池，不是連線池。
  - (2) 子代理自己的 Locust 抖動邏輯讓所有使用者在第 5 秒同步，造成假的高延遲，發現後修正並重跑。
  - (3) 審查發現「只打本機」的檢查實際無效：Locust 會吞掉事件處理器的例外，`localhost.evil.com` 也能通過。改成精確比對主機名稱並立即結束，用三個惡意主機名稱驗證會被擋下。
  - (4) 審查發現壓測用的 backend 綁在所有網路介面，改為只綁本機。
  - (5) README 的「可用記憶體」實際是 FreePhysicalMemory，改取 Available。
  - 審查共 19 項：修正 15 項、駁回 3 項、主代理收尾 1 項。
- 成熟度：L4（子代理實作與實跑，主代理要求實證並推翻錯誤結論，三個審查者交叉審查）
- 證據：`scripts/load/README.md`、`_bmad-output/implementation-artifacts/spec-load-test.md` 的 Review Triage Log；commit：見本 PR
### 2026-11-25｜專案管理與流程／期末全面審查｜D 負責範圍還差什麼

- Story／範圍：D 負責的 Epic 4、Epic 5 全部 Story、competition 模組架構規則、D 的延後項目、spec 狀態與 AI 使用紀錄完整度
- 工具：Claude Code（Opus 5.5）＋ 4 個平行審查子代理（架構、Epic 4 驗收、Epic 5 驗收、延後項目與紀錄）
- 怎麼用：擁有者要求「完整審查一遍」；AI 分派四個唯讀審查，再自己讀程式查證重點結論，整理成依嚴重度排序的缺口清單
- AI 產出：缺口清單（中度 3 項：S27 沒提示順延輪次〔FR-23〕、`forfeit_next_due` 一場出錯擋住後面場次、自動收回裁判沒通知主辦方〔FR-37〕；低度含追溯表漏標、spec／epic 狀態過時、延後項目過時）；並指出 11/05 之後 33 筆 PR 審查沒有 AI 使用紀錄
- 人做了什麼：要求審查，並授權自動照建議處理
- 驗證：AI 自己讀 `forfeit_job.py:204-235` 與前端 `draw-queries.ts`，確認前兩項中度缺口屬實；`gh pr list` 與 grep 比對紀錄檔得出漏記的 PR 清單
- 問題與修正：(1) 架構審查原本說 `get_bracket` 會回傳 `delayed_rounds`，AI 據此在 spec 寫「不改 API」；實作時才發現沒有任何 GET 路由呼叫它，前提錯誤，spec 因此修訂一次；(2) 延後項目審查標記第 41 行（4.3 準決賽上限）仍待做，查證後已在 `reschedule` 修好且有測試，改為刪除
- 成熟度：L4（多個子代理平行審查，主代理查證後整合）
- 證據：本 PR 的 spec `spec-deferred-d-audit-gaps.md`；commit：見本 PR

### 2026-11-25｜程式＋測試／補審查缺口｜S27 順延輪次提示、棄權工作逐場隔離、報到併發測試

- Story／範圍：上一筆審查找出的 D 缺口（FR-23 順延提示、棄權背景工作錯誤隔離、5.1 併發測試、追溯表、spec／sprint-status 收尾）
- 工具：Claude Code（Opus 5.5）＋ bmad-build（dispatch：1 個實作子代理、3 個審查子代理）
- 怎麼用：AI 寫 spec，子代理實作；AI 讀實作回報後修訂 spec 一次，再由三個審查者交叉審查、AI 逐條查證分類，修補交回同一個實作子代理
- AI 產出：`DrawStatus.delayed_rounds` 與 S27 的 `DelayedRoundsNotice`；`forfeit_next_due` 逐場 savepoint 與同一輪略過已失敗場次；`test_check_in_concurrency.py`；`test_forfeit_job.py`、`test_draw_status.py` 新測試；追溯表補標 4.1–4.5、5.1、5.3、5.5；兩份 spec 與 epic-4、epic-5 改為 done；刪除 2 個延後項目
- 人做了什麼：授權自動照建議處理；S27 提示的呈現方式依「沒回就照建議」由 AI 決定
- 驗證：`test_check_in_concurrency.py`（排在前面）＋`test_check_in.py`＋`test_draw_status.py`＋`test_forfeit_job.py` 103 passed；突變檢查：拿掉 `begin_nested` 後新的兩個測試失敗（2 failed, 14 passed），還原後 16 passed；ruff、mypy 通過；前端 tsc、biome 通過，相關 vitest 通過；後端與前端全套見本 PR 的 CI
- 問題與修正：(1) 實作子代理發現沒有 GET API 能讀順延輪次，就在前端照抄一份後端規則；AI 判定這會變成兩份真實來源，修訂 spec 改由 draw-status API 提供；(2) 審查發現原本的失敗測試都在寫入前就丟錯，拿掉 savepoint 也會通過，補了真實 SQL 錯誤與寫完 audit 才失敗兩個測試；(3) 三個審查者都發現已抽籤時 draw-status 仍鎖賽事列，進行中會和報到、比分搶鎖，改為不加鎖；(4) 併發測試留下的操作紀錄（資料表禁止刪除）讓 `test_check_in.py` 依執行順序失敗，改為只算現存場次的紀錄；(5) 賽程讀取失敗時仍顯示提示，與 spec 矩陣不符，改為不顯示。審查共 15 項：修正 6 項、判定不成立 2 項、駁回 7 項
- 成熟度：L4（三個審查者平行審查，主代理查證分類並交回修補，突變檢查驗證測試有效）
- 證據：`_bmad-output/implementation-artifacts/spec-deferred-d-audit-gaps.md` 的 Review Triage Log；commit：見本 PR

### 2026-11-25｜測試／系統測試與端對端｜完整跑 test-all、補 FR-23 與 FR-25 的 e2e

- Story／範圍：期末系統測試（V 模型的系統測試層），以及 D 負責、原本沒有端對端測試的 FR-23（排程、順延提示、改時間通知）與 FR-25（判棄權）
- 工具：Claude Code（Opus 5.5）＋ bmad-build（dispatch：1 個實作子代理、3 個審查子代理）、Playwright
- 怎麼用：
  - AI 派子代理在獨立 worktree 完整跑 `scripts/test-all.sh`（含 e2e），核對報告。
  - 從追溯資料算出 41 條 FR 中有 6 條沒有 e2e，其中 2 條屬於 D，寫 spec 補上。
  - 子代理實作並實跑，三個審查者交叉審查後交回修補。
- AI 產出：
  - 系統測試報告（main 563db53）。
  - `frontend/tests/e2e/schedule-forfeit.spec.ts` 兩個測試。
  - `support/db.ts` 新增 `expireForfeitDeadlines`。
- 人做了什麼：問「接受度測試」「system testing」該怎麼做，同意 AI 的建議並授權自動處理
- 驗證：
  - test-all.sh 結束碼 0。前端單元 1271、後端單元 851、後端整合 2189、e2e 46 全部通過。
  - 覆蓋率 97.1%；NFR-2 的 p95：整合測試 175 ms、e2e 136 ms。
  - 依需求彙整的 50 列失敗皆為 0。
  - 新 e2e：desktop 2 passed、mobile-375 2 passed、重複執行也通過。
  - 突變：通知時間改錯會失敗，順延輪次改錯也會失敗。
- 問題與修正：
  - (1) 子代理第一次執行時，用場次編號找季軍賽（畫面寫的是「季軍賽」），又誤以為敗隊只出現在一張卡，實跑失敗後修正。
  - (2) 子代理回報說內部屬性「既有測試也用過」，審查查證後並不完全成立。
  - (3) 審查發現四個沒作用的斷言：一個常數互比永遠不會失敗；第 2 輪時間是拿 API 比 API；通知只比對標題，時間寫錯也會通過；清單為空時迴圈不執行，測試會空轉通過。改成獨立算出預期時間並比對畫面、比對通知內文並驗兩隊隊長、取用前先斷言非空，突變檢查證實通知斷言有效。
  - (4) Story tag 兩個測試共用，會讓追溯報告高估涵蓋範圍，改成各自標註。
  - 審查共 13 項：修正 8 項、駁回 3 項、延後 1 項（e2e 不在 CI）、主代理收尾 1 項。
- 成熟度：L4（子代理實作與實跑，三個審查者交叉審查，突變檢查驗證斷言有效）
- 證據：`_bmad-output/implementation-artifacts/spec-e2e-fr23-fr25.md` 的 Review Triage Log；commit：見本 PR
### 2026-11-25｜測試／使用者驗收測試（UAT）｜試用腳本與實機演練

- Story／範圍：V 模型最上層的驗收測試。給小組使用的 UAT 試用腳本，含 4 種角色、18 個任務、觀察紀錄表、SUS 問卷，並在完整系統上演練腳本中的待確認項目
- 工具：Claude Code（Opus 5.5）＋ 1 個事實查核子代理（只給成品，要它對照程式與執行中的系統自己重跑）
- 怎麼用：AI 依需求清單、示範資料與程式碼寫出腳本，列出 13 個寫作時無法確定的「待確認」。再用全新資料庫（示範資料）啟動完整 compose，實際執行腳本裡的資料庫指令、API 與 Playwright 截圖逐項確認，結果寫回腳本
- AI 產出：`_bmad-output/test-artifacts/uat-script.md`；README 測試章節補上壓力測試與 UAT 的連結
- 人做了什麼：同意「系統測試 → 補 e2e → UAT 腳本 → 驗收對照表」的計畫
- 驗證：
  - 13 項待確認中 10 項實測確認。
  - 單方棄權：worker 約 20 秒判定，`outcome=forfeit`，勝方是有報到的隊伍。
  - 申訴期到期指令回應 `UPDATE 1`，約 10 秒後場次已確認並晉級。
  - 改時間到 10 分鐘後回 409「新時間不在允許範圍內」，改到 32 分鐘後回 200。
  - Mailpit 收到兩隊 10 封「場次時間已變更」。
  - 375 px 對戰表 `scrollWidth` = 375。
  - 剩下 3 項要真人計時或由小組決定。
- 問題與修正：
  - (1) AI 原本照程式推得的棄權指令，演練時判成雙方棄權（兩隊都沒報到），和任務 C6「確認對手沒到」不符。改成先讓一隊報到再過期。
  - (2) 原本請主辦方「改到約 10 分鐘後」，實測被拒絕：最早是現在＋30 分鐘，要留完整的報到時間。任務改為「改到允許的最早時間」。
  - (3) 腳本原本寫「找不到抽籤後的順延提示畫面」；這個畫面在 #124 才加入，演練時確認存在。不過示範資料沒有順延輪次，UAT 看不到，改由端對端測試涵蓋。
  - (4) 事實查核子代理找出 10 項：
    - 場次 B 是棄權場，沒有各局比分，不能用於 V3；
    - 確認場次 B 的步驟原本排在 C6 之前，C6 會看不到申訴期，改成 C6 之後；
    - 改時間的 Email 還會寄給已指派的裁判；
    - 另有預估時間加總錯誤、引用行號偏移等。

    全部修正。
- 成熟度：L4（AI 撰寫並在實際系統演練，獨立子代理對照程式與系統重跑查核）
- 證據：`_bmad-output/test-artifacts/uat-script.md` 第 7 節彙整表；commit：見本 PR

### 2026-11-28｜測試／文件審查｜審查期末文件 E、F、G 中與 D 相關的段落（#130）

- Story／範圍：組員 A 的期末文件初稿 #130，審查其中 competition、端對端、壓力測試、UAT 的段落，以及 G 引用 D 紀錄的案例
- 工具：Claude Code（Opus 5.5）＋ 1 個審查子代理（只讀，逐項對照原始碼、測試、`scripts/load/README.md`、`uat-script.md`）
- 怎麼用：子代理列出每項發現，附原句、查證指令與輸出；AI 抽查其中 3 項（單一記分者、`page.route` 假資料、端對端步驟），確認屬實後在 #130 留下審查意見
- AI 產出：#130 的審查留言：
  - 10 處寫錯，例如「兩位裁判同時登錄」實際上一場只有一位記分者、12 個 e2e 案例用假資料卻寫成完整系統、E 的 FR 範圍錯位；
  - 2 項遺漏：F 沒有 UAT 章節（附參考文字）、壓力測試漏寫約 9 分鐘恢復；
  - #128 合併後要更新的數字與 5 項小問題。

  另外修正 UAT 腳本的 FR 涵蓋清單（漏列 FR-20，FR-5、21、28 兩邊都沒有列）
- 人做了什麼：同意照建議由 D 審 #130
- 驗證：
  - `test_score_concurrency.py:50` 寫「未指派裁判（記分者是主辦方）」；
  - `grep -c "\.route("` 在 accepted-teams、podium 各 1；
  - 壓力測試數字逐一對照 README，全部相符。
- 問題與修正：子代理把 #128 合併後的端對端案例數算成 48。AI 重算是 46 加 2 個 test 乘 2 個視窗，得 50，留言改用 50。子代理也指出 D 自己的 UAT 腳本漏列 FR-20，已在本 PR 修正
- 成熟度：L4（子代理逐項查證，主代理抽查並更正計算錯誤）
- 證據：#130 的審查留言；commit：見本 PR

### 2026-12-10｜測試／文件審查｜審查並合併期末文件 F 的 #136、#137

- Story／範圍：組員 B 的 #135（AI 使用紀錄）、#136（F〈肆〉壓力測試擴寫）、#137（F 改範本格式、新增 48 張圖，並改動 A 的排版程式 `docs/midterm/_build/`）
- 工具：Claude Code（Opus 5.5）＋ 1 個審查子代理（只讀，在 repo 外重新產生 E、G、F 並比對）
- 怎麼用：
  - #136 回覆 B 的詢問：在本機、worktree 和實驗室主機尋找 11/25 的 `scripts/load/reports/`。
  - #137：在暫時的 worktree 把 `main` 合併進分支並解衝突；對照 `scripts/load/README.md` 核對壓測圖的資料，並看測試結果截圖。
  - 子代理用 PR 版和 `main` 版的排版程式各產生一次 E、G、F，比對頁數、每頁字數、圖片數，並逐頁比對像素。
- AI 產出：
  - #136：確認原始報表已遺失（`story/load-test` 的 worktree 移除時一起刪除），建議不放 Locust 圖並註明數據來源，B 在 #137 照做。
  - #137：衝突解法（#137 已包含 #136 的全部內容，三個衝突檔保留 #137 版本），以及審查意見：
    - 壓測恢復時間序列的 8 個點，都是把 README 的分秒正確換成秒；
    - 截圖上的 851、1,278 和內文一致；
    - `build.mjs:85` 的 `overflow-wrap: anywhere` 會讓 E 表格裡的路徑在字中間斷行；
    - `build.mjs:94-96`、`docx-writer.js:152` 是對所有文件生效的規則，PR 說明寫「只新增」不完全對。
- 人做了什麼：決定交給 AI 處理並合併；同意報表找不到就算了
- 驗證：
  - 子代理比對結果：E、G 的頁數、字數、圖片數都不變（G 的每頁字數完全相同）；新程式產生的 F 和 PR 提交的一樣，71 頁、46 張圖。
  - CI 通過（#136 跑 18 分鐘，#137 跑 16 分鐘）。
- 問題與修正：
  - AI 第一次只搜了 repo 相關的資料夾，就回報「報表已經不在」；使用者說筆電上應該有，才擴大搜尋，也沒有找到。
  - 一開始核對 #136 數字的方法，是把新增段落裡的每個數字拿去全文搜尋，只能證明「有出處」，不能證明「放對位置」，回報時有寫明這個限制。
  - #137 的審查要靠子代理實際產生 E 和比對像素，才發現 B 的 AI 在 PR 說明裡寫「只新增功能」，其實有全域規則會改到 E 和期中 B、D 的分頁。這點後來由 #138 修正。
- 成熟度：L4（子代理用兩版程式各自產生文件比對，主代理核對數字並解衝突，CI 驗證）
- 證據：#136（`834ce51`）、#137（`f881682`，衝突解決 `4eae9eb`）的審查意見與留言；commit：見本 PR

### 2026-12-11｜設計／文件審查｜審查期末版 A～D 的 competition 段落（#139），以及 #140、#141

- Story／範圍：組員 B 的 #139（期中文件 A～D 更新為期末版，點名 D 審 competition）、#140（G 新增案例 15，取自 D 11/25 的紀錄）、#141（F 截圖改用固定名稱，新增 A 的 `bulk.ts` 公開函式）
- 工具：Claude Code（Opus 5.5）＋ 1 個審查子代理（只讀，逐條對照 `backend/app/modules/competition/` 的 model、service、router、worker）
- 怎麼用：
  - 子代理找出 B、C、D 裡所有講 competition 的段落，逐條比對程式。
  - 子代理驗證 PR 說明的三個總數，並查清兩個待決定點（FR-4／FR-37、FR-17）在程式裡實際怎麼做。
  - AI 抽查 3 項事實錯誤；#140 的案例 15 逐項對照 `D-黃鉅燊.md`；#141 看 `bulk.ts` 的 diff。
- AI 產出：
  - #139 的審查留言：
    - 3 處跟程式不符，例如 `submit_result()` 實際回傳 `ScoreEntryState`、`BracketBackfilled` 的發送條件寫錯；
    - 2 處漏寫，例如 D 的類別圖沒有 `disqualify()`；
    - 2 項小問題；
    - 4 個待決定事項的建議，附程式出處。
  - #140、#141 核准。#141 在本機合併 `main`，`merge=union` 保留了兩筆紀錄。
- 人做了什麼：
  - 審閱留言草稿後同意送出。
  - 決定 Demo 影片由 D 錄製。
  - 4 個待決定事項照 AI 的建議回覆：保留 FR-4／FR-37 並註明未實作；AD-10 照實寫成例外；FR-17 依程式寫並註明只適用抽籤前。
- 驗證：
  - 三個總數由子代理實際計算：資料表 `table=True` 27 個，用遷移檔數也是 27 張；路由裝飾器 95 個（含 health-check）；`worker/jobs.py` 的 `JOBS` 10 個。
  - AI 抽查 3 項事實錯誤，都對照到程式行號，屬實：`retirement.py:227`、`service.py:1795`、`retirement.py:228-236`。
  - 案例 15 的數字（1,271、851、2,189、46）和審查 13 項，都跟原紀錄一致。
- 問題與修正：
  - 子代理指出，只用 `grep __tablename__` 數資料表會得到 21，因為有 6 張表沒寫 `__tablename__`，要改數 `table=True` 才對；另外 `frontend/openapi.json` 已經過期，不能拿來數端點。
  - B 的 AI 有 2 處錯誤是期中留下來的，這次沒更新：`unassign_referee_if_member` 的呼叫者、`submit_result` 的回傳型別。
  - B 的 AI 寫 FR-17 時，只看了抽籤前的遞補；子代理查出抽籤後的遞補沒有同校優先，提醒不要把這條規則延伸到抽籤後。
  - GitHub 的「更新分支」不認 `.gitattributes` 的 `merge=union`，回報有衝突，改在本機合併。
- 成熟度：L4（子代理逐條查證程式，主代理抽查屬實，人審閱留言後才送出）
- 證據：#139 的留言 https://github.com/Team14good/esport-platform/pull/139#issuecomment-7622540407；#140（`4c26d3d`）、#141 的審查意見；commit：見本 PR

### 2026-12-14｜專案管理與流程／產品宣傳影片｜FLOW 90 秒宣傳片與 30 秒直式版

- Story／範圍：產品宣傳片（不屬於任何 Story；素材在專案外 `flow-promo/`）
- 工具：Claude Code（Opus 5.5）＋子代理、HyperFrames 0.9.2、ffmpeg、Playwright、docker compose 布景
- 怎麼用：AI 先寫逐鏡頭規格（SPEC），再用 docker 布景、凍結時間的後端和 Playwright 截取真實畫面。三幕分給不同子代理實作，音樂與音效由腳本編排。每一版都派一位只看成品的獨立審片代理，照 14 項×2 分的評分表打分，依審片意見逐輪修改。
- AI 產出：90 秒 1920×1080 主片與 30 秒 1080×1920 直式版各一支。主片共 7 個工作版、直式版共 3 個工作版；產出 3 個主片 composition、3 個直式 composition、2 支混音腳本、十多支布景／截圖腳本。
- 人做了什麼：選定故事線（從候補到冠軍＋倒數數字）、配樂（c5）和主角隊伍。看過第一版後指出「不認識產品的人前面會矇」「放大到比分改變那段怪怪的」，AI 因此改了開場前提、16 秒的品牌露出，並換成裁判登分的功能段落。
- 驗證：
  - 審片分數：主片 17→18→23→26→24→23→25（滿分 28、22 及格）；直式版 24→22→23。
  - 交付檔實測：響度 -13.9／-13.8 LUFS（目標 -14±0.5），真峰值 -2.4／-4.6 dBTP，完整解碼無錯，blackdetect／freezedetect 只抓到計畫內的區段。
- 問題與修正：
  - 審片代理抓出 AI 自己做錯的地方：
    - 示範資料外露（「示範選手」、凌晨的時間戳）。
    - 時間順序矛盾：冠軍提前揭曉、比分已確認又退回、「已上傳」早於上傳動作、拼接兩個時刻的截圖使旁邊場次狀態不一致。
    - 把頒獎台重排成卡片、通知刪則重排，被判為偽造介面。
    - 渲染器把音訊壓低 4.6 dB，響度不合格。
    - 單格閃白、黑格。
  - 修法：重新布景並重新截圖、改用整張真實截圖推近、渲染後重新混入原始音軌、推穿改成硬切。
  - 流程上也發現：每換一位評審就會挑新的細節，分數停在 23–26。最後改成請評審把問題分成「硬傷／品味」，只修硬傷，才收得了尾。
- 成熟度：L4（固定流程：規格 → 多代理實作 → 獨立審查 → ffmpeg 量測自動驗證，人只在故事線、配樂、成品觀感這些 checkpoint 決策）
- 證據：`I:/接案/orca/設計稿/flow-promo/`（SPEC.md、VERTICAL.md、film/renders/FLOW-90s.mp4、film-vertical/renders/FLOW-30s-vertical.mp4）

### 2026-12-15｜程式修改（除錯）／測試｜修正尖峰時卡死回 500，並以原版對照重測（#150）

- Story／範圍：壓力測試發現的「同時請求過多時 API 排隊 30 秒後回 500」（原列延後項目），PR #150
- 工具：Claude Code（Opus 5.5）、Locust、實驗室桌機的 Docker
- 怎麼用：使用者看完簡報後決定「這是程式缺陷，應該修好」。AI 依 11/25 的診斷修改 `core/db.py`：取得 session 前先在事件迴圈上排隊，名額等於連線池大小，等待者不占執行緒；連線池固定 15 條；排隊超過 30 秒回 503。接著在實驗室桌機用同一套腳本，比較原版、修正版，以及兩者各開 4 個行程
- AI 產出：`core/db.py`、`config.py` 兩個設定、回歸測試 `tests/core/test_db_slot.py`（3 個）、`scripts/load/compose.workers.yml`；F〈肆、五〉、壓測 README、A R8、B、C、G 案例 17 與 deferred-work 同步更新
- 人做了什麼：決定修正、不做延後處理；不另找真人做 UAT
- 驗證：
  - 回歸測試在修正版通過；把 `db.py` 換回舊版，200 個同時請求的測試卡 30 秒失敗（2 failed），503 測試也失敗。
  - CI 通過（18 分 11 秒）。
  - 重測（同一台機器）：200 隊同時報名，原版 150 筆回 500，修正版 200 筆全部成功（32 正取、168 候補），7 秒處理完。800 位觀眾，原版 76% 回 500、每秒 1.4 個請求；修正版 0 錯誤、每秒 102 個請求。backend log 的連線池逾時：原版 272 筆，修正版 0。
  - 四個條件的 `verify.py` 都沒有超收、沒有重複報到。
- 問題與修正：
  - 11/25 的對照實驗把執行緒池放大到 1,000，只能證明原因，不能直接當修正（每個請求都會多一條執行緒）。這次改成「先排隊再進執行緒」，名額由連線池大小決定。
  - 原本以為多開行程就能解決。實測原版開 4 個行程，報名仍有 32 筆回 500，所以把這組對照寫進報告。
  - 修正版的報名尖峰 p95 是 5.9 秒，仍高於 1 秒：賽事列鎖內逐筆判定是為了不超收，所以照實寫成未達標，沒有調參數讓數字好看。
  - 第一次在實驗室透過 ssh 啟動 compose 時，Docker 讀不到登入憑證；改在登入中的桌面工作階段執行。
- 成熟度：L4（AI 實作與重測，原版對照、回歸測試先在舊版重現失敗，CI 與資料庫核對驗證）
- 證據：PR #150；F〈肆、五〉；`scripts/load/README.md`〈2026-12-15 修正後重測〉
