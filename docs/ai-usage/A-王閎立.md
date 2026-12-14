# 王閎立 的 AI 使用紀錄

格式與等級定義見 [README](README.md)。只在檔尾新增，最新的在最下面。

> 以下 7 筆由黃鉅燊的 Claude Code 於 2026-10-28 依 git 歷史與 BMAD 的 `.memlog.md`、審查紀錄補登，內容都有對應的檔案可查。**請閎立確認**：實際由其他組員操作的，搬到該成員的檔案；有數字更準確的，直接修改。

### 2026-10-14｜需求／產品簡介與 PRD｜由專案背景產出產品簡介與 PRD（FR-1～38、NFR-1～9）

- Story／範圍：規劃階段
- 工具：Claude Code ＋ bmad-product-brief、bmad-prd（陪練模式）
- 怎麼用：以 `docs/project-background.md` 為輸入，用「旅程優先」逐段問答，寫出簡介與 PRD
- AI 產出：`briefs/brief-*/brief.md`、`addendum.md`，`prds/prd-*/prd.md`（FR 都有可測結果）
- 人做了什麼：選定方案 A、主要使用者與抽籤方式；決定新增「平台管理員」角色、建立賽事的欄位
- 驗證：PRD 依 `review-rubric.md` 審查，並於 2026-10-15 回寫審查結果（`review-update-2026-10-15.md`）
- 問題與修正：原本想串遊戲 API 取得比分與 KDA，AI 查證後發現 VALORANT API 需要審核通過的 production key 加玩家授權、LoL 的 dev key 每 24 小時過期，於是調整需求
- 成熟度：L3（AI 依背景資料產出、主動查證外部限制，人在每個決策點裁示）
- 證據：`_bmad-output/planning-artifacts/briefs/`、`prds/` 與其 `.memlog.md`

### 2026-10-14｜設計／架構骨幹｜架構決策 AD-1～21 與 C、D 文件打底稿

- Story／範圍：規劃階段
- 工具：Claude Code ＋ bmad-architecture
- 怎麼用：輸入 PRD 與簡介，產出架構骨幹與課程 C（軟體設計）、D（物件設計）的打底稿
- AI 產出：`ARCHITECTURE-SPINE.md`（AD-1～21、模組依賴方向、目錄結構）、`c-d-design-groundwork.md`（類別圖、循序圖）
- 人做了什麼：採用範本的技術堆疊；確認依賴方向與交易式 outbox 等決策
- 驗證：審查關卡依序跑 lint、版本查證、對抗式審查、規格完整性檢查（`reviews/review-gate-summary.md`）
- 問題與修正：對抗式審查找出 7 個「各自守規則、合起來卻不相容」的漏洞，例如申訴送出與 worker 自動確認同時發生、worker 一筆失敗就整批回滾、公開 API 外洩個資，全部回寫成 AD-5、AD-6、AD-8、AD-10、AD-17～19
- 成熟度：L4（固定流程加多視角審查，問題在實作前就被擋下）
- 證據：`_bmad-output/planning-artifacts/architecture/`

### 2026-10-14～10-23｜設計／UX 設計｜DESIGN.md、EXPERIENCE.md（S1～S38）、Logo 與 mockup

- Story／範圍：規劃階段
- 工具：Claude Code ＋ bmad-ux
- 怎麼用：輸入簡介、PRD、架構，先整理出 32 個待釐清問題，再逐一決定
- AI 產出：外觀規範 `DESIGN.md`、38 個畫面的 `EXPERIENCE.md`、FLOW Logo（SVG）、對戰樹與場次頁的 HTML mockup
- 人做了什麼：命名 FLOW、指定「科幻流動感」的品牌感覺；選定身分切換器的資訊架構、後台用側欄
- 驗證：`validation-report.md`，以及與 PRD、架構、簡介的對照紀錄（`reconcile-*.md`）
- 問題與修正：對照時找出與上游文件的落差，記在 `reconcile-*.md` 後回寫
- 成熟度：L3（AI 產出完整規格與視覺稿，人做品牌與資訊架構決策）
- 證據：`_bmad-output/planning-artifacts/ux-designs/`

### 2026-10-15｜需求／Epic 與 Story 拆解｜7 個 Epic、46 個 Story 與驗收條件，並以多代理審查

- Story／範圍：規劃階段
- 工具：Claude Code ＋ bmad-create-epics-and-stories、bmad-party-mode（5 個 AI 角色：分析師、PM、UX、架構師、工程師）
- 怎麼用：由 PRD、架構、UX 拆出 Epic 與 Story，再讓 5 個角色從各自立場審查 `epics.md`
- AI 產出：`epics.md`（Given／When／Then 驗收條件、待決事項）
- 人做了什麼：在角色之間有爭議時裁示，例如先搶期遞補規則保留但補上說明、賽後檢舉不改名次、覆蓋率目標 90%
- 驗證：多角色審查
- 問題與修正：工程師角色抓到 Story 1.5 依賴 1.6（平台管理員帳號）的順序問題；架構師指出 6 項 PRD 回寫是開工前的阻擋項，修正後才開始實作
- 成熟度：L4（多代理互相審查，人只裁示有爭議的地方）
- 證據：`_bmad-output/planning-artifacts/epics.md`、`_bmad-output/party-mode/memories/installed/.memlog.md`

### 2026-10-16～10-28｜需求、設計／期中文件 A～D｜由 BMAD 文件產生四份交付文件與 PDF、Word

- Story／範圍：期中交付
- 工具：Claude Code（自寫排版程式）
- 怎麼用：依去年範本的章節，從 BMAD 文件改寫成 A～D 四份文件；use case 圖與泳道圖用自訂的文字語法描述，由程式畫成圖
- AI 產出：四份 Markdown；`_build/build.mjs`（產生 PDF 與 Word）、`usecase.js`、`swimlane.js`；7 張 use case 圖與 2 張泳道圖
- 人做了什麼：10/19 提出審閱意見；10/28 手動修改 Word 版，再讓 AI 把修改寫回 Markdown 與 `meta.json`
- 驗證：排版程式會列出字太小的圖（縮放比例低於 0.62）與畫圖錯誤
- 問題與修正：10/19 審閱時發現多條規則沒有定義或互相矛盾（輪空與雙方棄權、棄權計時暫停、用語不一致），一併寫回 PRD、架構、Epic 與 UX，保持一致
- 成熟度：L3（AI 產出文件與工具鏈，人審閱並決定規則）
- 證據：`docs/midterm/`、`docs/midterm/README.md`〈2026-10-19 依審閱意見修訂〉

### 2026-10-23～10-28｜程式、測試／Story 1.1～1.5｜以 bmad-build 實作專案骨架、前端外框、註冊、登入、重設密碼

- Story／範圍：1.1～1.5
- 工具：Claude Code ＋ bmad-build（spec → 實作子代理 → 3 個審查者：Blind Hunter、Edge Case Hunter、Verification Gap）
- 怎麼用：每個 Story 先由 AI 寫 spec，人核准後由子代理實作並寫測試，再交給 3 個審查者
- AI 產出：後端 6 個模組的骨架與 identity 功能、前端外框與主題、3 支 Alembic 遷移；後端 166 個測試函式、前端 23 個單元測試檔
- 人做了什麼：核准 spec；在 1.4、1.5 的 spec 寫下 Decisions（例如登入 7 天有效、不做 refresh token、重設密碼後登出其他裝置）
- 驗證：後端測試覆蓋率門檻 85%（`pyproject.toml`），加上 mypy、ty、ruff、biome、tsc
- 問題與修正：審查找出的問題記在各 spec 的 Review Triage Log；1.1、1.2、1.3、1.5 各有一個「Code Review 修正」commit；延後處理的 10 項記在 `deferred-work.md`
- 成熟度：L4（固定流程、多審查者、自動測試，人在 spec checkpoint 決策）
- 證據：commit `b20d0dd`～`338742d`，`_bmad-output/implementation-artifacts/spec-1-*.md`

### 2026-10-28｜專案管理與流程／範圍調整｜期中範圍：30 個主線 Story，擱置 15 個

- Story／範圍：全專案
- 工具：Claude Code ＋ bmad-correct-course
- 怎麼用：說明時程限制，請 AI 分析擱置哪些 Story 影響最小，以及每個主線 Story 要怎麼調整
- AI 產出：`sprint-change-proposal-2026-10-28.md`；`epics.md` 的〈期中範圍〉一節與 23 個 Story 的「期中版調整」；Epic 1～7 的 context；CONTRIBUTING 第 6 節的分工、時程與交接期限
- 人做了什麼：選定 6.5 取消資格、2.2 只開放校園賽、6.4 入口、1.8 刷新方式等規則
- 驗證：成功標準是每個主線 Story 的 spec 都不要求實作擱置的功能
- 問題與修正：AI 發現擱置 4.2 後，原版 4.1 只能在報名截止前抽籤，流程會卡住，於是放寬；也發現 CONTRIBUTING 原本的 6.3 規則與架構 AD-7 不一致，已更正
- 成熟度：L4（AI 做影響分析並找出流程卡點，人做取捨）
- 證據：`_bmad-output/planning-artifacts/sprint-change-proposal-2026-10-28.md`、commit `5aa5e0e`、`50a3bdc`

### 2026-10-30｜設計、程式／程式生成｜Story 7.1 第一階段：示範資料腳本骨架與示範帳號

- Story／範圍：7.1 第一階段（分支 `story/7-1`，PR 未開）
- 工具：Claude Code（Opus 5.5）＋ bmad-build（spec → 實作子代理 → 主對話驗收）
- 怎麼用：AI 先查出上游 tournaments、registration、competition 的 service 在 main 上還是空的，建議只做第一階段（共用種子腳本骨架＋示範帳號），寫 spec 後由子代理依 spec 實作
- AI 產出：`backend/app/demo_data/` 套件（3 個檔案，含各模組新增步驟的擴充說明）、identity 新增 `ensure_demo_account`、`find_account_id_by_email`；設定 `DEMO_PASSWORD`、`DEMO_EMAIL_DOMAIN` 與 README 示範帳號表；6 個測試（涵蓋 spec I/O 表四種情境）
- 人做了什麼：決定先做第一階段、從 `origin/main` 開分支；決定 Email 用單一網域變數、示範帳號屬「國立中央大學」、保留超過 1,600 tokens 的 spec；依個人設定跳過 Story 內的多代理審查，最後統一 code review
- 驗證：在全新 volume 的另一個 compose 專案驗證：主辦方帳號登入成功、`/accounts/me` 的 `email_verified`、`is_organizer` 為 true；帶密碼重啟後 `account` 表維持 5 筆並記錄略過；不帶 `DEMO_PASSWORD` 重啟時只略過示範資料。`scripts/test.sh` 259 passed、總覆蓋率 95%，`scripts/lint.sh` 全數通過
- 問題與修正：(1) 子代理新增了 spec 沒列的公開函式 `find_account_id_by_email`，主對話讀 diff 時發現；因帳號已存在時仍要把 id 交給後續步驟，保留並記在 spec 的 Implementation Notes。(2) 子代理改了測試檔格式後沒有重跑測試，主對話重跑才確認通過。(3) 主對話第一次驗證直接啟動使用者本機的 compose，因為本機資料庫已套用 main 上沒有的 1.7 遷移（`c7e2a4d9b8f1`），backend 起不來，還和驗證專案搶連接埠；改為停掉使用者的 compose，用獨立的 compose 專案驗證，沒有動到使用者的資料庫
- 成熟度：L3（AI 依 spec 產出並自行驗證，人在 checkpoint 決策；這次沒跑多代理審查）
- 證據：`_bmad-output/implementation-artifacts/spec-7-1-demo-seed-data.md`；commit 未建立
### 2026-10-30｜需求、設計／spec｜Story 5.2 第一階段：逾時判棄權規則的 spec

- Story／範圍：5.2（第一階段）
- 工具：Claude Code（Opus 5.5）＋ bmad-build
- 怎麼用：輸入「/bmad-build 5.2 不要讓我選 全部選你推薦的」。AI 讀了 epic 5 context、competition 介面約定，以及 D 在 `story/5-1`、`5-3`、`5-5` 的規則檔，寫出 spec，並自己選定所有推薦選項
- AI 產出：`spec-5-2-forfeit-rules.md`，內容包括 14 列 I/O 矩陣、3 條驗收條件，以及 4 項 Decisions。Decisions 寫明只做第一階段、申訴期從判定時間起算、哪些情況算呼叫端錯誤、不做 code review
- 人做了什麼：事先授權 AI 選推薦選項，沒有在 checkpoint 停下來，也沒有逐項確認
- 驗證：spec 依 READY FOR DEVELOPMENT 標準自我檢查；介面名稱（`list_forfeit_due`、`lock_match`、`transition_match`）與 `contracts/competition.md` 一致
- 問題與修正：AI 起初考慮讓申訴期從棄權期限起算，這樣判定結果不受 worker 執行時間影響。後來查到 PRD FR-30 寫「判棄權時起算」，改成從判定時間起算，worker 延遲時兩隊仍有完整的申訴期
- 成熟度：L3（AI 依既有規格與組員的寫法產出 spec，人只事先授權採用推薦選項）
- 證據：`_bmad-output/implementation-artifacts/spec-5-2-forfeit-rules.md`

### 2026-10-30｜程式、測試／程式生成｜Story 5.2 第一階段：判棄權純函式與測試

- Story／範圍：5.2（第一階段）
- 工具：Claude Code（Opus 5.5）＋ bmad-build（實作子代理）
- 怎麼用：子代理只讀 spec 實作。主對話讀 diff，逐項確認每列 I/O 矩陣都有對應的測試，重建 backend image 後重跑全部檢查
- AI 產出：
  - `competition/forfeit.py`：`ForfeitVerdict`、`judge_forfeit`、`appeal_deadline`，共 101 行
  - `tests/competition/test_forfeit.py`：38 個測試，包含 5000 組固定種子的隨機輸入，以及 import 與「不讀時鐘」的 AST 檢查
  - `deferred-work.md`：新增第二階段的範圍
- 人做了什麼：依先前的決定，略過 code review
- 驗證：後端 291 passed，其中新增 38 個；`forfeit.py` 分支覆蓋率 100%（42 行、24 個分支）；lint（mypy、ty、ruff）通過；新檔都是 LF
- 問題與修正：
  - 子代理的隨機測試最初在迴圈裡用閉包，被 ruff B023 擋下，改成 kwargs dict
  - 子代理為了測試而重建 backend 時，發現開發資料庫已被 `story/1-7` 的遷移 `c7e2a4d9b8f1` 升級過，在 `story/5-2` 分支上 backend 起不來。測試用的是獨立的 `_test` 資料庫，所以不受影響；這個問題記在 spec 的 Implementation Notes
- 成熟度：L3（AI 依 spec 產出並自動驗證，但這次沒有多審查者）
- 證據：`backend/app/modules/competition/forfeit.py`、`backend/tests/competition/test_forfeit.py`；尚未 commit

### 2026-10-30｜程式、測試／程式生成｜Story 5.2 第二階段：判棄權 worker 工作（依約定介面、以假 service 測試）

- Story／範圍：5.2（第二階段）
- 工具：Claude Code（Opus 5.5）＋ bmad-build（實作子代理）
- 怎麼用：
  - 上游的 D、B 函式還沒合併。AI 提出兩種做法：等合併，或是依 `contracts/competition.md` 的約定介面先寫完。人選了後者。
  - AI 寫 spec：用 `ForfeitPorts` 注入 D、B 的函式，人在 checkpoint 核准。
  - 子代理照 spec 實作，主對話讀程式碼驗收。
- AI 產出：
  - `competition/forfeit_job.py`：`MatchForfeited` 事件、`ForfeitPorts` 介面、`forfeit_next_due`、`make_forfeit_job`。處理流程是先鎖賽事、再鎖場次，重新判定後寫入結果，轉為申訴期，寫操作紀錄（system），最後發事件。
  - `tests/competition/test_forfeit_job.py`：13 個測試，用假的 ports 搭配真的 session，涵蓋 `run_once` 的一輪與失敗回滾。
  - `deferred-work.md` 新增一項：合併後要寫的轉接層與註冊方式。
- 人做了什麼：選擇用假 service 先寫完；核准 spec；選擇 S4 申訴期先只顯示截止時間，倒數的位置留給之後放倒數元件。略過了 code review。
- 驗證：後端 304 passed，其中新增 13 個；`forfeit_job.py` 分支覆蓋率 100%；lint 通過。
- 問題與修正：
  - 子代理照 spec 寫，但留下一個風險：只要有一場資料不合法、判定時拋出 `ValueError`，那一場每輪都會排在最前面，後面所有到期的場次都判不到。子代理在報告裡自己指出了這一點。主對話驗收時判斷這屬於 bug，改成記錄日誌後略過那一場，並補了測試。
  - 子代理讓模組 import 了 `app.worker`，模組和 worker 之間的依賴方向反了。主對話改成在檔案裡自己定義型別。
- 成熟度：L3（AI 依規格產出並自動驗證，人做範圍取捨；這次沒有多審查者）
- 證據：`_bmad-output/implementation-artifacts/spec-5-2-forfeit-job.md`、`backend/app/modules/competition/forfeit_job.py`；尚未 commit
### 2026-10-29｜程式、測試／Story 1.7｜以 bmad-build 實作「申請成為主辦方」（S15、Status badge）

- Story／範圍：1.7
- 工具：Claude Code（Opus 5.5）＋ bmad-build（spec → 實作子代理；step-04 審查依使用者決定略過）
- 怎麼用：輸入「/bmad-build 1.7 有問題直接選最推薦那個」，由 AI 依 epic-1 context 寫 spec、自行選定推薦方案並記進 Decisions，再交給實作子代理
- AI 產出：spec 一份（Decisions 9 項）；後端 `OrganizerApplication` 資料表、遷移 `c7e2a4d9b8f1`（部分唯一索引限制每個帳號只有一筆待審核）、2 支 API；前端 S15 頁面、全站共用的 `StatusBadge`、`formatDateTime`、身分切換器入口；commit 共 23 個檔案、新增 1971 行。測試：後端 `test_organizer_application.py` 18 個測試函式（參數化後 24 個），前端新增 `status-badge` 3 個、`organizer-apply` 12 個，並在 `identity-switcher` 增補
- 人做了什麼：授權 AI 直接採用推薦方案；決定不再每個 Story 各自跑 code review，改在最後統一審查（寫進 spec 的 Decisions）
- 驗證：合併最新 `main` 後重跑全部檢查：後端 278 個測試通過、覆蓋率 95%；mypy、ty、ruff 通過；前端 21 個檔案 190 個測試通過，biome、tsc 通過；Alembic 只有一個 head；另以瀏覽器手動走過 S15
- 問題與修正：單元測試全部通過，S15 在實際瀏覽器卻崩潰。原因是產生的 client 會把後端的 `null` 回應換成 `{}`，AI 寫的程式與測試都假設會收到 `null`，所以測試測不到。手動檢查時才發現，改成以有沒有 `id` 判斷，測試也照實改用 `{}` 模擬，並寫進 spec 的 Implementation Notes 提醒後續 Story。另外子代理自己列出兩個沒處理的風險：遷移一致性測試可能不比對部分索引的 WHERE 條件；`school_id` 整個缺少時的 422 訊息是 pydantic 的英文預設訊息
- 成熟度：L3（AI 依 spec 產出並自動驗證，但這次略過多審查者，`null` 問題是靠人手動檢查才發現）
- 證據：commit `d3b77d4b956da8f563f174647a95db6cb7296f86`、`_bmad-output/implementation-artifacts/spec-1-7-apply-to-be-organizer.md`

### 2026-10-29｜需求、設計／Story 1.8 spec｜由 epic context 與程式調查寫出審核主辦方申請的 spec

- Story／範圍：1.8
- 工具：Claude Code（Opus 5.5）＋ bmad-build（調查子代理 → spec → checkpoint）
- 怎麼用：輸入「/bmad-build 1.8」，AI 讀 epic-1 context 與 1.7 spec，派子代理調查 identity 模組、前端元件與 UX 文件，再寫 spec 並列出待決問題
- AI 產出：`spec-1-8-review-organizer-applications.md`（I/O 矩陣 8 列、Decisions 6 項、Tasks 14 項）；訂下全專案第一個分頁 API 格式 `{items,total,page,page_size}`
- 人做了什麼：回答 2 個待決問題：核准後的「主辦方後台」身分與 S25 佔位頁在 1.8 做（選 A）、保留完整 spec 不拆分；核准 spec
- 驗證：AI 依 Ready for Development 標準自查；調查時比對 B 的 2.1 分支，沿用 `/admin/` 路徑前綴，並避開 B 也會新增的 `backend/tests/helpers.py`
- 問題與修正：AI 發現 UX 要求核准後連到 S25，但 epics 把 S25 外框排在 B 的 2.2，兩份文件的分工有落差，沒有自己假設，列成待決問題交給人決定；spec 粗估約 4,300 tokens，超過建議的 1,600，也交給人決定
- 成熟度：L3（AI 依既有規格與程式產出 spec，跨人分工的取捨由人決定）
- 證據：`_bmad-output/implementation-artifacts/spec-1-8-review-organizer-applications.md`

### 2026-10-29｜程式、測試／Story 1.8｜以 bmad-build 實作 S35 審核頁、後台版面、Data table 與確認對話框

- Story／範圍：1.8（分支 `story/1-8`）
- 工具：Claude Code（Opus 5.5）＋ bmad-build（實作子代理；step-04 審查依使用者決定略過）
- 怎麼用：spec 核准後交給沒有對話脈絡的實作子代理，只給 spec；主對話再讀 diff 逐項核對任務、I/O 矩陣與驗收條件，並重跑全部檢查
- AI 產出：33 個檔案、新增 3748 行。後端 3 支平台管理 API、唯一的狀態轉換函式、主辦方身分；前端 `ConfirmDialog`、`DataTable`、`BackofficeLayout`、`EmptyState`、`AccountGate`、S35、S15 的核准與退回重送、S25 佔位頁。測試：後端新檔 21 個測試函式（含兩條真實連線的併發測試）；前端新增 4 個測試檔，並補 `organizer-apply` 的情境
- 人做了什麼：核准 spec；決定不跑逐 Story 的 code review
- 驗證：主對話重建容器後重跑：後端 310 個測試通過（1.7 時 278）、覆蓋率 95%；mypy、ty、ruff 通過；前端 25 個檔案 228 個測試通過（1.7 時 190），build、typecheck、biome 通過；Alembic 單一 head；I/O 矩陣 8 列都有通過的測試；子代理另以瀏覽器在 375 px 檢查沒有橫向捲軸
- 問題與修正：子代理發現 shadcn `Sidebar` 的手機斷點寫死 768 px、又是 fixed 定位會蓋住頂欄，改成自己排版；但也因此把手機版開側欄的按鈕放在內容區，與 spec「從頂欄開啟」不同，子代理自己寫進 Implementation Notes，主對話讀 diff 時確認並交給人決定。另外 1.7 的身分切換器測試原本預期 `/admin/applications` 是 404，實作後失效，已改成以平台管理員進入 S35
- 成熟度：L3（AI 依 spec 實作並自動驗證；這次略過多審查者，偏離 spec 的地方靠讀 diff 找出）
- 證據：spec 同上；尚未 commit

### 2026-10-29｜需求、設計／Story 4.6 spec｜在上游 API 未完成時，把對戰樹拆成可先做的第一階段

- Story／範圍：4.6（分支 `story/4-6`）
- 工具：Claude Code（Opus 5.5）＋ bmad-build（調查子代理 → spec → checkpoint）
- 怎麼用：輸入「/bmad-build STORY4.6 且不要做 BMAD-CODEREVIEW」，AI 讀 epic-4 context、D 已合併的 competition 介面約定（PR #3）與 D 各分支的做法，派子代理整理 DESIGN.md、EXPERIENCE.md 與對戰樹示意圖的規格
- AI 產出：`spec-4-6-bracket-tree-view.md`（I/O 矩陣 12 列、Decisions 8 項）；指出 4.6 依賴的公開 API（D 的 4.1）與 S2（B 的 2.4）都還沒做，提議照 D 的 5.1、5.3 分兩階段
- 人做了什麼：回答 3 個待決問題（只做第一階段、加開發模式預覽頁、保留完整 spec）並核准 spec；決定不跑 code review
- 驗證：AI 依 Ready for Development 標準自查；比對 D 的分支，讓日期格式檔 `match-time.ts` 與 D 的版本完全相同以免合併衝突
- 問題與修正：調查時發現 1.8 與 D 的 5.3 都新增了 `alert-dialog.tsx` 與同一個套件，合併時會衝突，提醒使用者先和 D 協調；AI 沒有自行假設上游 API 的完成時間，而是把「等或先做」列成待決問題
- 成熟度：L3（AI 依介面約定與既有做法規劃，跨人依賴的取捨由人決定）
- 證據：`_bmad-output/implementation-artifacts/spec-4-6-bracket-tree-view.md`、`_bmad-output/implementation-artifacts/contracts/competition.md`

### 2026-10-29｜程式、測試／Story 4.6 第一階段｜以 bmad-build 實作對戰樹元件、版面計算與輪詢

- Story／範圍：4.6 第一階段（分支 `story/4-6`）
- 工具：Claude Code（Opus 5.5）＋ bmad-build（實作子代理；依使用者決定不做 code review）
- 怎麼用：spec 核准後交給沒有對話脈絡的實作子代理；主對話讀 diff、確認 `match-time.ts` 與 D 的檔案 blob 相同、逐列對照 I/O 矩陣，並重建容器重跑全部檢查
- AI 產出：19 個檔案、新增 2346 行。版面計算純函式、場次卡與標記、對戰樹（SVG 連接線）、輪詢 hook（5 秒、背景暫停、連續 3 次失敗）、連線中斷 banner、尚未抽籤畫面、`update-flash` 動畫、假資料產生器、開發模式預覽頁 `/dev/bracket`；4 個測試檔、50 個測試（含參數化）
- 人做了什麼：核准 spec 與範圍
- 驗證：前端 29 個檔案 278 個測試通過（4.6 前 228），build、typecheck、biome 通過；後端 310 個測試通過；I/O 矩陣 12 列都有通過的測試；子代理在預覽頁實測 1280px 32 隊沒有橫向捲軸、375px 只有對戰樹容器可捲動，正式 build 的預覽頁只剩 404 元件
- 問題與修正：子代理發現同一張卡連續兩次變動時 class 不變、動畫不會重播，改用重新掛載並加測試；也發現 TanStack Query 在假時鐘下通知會晚一輪，測試期間改用 `queueMicrotask`。另有三個版面常數（卡高 67、首卡上方 19、季軍賽距決賽 83）與 walkover 不顯示比分是 AI 依示意圖與 UX 文件自行判斷，記在 Implementation Notes 交給人確認
- 成熟度：L3（AI 依 spec 實作並自動驗證，未經多審查者）
- 證據：spec 同上；尚未 commit

### 2026-10-30｜需求、設計／spec｜Story 5.8：場次頁觀眾檢視的 spec

- Story／範圍：5.8
- 工具：Claude Code（Opus 5.5）＋ bmad-build（Explore 子代理整理 UX）
- 怎麼用：`/bmad-build 5.8`。子代理先整理 S4 的 UX 規定，涵蓋 EXPERIENCE、DESIGN、mockup 與 contract；AI 依此寫 spec，再把文件沒定義的地方列成問題讓人選
- AI 產出：`spec-5-8-match-page-results.md`，包含 16 列 I/O 矩陣、7 項 Decisions、12 個工作項目。這份 spec 也提議了公開單場 API 的形狀 `PublicMatchDetail`，要請 D 補進 contract
- 人做了什麼：回答 4 個問題：
  - 範圍：相依的 Story 還沒做的部分先用假資料，把 5.8 完整做出來
  - 申訴期只在已確認後才套用勝敗樣式
  - 沒有比分時顯示隊名＋「—」＋標記
  - `win_loss` 型態寫「勝／負」
- 驗證：子代理確認 contract 沒有定義公開的單場 API，也沒有各局的形狀，列為第二階段要補的項目
- 問題與修正：AI 原本規劃只做元件，S4 路由留到之後。使用者要求用假資料把 5.8 做完整，於是改成建立正式的 S4 路由與「場次卡點了進入 S4」，資料改由同一個資料來源函式取得，正式 build 時顯示 404
- 成熟度：L3（AI 依 UX 文件產出 spec，並找出文件沒有定義的地方交給人決定）
- 證據：`_bmad-output/implementation-artifacts/spec-5-8-match-page-results.md`

### 2026-10-30｜程式、測試／程式生成｜Story 5.8：S4 路由、觀眾檢視元件與單場輪詢

- Story／範圍：5.8
- 工具：Claude Code（Opus 5.5）＋ bmad-build（實作子代理）
- 怎麼用：子代理只讀 spec 實作；主對話讀 diff，逐列檢查 I/O 矩陣，重建 frontend 後重跑全部檢查
- AI 產出：
  - 新增 11 個原始檔：S4 路由、4 個區塊元件與組合元件、`match-status`、`match-source`、`use-match-polling` 等
  - 修改 4 個檔案：場次卡可點、抽出共用的狀態對照與失敗計數
  - `/dev/match` 預覽頁
  - 新增 8 個測試檔，`bracket-match-card` 測試補上連結的案例
- 人做了什麼：在 checkpoint 核准 spec；略過 code review
- 驗證：
  - 前端單元測試 37 個檔案、354 個通過，新增 76 個
  - build、typecheck、biome 都通過
  - 正式 build 的 `dist/assets` 不含假資料
  - 後端 310 passed
  - 子代理用瀏覽器量過：1280px 兩欄，375px 單欄、沒有橫向捲軸
- 問題與修正：
  - S3 路由還不存在，TanStack `Link` 過不了型別檢查，返回連結先改成一般的 `<a>`，記在 `deferred-work.md`
  - 子代理把「申訴期不套勝敗樣式」解讀成只限系列比分，各局列表照樣套用勝敗樣式，這點寫在 Implementation Notes 給人確認
  - 實作途中 Docker Desktop 停止，人提出後由 AI 重新啟動並重建容器
- 成熟度：L3（AI 依 spec 產出並自動驗證，這次沒有多審查者）
- 證據：`frontend/src/features/competition/`、`frontend/src/routes/tournaments/$tournamentId/matches/$matchId.tsx`；尚未 commit

### 2026-10-30｜程式、測試／程式生成｜Story 5.2：S4 申訴期區塊（截止時間＋倒數插槽）

- Story／範圍：5.2（S4 部分，在 `story/5-8` 實作）
- 工具：Claude Code（Opus 5.5）＋ bmad-build（實作子代理）
- 怎麼用：Countdown 元件是 B 的 2.4，還沒做。AI 提出三個選項，人選了「先顯示截止時間，再留一個倒數插槽」。AI 依 EXPERIENCE.md〈場次頁（S4）〉寫 spec，交給子代理實作，主對話讀 diff 驗收
- AI 產出：
  - 新增 `MatchAppealWindow.tsx`
  - `PublicMatchDetail` 加上 `appeal_deadline`，假資料一併補上
  - `MatchSpectatorView` 重排：`< lg` 用 `display: contents` 加 `order`，把申訴期排在比分與各局之間；`≥ lg` 放在右欄最上方。每個區塊只渲染一次
  - 13 個測試
  - `deferred-work.md` 新增一項
- 人做了什麼：選擇插槽做法，不重做 B 的元件
- 驗證：前端 38 個測試檔、367 個測試通過，新增 13 個；build、typecheck、biome 都通過；子代理在瀏覽器量過 1280px 與 375px 的位置，沒有橫向捲軸
- 問題與修正：子代理沒有用 grid area，因為兩欄會共用列高，左欄會撐出空白，改用 `display: contents`。它也指出手機寬度時 DOM 順序和畫面順序不一致，Epic 6 加「提出申訴」按鈕時要再確認焦點順序，已寫進 Implementation Notes
- 成熟度：L3（AI 依 UX 文件產出並自動驗證，人做範圍取捨；這次沒有多審查者）
- 證據：`_bmad-output/implementation-artifacts/spec-5-2-appeal-window-display.md`、`frontend/src/features/competition/MatchAppealWindow.tsx`；尚未 commit

### 2026-10-31｜測試／測試個案產生｜Story 7.2 第一階段：端對端演練框架、身分流程與觀眾檢視

- Story／範圍：7.2 第一階段（分支 `story/7-2`，以 `story/5-8` 為基礎，PR 未開）
- 工具：Claude Code（Opus 5.5）＋ bmad-build（調查子代理 → spec → 實作子代理 → 主對話複驗）
- 怎麼用：使用者授權「等其他人的部分直接接假資料、有問題直接選 AI 最推薦的」；AI 自行決定分支基礎、執行方式與待辦步驟的寫法並記在 spec 的 Decisions
- AI 產出：compose 的 `e2e` 服務與 `frontend/Dockerfile.e2e`（Playwright＋Bun，容器內 TCP 轉發）；`frontend/tests/e2e/` 共 10 個檔案：2 個可執行的情境（註冊→Mailpit 驗證→申請主辦方→管理員核准；觀眾瀏覽對戰樹假資料與場次頁），桌機與 375 px 各跑一次，自動記錄 API 回應時間並判定 1 秒；完整賽事流程依三款遊戲設定假資料產生 38 個 `test.fixme`，以 tag 標註 Story 與 FR
- 人做了什麼：只給授權與範圍原則；分支、執行方式、假資料內容等決定由 AI 依建議選項做出
- 驗證：主對話在全新資料庫的 compose 專案連跑 2 次，都是 4 passed、76 skipped；API 最慢約 175 ms（子代理從報告取得）；typecheck、biome、前端單元測試 367 個、build 皆通過
- 問題與修正：(1) 子代理第一次執行時，橫向捲軸檢查把開發模式的 TanStack Router Devtools 面板誤判成捲動區，改為略過開發工具元素。(2) 報告目錄是主機掛載點，Playwright 刪不掉，舊截圖持續累積，改在容器進入點先清空。(3) 子代理在使用者本機的 compose 上執行 e2e，讓開發資料庫多了 `e2e-` 開頭的測試帳號；主對話檢查容器狀態時發現，改用獨立的 compose 專案複驗並告知使用者。(4) 這次沒跑多代理審查（依使用者設定最後統一 code review）
- 成熟度：L3（AI 依 spec 產出並自動驗證；人只給授權原則，決策由 AI 依建議選項做出）
- 證據：`_bmad-output/implementation-artifacts/spec-7-2-e2e-tournament-drill.md`；commit 未建立
### 2026-10-31｜程式、測試／依審查修正｜Story 5.8：依 D 的審查修正場次卡可及名稱、首次載入失敗與 flash 判斷

- Story／範圍：5.8（`story/5-8`）
- 工具：Claude Code（Opus 5.5）
- 怎麼用：把 D 的審查意見貼給 AI。AI 先讀被指出的程式與測試，確認問題成立，再修正、補測試，最後重建容器跑全部檢查
- AI 產出：
  - `BracketMatchCard.tsx`：新增 `matchCardAccessibleName()`，連結帶完整名稱，article 包成連結時不帶 `aria-label`
  - S4 路由：第一次載入就失敗時直接顯示連線中斷橫幅
  - `isMatchScoreChanged` 加比結果、勝隊與各局
  - 測試：`bracket-match-card` 改用 `toHaveAccessibleName` 並補 2 個案例，`use-match-polling` 補 2 個，新增 `match-route-error.test.tsx`
  - spec 的 Review Triage Log、`deferred-work.md` 一項（walkover 空缺方，等 PR #13 的約定）
- 人做了什麼：D 審查並找出問題；使用者決定把審查意見交給 AI 修
- 驗證：前端單元測試 39 個檔案、371 個通過（新增 4 個）；typecheck、biome（157 個檔案）通過；改動的檔案都是 LF
- 問題與修正：
  - 10/30 實作時 AI 在 Implementation Notes 寫「article 的 `aria-label` 不變，所以連結的可及名稱包含標頭與隊名」，這是錯的：依 accname 規則，article 的 `aria-label` 會取代內容，連結名稱只剩「M3」
  - 當時的測試用 `toHaveTextContent` 檢查文字，不是檢查可及名稱，所以沒抓到；當時也略過 code review。這次由 D 人工審查發現
  - 修正後改用 `toHaveAccessibleName`，直接驗證讀螢幕軟體聽到的整句
- 成熟度：L3（人審查找出問題，AI 修正並自動驗證）
- 證據：`_bmad-output/implementation-artifacts/spec-5-8-match-page-results.md` 的 Review Triage Log；尚未 commit
### 2026-10-31｜程式、測試／依審查修正｜Story 4.6：依 D 的審查改成 bye_a／bye_b、walkover 空缺方與 404 輪詢

- Story／範圍：4.6（`story/4-6`）
- 工具：Claude Code（Opus 5.5）
- 怎麼用：把 D 的審查意見貼給 AI，AI 先讀被指出的型別、假資料、場次卡與輪詢 hook 確認問題，再修正並補測試，重建 frontend 後跑全部檢查
- AI 產出：
  - `bracket-types.ts` 的 `bye_side` 改成 `bye_a`、`bye_b`，假資料、場次卡、逐場比較跟著改
  - 場次卡：已確認的 walkover 空缺方即使還帶著來源也顯示「—」＋「輪空」
  - `useBracketPolling`：新增 `BracketNotFoundError`，404 不計入連續失敗、照常輪詢，回傳 `notFound`
  - 測試：5、9 隊版面各 1 個、場次卡 3 個、輪詢 2 個
  - spec 的 Review Triage Log 與 Design Notes
- 人做了什麼：D 審查並找出兩方輪空與 walkover 空缺方的問題、決定改約定；使用者決定交給 AI 修
- 驗證：前端單元測試 29 個檔案、285 個通過（新增 7 個）；typecheck、biome、build 通過；改動的檔案都是 LF
- 問題與修正：
  - 10/29 實作時 AI 照當時的約定用 `bye_side`，假資料產生器其實已經算出兩方都輪空（`byeA`、`byeB`），卻用 `byeA ? "a" : byeB ? "b" : null` 丟掉 b 方；測試用的隊數（2、3、4、8、13、16、32）都不會出現兩方輪空，所以沒抓到。D 用 9 隊推算第二輪才發現
  - 假資料在 walkover 後把下一場的 source 清成 null，剛好讓「確定沒有隊伍」的畫面正確，遮住了 API 若保留 source 時會顯示成待定的問題
  - 這次的修正改了 4.6 的檔案，但 `story/5-8` 已經把同一段邏輯搬到 `match-status.ts`，合併 `story/4-6` 進 `story/5-8` 時要手動解衝突
- 成熟度：L3（人審查找出問題，AI 修正並自動驗證）
- 證據：`_bmad-output/implementation-artifacts/spec-4-6-bracket-tree-view.md` 的 Review Triage Log；尚未 commit

### 2026-11-03｜需求、設計／spec 撰寫｜Story 4.6 第二階段：S3 對戰表頁接上真資料

- Story／範圍：4.6 第二階段（`story/4-6-bracket-page`）
- 工具：Claude Code（Opus 5.5）＋ bmad-build
- 怎麼用：先請 AI 盤點「主線、自己負責、因別人合併而能開始」的 Story，選定 4.6 第二階段；bmad-build 讀 epic-4 context 與第一階段 spec、調查 client、S2 分頁列、Countdown 後寫 spec
- AI 產出：`spec-4-6-bracket-page.md`（I/O 矩陣 6 列、11 項任務），列出 3 個待決問題：預設分頁、場次卡是否先連到 S4、分支
- 人做了什麼：決定預設分頁不做、交給 B（1A），場次卡現在就連（2A），改用 `story/4-6-bracket-page` 分支（3A），保留完整 spec
- 驗證：spec 經 checkpoint 核准後才實作
- 問題與修正：AI 發現「賽程已公布時預設對戰表分頁」與「總覽分頁連到同一網址」衝突，直接導向會讓總覽點不回去，沒有自行假設，列為待決問題；已寫進 `deferred-work.md`
- 成熟度：L4（固定流程規劃，人只在 checkpoint 決策）
- 證據：`_bmad-output/implementation-artifacts/spec-4-6-bracket-page.md` 的 Decisions；尚未 commit

### 2026-11-03｜程式／程式生成｜Story 4.6 第二階段：S3 路由、client 輪詢與型別整理

- Story／範圍：4.6 第二階段（`story/4-6-bracket-page`）
- 工具：Claude Code（Opus 5.5）＋ bmad-build
- 怎麼用：AI 依 spec 實作，不改 B 的 `TournamentPage`，只在 `TournamentTabs` 加一個分頁
- AI 產出：
  - 新增 `bracket-queries.ts`、`TournamentBracketPage.tsx`、S3 路由 `bracket.tsx`
  - 13 個檔案的型別改從 `@/client` 匯入，刪除 `bracket-types.ts` 與 `/dev/bracket`
  - S4 返回連結改用 TanStack `Link`；sprint-status 的 1.7、1.8 改 `done`，4.6 改 `review`
  - 對 baseline 共 29 個檔案改動（不含新檔：+122／−330 行），新增 5 個檔案
- 人做了什麼：checkpoint 核准 spec；審查後決定已取消賽事的空狀態文案
- 驗證：本機 Bun：typecheck、biome（191 個檔案）、build 通過；單元測試 48 個檔案、560 個通過。容器內驗證沒跑成：Docker Hub 回 429、backend 要從 `pkg-containers.githubusercontent.com` 下載 uv 被網路政策擋、frontend 容器內 `bun install` 出現 `SELF_SIGNED_CERT_IN_CHAIN`
- 問題與修正：
  - AI 第一版的頁面元件寫了不存在的 `useBracketPolling.lastError`，在執行前自己發現並重寫
  - `MatchHeader` 改成 `Link` 後，2 個測試檔（9 個測試）因為沒有 router 而失敗；新增 `renderWithRouterContext()` 修正
- 成熟度：L4（依 spec 產出，自動驗證）
- 證據：同上 spec 的 Tasks、Implementation Notes；尚未 commit

### 2026-11-03｜測試／多代理審查與修正｜Story 4.6 第二階段：三個審查員找出的問題

- Story／範圍：4.6 第二階段（`story/4-6-bracket-page`）
- 工具：Claude Code（Opus 5.5）＋ bmad-build（Blind Hunter、Edge Case Hunter、Verification Gap 三個子代理）
- 怎麼用：使用者選擇跑三個審查子代理；AI 逐條驗證、分類後修正並補測試
- AI 產出：Review Triage Log 13 列：修正 7 項、1 項由使用者決定後修正、駁回 2 項、判定不成立 3 項；S3 頁面測試從 9 個增加到 18 個
- 人做了什麼：決定要跑審查；決定已取消賽事沒有對戰表時寫「這場賽事沒有對戰表。」
- 驗證：修正後單元測試 48 個檔案、560 個通過；typecheck、biome、build 通過。反向驗證：拿掉 `connectionLost ||`、拿掉對戰表變動時重抓賽事、拿掉標題檢查，各有測試失敗
- 問題與修正：
  - AI 的實作在「尚未抽籤後一次暫時失敗」時立刻顯示連線中斷並把空狀態換成骨架。這是第一階段 hook 的語意，AI 沒有發現它跟 S3 衝突；Edge Case Hunter 與 Verification Gap 都指出。修正 hook，並改掉第一階段測試的錯誤預期
  - 從 S3 點進 S4 時，S3 還原標題會蓋掉 S4 的標題。Edge Case Hunter 指出，AI 寫暫時測試重現（S4 標題變成「對戰表 · FLOW」）後修正
  - 換賽事時 `keepPreviousData` 會把上一場的對戰樹顯示在新賽事底下，改成以賽事 id 當 key
  - 所有 404 都被當成「尚未抽籤」，改成只認 `BRACKET_NOT_FOUND`
  - AI 的測試只走「第一次載入就失敗」的路徑，「已取消又連線失敗」的測試可能沒驗到東西；補上 9 個測試
  - 已取消的賽事仍寫「報名截止後抽籤…」，這是 spec 的文案問題，交由使用者決定
- 成熟度：L4（多個審查者＋自動驗證，人只在 checkpoint 決策）
- 證據：同上 spec 的 Review Triage Log；尚未 commit

### 2026-11-03｜程式、測試／依審查修正｜Story 4.6 第二階段：依 D 的 PR 審查修正 404 計數並補狀態測試

- Story／範圍：4.6 第二階段（`story/4-6-bracket-page`）
- 怎麼用：先用 bmad-code-review 的四個審查員（Blind Hunter、Edge Case Hunter、Verification Gap、Acceptance Auditor）審 a44e53e，確認可以開 PR；D 核准後提出兩點不擋合併的建議，AI 照建議修改並在本機 Docker 的前端容器跑檢查
- AI 產出：`use-bracket-polling.ts` 只在還沒有資料時把 404 當成不算失敗；hook 測試 1 個、S3 頁面狀態表 2 列；spec 的 Review Triage Log 新增 2 列
- 人做了什麼：決定審查只要確認能不能開 PR、不要花太多 token；中途拒絕在 worktree 啟動整套 compose；D 審查 PR 並提出修正建議
- 驗證：前端容器內 typecheck、biome（176 個檔案）、build 通過；單元測試 48 個檔案、563 個通過（原本 560＋新增 3）。反向驗證：還原 hook 的修改，新的 hook 測試失敗
- 問題與修正：
  - 四個審查員中，Edge Case Hunter 與 Blind Hunter 都指出「已有對戰樹後收到 404 會停在舊畫面」，但 AI 整理時判斷為不擋 PR，D 的審查也得到同樣結論並給了具體改法
  - 容器內第一次跑單元測試時 22 個失敗，都是跟這次修改無關的測試在約 1 秒時逾時；改用 `--maxWorkers=4` 重跑全部通過，判斷是 48 個 worker 同時跑造成的，不是程式問題
- 成熟度：L3（AI 依人提出的審查意見修改，人決定範圍）
- 證據：spec 的 Review Triage Log〈2026-11-03 PR 審查（D）〉；尚未 commit

### 2026-11-03｜測試／依審查修正｜Story 7.2 第一階段：依 D 的審查修正審核清單換頁競態與觀眾 e2e

- Story／範圍：7.2 第一階段（`story/7-2`）
- 怎麼用：把 D 的審查意見貼給 AI，AI 先確認遠端分支狀態，再逐項修改 e2e 測試、compose、CI、README 與 spec
- AI 產出：`identity.spec.ts` 換頁改看第 n 頁的 API 回應判斷；`spectator.spec.ts` 改開場次頁假資料，S3 步驟改 `test.fixme`；`E2E_API_URL` 跟著 `VITE_API_URL`、新增 `E2E_API_TARGET`；`requestfailed` 也記錄；標 `@NFR-2` 卻沒記到請求時失敗；CI 加建置 e2e image；README 加獨立 compose 專案跑法；`deferred-work.md` 新增 2 項
- 人做了什麼：D 審查並提出 2 個擋合併項目與 5 個建議；使用者決定觀眾 e2e 先用場次頁假資料、S3 步驟 fixme，2.4 那步留到第二階段；決定不跑 e2e 直接 commit
- 驗證：前端容器內 typecheck、biome（186 個檔案）通過；e2e 未執行
- 問題與修正：
  - D 指出的衝突，在 AI 檢查時已經不存在：使用者先前已把 main 合進遠端的 `story/7-2`，AI 用 `git merge-tree` 確認沒有衝突，沒有重複合併
  - AI 發現 D 沒提到的問題：合併 main 後 4.6 第二階段已刪除 `/dev/bracket`，`spectator.spec.ts` 仍從那頁開始，e2e 一定會失敗；交由使用者決定改法
  - AI 第一次改完 biome 回報 2 個格式錯誤，用 `biome check --write` 修正
- 成熟度：L3（AI 依人提出的審查意見修改，範圍與做法由人決定）
- 證據：spec-7-2 的 Spec Change Log（2026-11-03）

### 2026-11-04｜設計、測試／架構規則寫成測試｜對照課程講義〈AI 時代的細部設計〉補後端架構測試

- Story／範圍：不屬於任何 Story（`chore/architecture-tests`，從 main 開的 worktree）
- 工具：Claude Code（Opus 5.5）＋ pptx skill ＋ bmad-build
- 怎麼用：先請 AI 讀老師的講義（106 頁），對照 main 的程式與 ARCHITECTURE-SPINE，找出可以應用的觀念；選定講義第 28 頁「把依賴規則寫成測試」後，用 bmad-build 寫 spec 並實作
- AI 產出：講義對照分析（已做到 6 項、可改善 4 項）；spec `spec-architecture-tests.md`；`backend/tests/test_architecture.py` 用 `ast` 檢查 AD-2、AD-3、AD-5、AD-13，共 53 個測試（掃全 `app/` 3 個、自我檢查 2 個、違規與允許案例 48 個）
- 人做了什麼：決定先做架構測試；回答兩個規則解讀問題：AD-3 可以依序往下跳級、跨模組可以 import 對方 models 的型別但不能 import 資料表類別；核准 spec
- 驗證：本機 `uv run pytest tests/test_architecture.py --noconftest` 53 passed；ruff、mypy 通過。反向驗證：在 `registration/service.py` 暫時加入越界 import、`datetime.now()`、`session.commit()`，三條規則各自紅燈，行號正確。Docker 恢復後在 worktree 用獨立的 compose 專案跑完整測試套件：1698 passed，覆蓋率門檻通過
- 問題與修正：
  - 盤點時 AI 發現 spine 的 AD-3 圖沒有畫 competition → identity，但程式有這樣呼叫；照圖寫測試會把現有程式判成違規。AI 沒有自己決定，改列成問題交給人
  - 跨模組 import models 有 12 處，若照 AD-2 字面「只經 service」會全部判違規；AI 確認它們都是型別、沒有資料表類別後，交給人決定界線
  - 第一版測試 mypy 報 1 個型別錯誤（`owner` 可能是 None），ruff format 也要求重排，都是跑工具後才發現並修正
  - 第一次跑完整測試時有 1 個寄信測試失敗。AI 讀 log 後發現是只啟動了 db、backend，漏了 mailpit，補啟動後重跑全過，不是程式問題
  - 因為 main 也改過 `A-王閎立.md`，在原本的 checkout 直接切分支會跟未提交的修改衝突；AI 改用 git worktree，不動 `story/5-8`
- 成熟度：L3（AI 依架構文件產出測試，規則的解讀由人決定；測試本身是用 CI 擋下 AI 越界的機制，但還沒有改善前後的證據）
- 證據：`_bmad-output/implementation-artifacts/spec-architecture-tests.md`；`backend/tests/test_architecture.py`；尚未 commit
### 2026-11-04｜測試｜Story 7.2 第二階段：三款遊戲的演練接上新增遊戲、建立賽事與組隊

- Story／範圍：7.2 第二階段（`story/7-2-phase2`）
- 怎麼用：用 bmad-build 寫 spec（使用者決定每款遊戲一隊滿編），交給子代理實作 `support/organizer.ts`、`support/drill.ts` 與 `tournament.spec.ts` 的三個真測試；e2e 卡住後由主對話停掉、縮小範圍找原因
- AI 產出：spec `spec-7-2-e2e-tournament-drill-2.md`；`approveApplication` 移到 `support/organizer.ts` 並新增 `createOrganizer`；`support/drill.ts`（新增遊戲、建立賽事、觀眾瀏覽、建隊、加入、參賽資料、平均段位積分）；`accounts.ts` 新增 `registerVerifiedAccounts`；`tournament.spec.ts` 每款遊戲一個真測試；`playwright.config.ts` 改成 `workers: 1`；`deferred-work.md` 新增 2 項
- 人做了什麼：決定每款一隊滿編；看到 Docker 容器太多、CPU 飆高時要求停掉並查原因、不要開那麼多容器；決定完整 e2e 只跑一次
- 驗證：單跑星砂競技場×桌機 2.1 分鐘通過；完整 e2e（1 個 worker）10 passed、62 skipped，22.4 分鐘；前端容器內 typecheck、biome（220 個檔案）無錯誤
- 問題與修正：
  - 第一次完整 e2e 卡住超過 20 分鐘沒有進度；子代理先前把它歸因於密碼雜湊拖慢 API，加了 `describe.configure({ mode: "default" })`，但那只讓同一個檔案內依序，桌機與手機、其他檔案仍並行
  - 使用者發現容器開太多、CPU 到 492%，要求停掉；AI 單跑一個測試確認流程本身沒問題，查出根因是 `fullyParallel` 加上本機沒設 worker 上限（16 核開 8 個 worker）
  - 改成 2 個 worker 仍吃約 5 核，使用者再次指出，才改成 1 個 worker，並用 `docker update --cpus 1.5` 限制執行中的 e2e 容器
  - AI 一開始用 Edit 改設定檔失敗（沒先讀檔），卻同時啟動了 e2e，等於用舊設定在跑，發現後停掉重跑
- 成熟度：L3（AI 實作與除錯，人決定範圍並在負載過高時介入）
- 證據：spec-7-2-e2e-tournament-drill-2 的 Implementation Notes；尚未 commit
### 2026-11-04｜程式、測試／程式生成｜Story 5.2：S4 申訴期倒數接上 Countdown、PageBanner 連結型 action

- Story／範圍：5.2（S4 申訴期倒數）、2.4 審查延後項目（`PageBanner`）、sprint 狀態整理（分支 `story/5-2-countdown`）
- 怎麼用：先請 AI 盤點 main 新合併的 PR 與 `deferred-work.md`，找出 A 可以做的項目；選三項後以 bmad-build（oneshot）實作，spec 為 `_bmad-output/implementation-artifacts/spec-5-2-appeal-countdown-and-banner-link.md`
- AI 產出：S4 路由傳入 `Countdown`（appeal 變體、歸零重抓）；申訴期區塊有倒數時不重複顯示截止時間；`PageBanner` 新增 `to`（TanStack `Link`）；新增測試 2 個、改 1 個；sprint-status 4.6 改 done；deferred-work 刪 1 項、新增 2 項
- 人做了什麼：選定要做的三項；決定截止時間只留 Countdown 那一行、進度條先用預設 24 小時、S1 按鈕交給 B 改；決定跳過審查以省 token
- 驗證：前端容器內 typecheck、biome（216 個檔案）、build 通過；本次改到的 4 個測試檔 36 個全過；全部 700 個測試一起跑時有 4～8 個別人與自己舊檔案的 1 秒逾時，單獨重跑全過
- 問題與修正：
  - AI 讀 `Countdown` 原始碼時發現它下方本來就會顯示「{絕對時間} 截止」，直接放進插槽會跟申訴期區塊原本那一行重複；這跟 5.2 spec 凍結區寫的「插槽在標題與截止時間之間」衝突，交由使用者決定
  - AI 查 FR-7 發現申訴期預設只有 30 分鐘，Countdown 預設以 24 小時當進度條起點，進度條一開始只有約 2%；使用者決定先這樣，記進 deferred-work 請 D 的 API 帶開始時間
  - 全部測試一起跑時 `organizer-tournaments` 失敗，AI 在 main 上與修改後各跑數次確認是偶發逾時，不是這次造成的
- 成熟度：L3（AI 實作，人決定範圍與三個介面問題）
- 證據：spec 的 Implementation Notes；尚未 commit
### 2026-10-31｜測試／程式審查｜審查 D 的 Story 4.3 第一階段（schedule.py）

- Story／範圍：4.3 第一階段（`origin/story/4-3`，`fb22692..fbf7554`），審查別人的 PR
- 工具：Claude Code（Opus 5.5）＋ bmad-code-review 的準備步驟；人決定不派子代理，由主對話一個 AI 自己審
- 怎麼用：AI 把 diff、commit 訊息與 spec 抽到暫存資料夾，對照 spec 的 I/O 矩陣、epics 的 Story 4.3 與 FR-23 逐行審 `schedule.py` 與測試；用分支上的 `schedule.py` 寫小程式驗證可疑情境；在容器裡掛載分支的 backend 跑 spec 的 Verification 指令
- AI 產出：3 點審查意見（1 點需要先討論、2 點建議），整理成可以直接貼到 PR 的文字
- 人做了什麼：選擇審查方式（不用子代理）；決定是否貼到 PR
- 驗證：`tests/competition` 83 passed；`schedule.py` 分支覆蓋率 100%（69 行、28 個分支）；ruff check、ruff format、mypy 通過，與 D 在 spec 記錄的結果一致
- 問題與修正：
  - 審查找到的主要問題：準決賽的修改上限只看勝隊要去的決賽，沒看敗隊要去的季軍賽。先把季軍賽改到 17:00、再把準決賽改到 16:30，兩次 `check_reschedule` 都允許，但準決賽要到 17:55 才結束。這是 spec 凍結區與 FR-23 都只寫「勝隊的下一場」造成的需求缺口，要由 D 與組員決定
  - AI 這次沒有出錯的紀錄；審查只有單一 AI，沒有多個獨立審查者交叉確認
- 成熟度：L3（AI 審查並實際執行驗證，人決定方式與是否採用）
- 證據：審查意見在對話中；尚未貼到 PR、尚未 commit

### 2026-11-02｜程式／程式審查｜審查 B 的 Story 2.2 第一階段（建立賽事的後端）

- Story／範圍：2.2 第一階段（`origin/story/2-1...origin/story/2-2`，20 個檔案、+2063／−26 行，不含產生檔），審查別人的 PR
- 工具：Claude Code（Opus 5.5）＋ bmad-code-review 的準備步驟；人為了省 token 決定不派子代理，由主對話一個 AI 自己審
- 怎麼用：AI 找出 PR #9（2.1）還沒合併、#14 已合併，把範圍定成 2.1 到 2.2 的差異；開暫時的工作目錄讀分支上的程式，對照 spec 的 I/O 矩陣與 `contracts/tournaments.md` 逐行審正式程式（service、repository、router、models、遷移、`core/authz.py`、`identity/deps.py`、`worker/jobs.py`），測試只比對名稱與 I/O 矩陣
- AI 產出：審查結論「沒有擋合併的問題」與 3 筆低風險建議：
  - `require_organizer` 沒要求 Email 已驗證
  - `contracts/tournaments.md`〈二〉與〈三〉對誰把賽事轉成 `closed` 的寫法不一致
  - `bo_for_round` 收到 `round_no < 1` 時拋 `ValueError`
- 人做了什麼：選擇輕量的審查方式（不用子代理）；決定是否轉給 B
- 驗證：只讀程式，沒有在本機重跑測試；PR 說明的 463 個測試與 95% 覆蓋率是作者的結果，未另外確認
- 問題與修正：
  - 這台機器沒有 `gh`，AI 讀不到 PR 本身，審查範圍是從遠端分支推出來的
  - AI 這次沒有出錯的紀錄；審查只有單一 AI，也沒有逐行讀測試，沒有多個獨立審查者交叉確認
- 成熟度：L3（AI 依 spec 與約定審查，人決定方式與是否採用）
- 證據：審查意見在對話中；沒有寫進 spec（spec 屬於 B 的分支），尚未 commit

### 2026-11-04｜專案管理與流程／進度盤點｜盤點主線 A 剩餘 Story 能不能做

- Story／範圍：A 的主線 1.7、1.8、4.6、5.2、5.8、7.1、7.2、7.3
- 工具：Claude Code（Opus 5.5）
- 怎麼用：請 AI 依目前已合併的 PR 判斷我剩下的 Story 能不能完成；AI 比對 `origin/main` 的合併紀錄、`refs/pull/*` 推出的開啟中 PR、sprint-status、各 spec 狀態與 deferred-work
- AI 產出：每個 Story 的狀態表（已完成 3 個、5.2 只差收尾、5.8 第二階段上游齊全、7.1～7.3 部分卡在 C 的 3.4～3.6），以及建議順序
- 人做了什麼：依建議決定先做 5.8 第二階段，並和偶發失敗的測試一起做
- 驗證：狀態都對照 main 上的 commit 與 spec 的 status 欄位；這台機器沒有 `gh`，PR 狀態是從遠端 refs 推出來的，沒有直接讀 PR
- 問題與修正：AI 一開始用 `git rev-list` 算分支領先 main 的 commit 數，但 PR 是 Squash merge，已合併的分支也會顯示領先，數字沒有意義；改用 main 的 commit 訊息裡的 PR 編號判斷
- 成熟度：L3（AI 依 repo 的實際紀錄整理，人決定下一步）
- 證據：本對話；沒有產出檔案

### 2026-11-04｜測試／debug｜前端單元測試偶發失敗的根因

- Story／範圍：deferred-work 點名 A 的偶發失敗測試（`admin-applications`、`login`、`identity-switcher`、`organizer-apply` 與冷啟動逾時），併入 5.8 第二階段
- 工具：Claude Code（Opus 5.5）
- 怎麼用：AI 先重現再修。閒置時連跑兩次都全過，改成同時跑 3 份製造負載後重現；再用 Vitest 的 JSON 報表量每個測試的時間
- AI 產出：根因分析與修正：`asyncUtilTimeout` 5000、`testTimeout` 15000，不改任何測試的斷言、不跳過測試
- 人做了什麼：同意和 5.8 一起做；核准 spec
- 驗證：修正前同時跑 3 份有 47～53 個失敗（23 個 `findBy*` 等不到、23 個撞 5 秒上限）；閒置時已有 57 個測試超過 1 秒、最慢 3.7 秒。修正後同時跑 3 份，三份都是 757 passed
- 問題與修正：
  - 開工時後端起不來：本機資料庫是舊分支建的，1.7 的遷移直接接在 1.5 後面，main 後來把 2.1 插在中間，`game_title` 沒建。AI 先查 `alembic_version` 和 2.1 遷移的內容，只補跑 2.1 再升到 head，沒有用 `down -v` 清資料
  - deferred-work 原本猜「可能是同一個原因」但未證實，這次以量測確認是逾時太緊，而不是測試本身有競態
- 成熟度：L3（AI 重現、量測並修正，人決定範圍）
- 證據：`_bmad-output/implementation-artifacts/spec-5-8-real-match-data.md`；尚未 commit

### 2026-11-04｜程式／程式生成｜Story 5.8 第二階段：S4 接上真資料、報到與比分登錄面板

- Story／範圍：5.8 第二階段（分支 `story/5-8-real-api`）
- 工具：Claude Code（Opus 5.5）＋ bmad-build（spec → 子代理實作 → 主對話核對 diff）；依我的決定跳過 code review
- 怎麼用：AI 讀 epic 5 context、5.8 第一階段與公開單場 API 的 spec、contract、UX 文件寫 spec；我回答開放問題後核准；子代理只依 spec 實作
- AI 產出：新增 `MatchCheckIn.tsx`、`MatchScoreEntry.tsx`，改 S4 路由與 `MatchSpectatorView`，刪除 `match-types.ts`、`/dev/match`；新增 2 個測試檔，改寫 4 個既有測試檔；共 31 個檔案
- 人做了什麼：決定觀眾 e2e 的 S4 測試改成 `test.fixme`、完全移除開發模式假資料；核准 spec
- 驗證：typecheck、biome（239 個檔案）、build 通過；`dist/assets` 不含假資料字串；單元測試 58 個檔案、757 個全過
- 問題與修正：
  - 子代理在任何狀態都顯示報到面板，已取消的季軍賽與輪空場次會出現「待定」「未報到」，與 UX「已取消沒有任何動作」不符；主對話讀 diff 時發現，補上 `showsCheckIn()` 與 3 個測試
  - 主對話補的測試用了不存在的狀態 `"cancelled"`（實際是 `voided`），typecheck 抓到後修正
  - spec 漏了棄權期限：要求顯示「棄權期限」倒數，但公開 API 沒有 `forfeit_deadline`，子代理回報後記入 deferred-work，等 D 補欄位
- 成熟度：L3（依 BMAD 流程規劃、子代理實作、主對話核對並自動驗證，人只在 checkpoint 決策；跳過了多審查者的 code review，所以不算 L4）
- 證據：`_bmad-output/implementation-artifacts/spec-5-8-real-match-data.md`；尚未 commit

### 2026-11-04｜測試／程式審查｜審查 D 的 Story 4.4 指派裁判到場次（後端，PR #46）

- Story／範圍：4.4（`origin/main...origin/story/4-4`，14 個檔案；正式程式約 260 行、測試 597 行），審查別人的 PR
- 工具：Claude Code（Opus 5.5）；人指定直接審查，不用 bmad-code-review 的子代理
- 怎麼用：AI 讀 spec 的凍結區與 I/O 矩陣、contract，逐行審 service、router、models、repository、registration_port，對照 25 個測試的名稱與內容；開暫時的 worktree 在容器裡跑分支上的測試；另外比對 4.4 與我的 PR #47 對 `deferred-work.md` 的改動
- AI 產出：審查結論「沒有擋合併的問題」與 3 點意見：
  - 晉級衝突檢查只掛在 `advance` 的 `FillSlot`；6.5 取消資格頂替、6.2 重新比賽若不經 `FillSlot` 換隊伍，會繞過檢查，建議在 contract 寫明或把函式公開
  - 準決賽敗隊進季軍賽的填位走同一段程式，但沒有專屬測試
  - 4.4 新增的「S4 要隨 is_scorer 顯示或隱藏比分面板」在 #47 已經做到（指派會更新 `updated_at`，S4 依它重抓）
- 人做了什麼：指定審查方式；決定是否轉給 D
- 驗證：分支上 `tests/competition` 與 `test_architecture.py` 935 passed
- 問題與修正：
  - 比對兩個 PR 時發現我自己的 #47 漏刪 `deferred-work.md` 的「S4 接上 `ScoreEntryPanel`（A 的工作）」，#47 已經做完這件事；是 #47 實作子代理的遺漏，主對話核對 diff 時也沒看出來
  - 用 `--cov` 量 4.4 的分支覆蓋率時沒有輸出，沒有追查原因，覆蓋率未確認
  - 審查只有單一 AI，沒有多個獨立審查者交叉確認
- 成熟度：L3（AI 依 spec 審查並實際執行測試，人決定方式與是否採用）
- 證據：審查意見在對話中；尚未貼到 PR

### 2026-11-04｜程式／程式審查修正｜依 D 的審查修 PR #47，並解合併衝突

- Story／範圍：5.8 第二階段（PR #47），合併 main 上的 4.4（#46）
- 工具：Claude Code（Opus 5.5）
- 怎麼用：把 D 的審查意見貼給 AI，請它修正並解衝突
- AI 產出：`matchVersion()`（key 加上兩隊報到時間）、`samePlaceholder()`（只在同一場保留舊資料）、`tooEarlyRetryInterval()`（時鐘偏快時重試）；新增 4 個測試；重建 `deferred-work.md`
- 人做了什麼：D 審查並查證問題；我決定請 AI 修正
- 驗證：
  - 突變檢查：把 key 改回只看 `updated_at`、把 placeholder 改回 `keepPreviousData`，都剛好讓對應的新測試失敗
  - 單元測試 761 passed；typecheck、biome、build 通過
- 問題與修正：
  - D 抓到兩個中度問題，都是 #47 實作時 AI 的錯：
    - 一是假設報到會更新 `updated_at`，而且測試 harness 在 refresh 時就會改 `updated_at`，所以測不出來
    - 二是假設路由重新掛載就足以避免帶到上一場的資料，元件本身沒有防護
  - AI 一開始判斷第 2 點「路由會重新掛載，應該不會發生」，仍照建議修；突變檢查證明元件層的問題確實存在
  - 合併時 `deferred-work.md` 的 `merge=union` 把兩邊刪掉的項目都救回來，還留下沒有 `source_spec` 的孤立 summary；AI 第一次逐項刪除時被格式錯亂擋下，改成以 main 為底重新套用。第二次又因為 main 有兩筆完全相同的項目而中斷，修正後才完成
- 成熟度：L3（人審查找出問題，AI 修正並以突變檢查驗證測試有效）
- 證據：`_bmad-output/implementation-artifacts/spec-5-8-real-match-data.md` 的 Review Triage Log；PR #47

### 2026-11-04｜測試／e2e｜觀眾 e2e 改用 page.route 攔截 API

- Story／範圍：5.8 第二階段（PR #47），D 審查的第 4 點
- 工具：Claude Code（Opus 5.5）
- 怎麼用：我決定改用 `page.route`，不等 7.1；AI 先讀 e2e 容器的掛載方式、S3 會呼叫哪些 API，再寫假 API
- AI 產出：`tests/e2e/support/match-api.ts`（攔假賽事的賽事、對戰樹、單場三支 GET，沿用單元測試的假對戰樹產生器，不另寫一份）；`spectator.spec.ts` 兩個測試恢復，第二個原本只有註解，補成 S3 點場次卡 → S4 → 返回 S3，含 375 px 時對戰樹可左右捲動
- 人做了什麼：決定做法（推翻先前「改 fixme」的決定）
- 驗證：`docker compose --profile e2e run --rm --build e2e` 跑 spectator，4 passed（desktop、mobile-375 各 2）；biome、typecheck（含 tests）通過
- 問題與修正：
  - AI 一開始以為 e2e 容器裡沒有 `src`，查 `Dockerfile.e2e` 後確認 build 時有複製 `frontend/`，才決定直接 import 假資料產生器；代價是改了假資料要加 `--build`
  - 假 API 只驗證前端流程與版面，測不到真後端與 NFR-2 回應時間，所以把舊測試標籤裡的 `@NFR-2` 拿掉，走真 API 的版本記入 deferred-work
- 成熟度：L3（人決定做法，AI 實作並實際執行 e2e 驗證）
- 證據：`frontend/tests/e2e/spectator.spec.ts`、`frontend/tests/e2e/support/match-api.ts`；PR #47

### 2026-11-04｜審查｜審 D 的 #48（Story 4.3 S30 場次管理頁）

- Story／範圍：4.3 S30 頁面、4.4 S30 指派選單（D），PR #48
- 工具：Claude Code（Opus 5.5），沒有用子代理，直接審查
- 怎麼用：AI 讀 spec（含 D 的 Review Triage Log）、前端 diff 與 `api-error`、`query-client` 的錯誤分類與重試規則，確認與剛合併的 #47 沒有衝突（`git merge-tree`）；在暫存 worktree 把 #48 合併 main 後，掛進重新 build 的前端容器跑檢查
- AI 產出：核准，附 3 個低嚴重度意見（sprint 狀態太早標成 done、裁判清單重試期間整張表停在載入、409 後預填時間可能低於新的 min）與 2 個補充說明
- 人做了什麼：指定審查 #48
- 驗證：biome 通過、typecheck 0 錯誤、前端單元測試 61 個檔案 787 個全過；26 個新測試涵蓋 spec 的兩條驗收條件（min／max、mutation 後重抓）
- 問題與修正：D 的紀錄寫「本機全套單元測試因映像缺套件大量失敗，以 CI 為準」；AI 先 `docker compose build frontend` 再跑，全部通過，確認失敗原因是映像過舊而不是程式問題
- 成熟度：L2（AI 審查，人決定是否核准）
- 證據：PR #48 的審查意見

### 2026-11-04｜審查｜審 D 的 #49（公開單場加報到截止、報到更新 updated_at）

- Story／範圍：5.8 後續（D），回應我在 #47 提的兩個後端缺口，以及我在 #46 建議的季軍賽裁判衝突測試
- 工具：Claude Code（Opus 5.5），沒有用子代理，直接審查
- 怎麼用：AI 讀 spec、contracts 與後端 diff，確認 `check_in` 在 `lock_match` 之後才 `touch_match`、只有成功才更新；再查前後端所有讀 `updated_at` 的地方（公開對戰樹的 `updated_at` 是各場最大值、S3 依它重抓賽事），評估報到會多觸發哪些重抓
- AI 產出：核准，附 1 個低嚴重度意見（`forfeit_deadline` 只依狀態過濾，和約定寫的「兩隊都確定才有值」不完全一致）與 2 個補充說明
- 人做了什麼：指定審查 #49
- 驗證：在暫存 worktree 掛進後端容器跑全套，1872 passed，`scripts/lint.sh` 通過；`git merge-tree` 確認和 main 沒有衝突
- 問題與修正：無（這次沒有發現 AI 判斷錯誤）
- 成熟度：L2（AI 審查，人決定是否核准）
- 證據：PR #49 的審查意見

### 2026-11-04｜實作／測試｜S4 報到倒數改用公開單場的 forfeit_deadline

- Story／範圍：5.8 後續（接 D 的 #49），deferred-work 的「S4 報到倒數過了預定時間應改為棄權期限」
- 工具：Claude Code（Opus 5.5）
- 怎麼用：我審完 #49 後決定直接做；AI 開新分支合併 D 的分支取得新的 client 型別，再改 `MatchCheckIn.tsx`
- AI 產出：`MatchCheckIn` 把寫死的 `forfeitDeadline: null` 換成 `detail.forfeit_deadline ?? null`；更新 `match-source.ts` 過時的註解；新增 1 個單元測試（過了預定時間顯示「棄權期限」與截止時間，沒有期限就不顯示倒數）
- 人做了什麼：決定現在做
- 驗證：biome、typecheck 通過；前端單元測試 61 個檔案 799 個全過。突變檢查：把 `forfeit_deadline` 改回 `null`，新測試失敗
- 問題與修正：AI 做突變檢查時，用 `sed -i` 改的是掛進容器的原始碼，等於直接改到本機檔案，跑完沒有還原。看 `git diff` 發現後手動改回，再重跑全套確認。之後突變檢查要用不掛載的容器，或先複製一份
- 成熟度：L3（人決定範圍，AI 實作並驗證）
- 證據：`frontend/src/features/competition/MatchCheckIn.tsx`、`frontend/tests/unit/match-check-in.test.tsx`

### 2026-11-09｜程式｜Story 5.6 第二階段：S2／S3 頒獎台與名次標記

- Story／範圍：5.6（賽事結束後的 Podium 與決賽、季軍賽卡的名次標記）
- 工具：Claude Code（Opus 5.5）＋ bmad-build（oneshot），沒有用子代理
- 怎麼用：AI 對照 epics 5.6、DESIGN.md、EXPERIENCE.md 與既有的對戰樹元件，寫 spec、實作並補測試
- AI 產出：`TournamentPodium.tsx`、`placementMark`、15 個單元測試與 1 個 Playwright 測試
- 人做了什麼：決定自己負責這塊、指示有問題時選最推薦的做法並直接開 PR
- 驗證：Vitest 916 通過、typecheck、biome、build 通過；Playwright 在 desktop 與 mobile-375 都通過，AI 看過截圖；沒有另外跑 code review（組內決定最後統一做）
- 問題與修正：
  - D 的進度訊息說 S4 面板還沒接，AI 查程式後確認 #47 已經完成，真正缺的是 S2／S3 名次
  - S2 是 B 的 `TournamentPage`，為了不改對方的函式，AI 把 Podium 放在路由層、賽事標題之上，版面取捨寫在 PR 請 B 確認
  - e2e 用 `page.route` 的假資料，本機沒有已結束的賽事，沒有走真的 API
- 成熟度：L4（人只決定方向，AI 完成規格、實作與驗證）
- 證據：`frontend/src/features/competition/TournamentPodium.tsx`、`frontend/tests/e2e/podium.spec.ts`
### 2026-11-09｜實作／測試｜Story 7.1 示範資料 registration 步驟與 S4 is_scorer 測試

- Story／範圍：7.1 第三階段（32 隊報名）；deferred-work 的「S4 要隨 is_scorer 顯示或隱藏」
- 工具：Claude Code（Opus 5.5）
- 怎麼用：我請 AI 盤點自己還沒做的工作並動手。AI 判斷 7.1 的 registration 步驟沒有人開工，實作後接上既有的抽籤步驟；S4 那一項查證後端指派裁判會更新 `updated_at`、前端查詢 key 已含它，只補測試鎖住行為
- AI 產出：`backend/app/demo_data/registration.py`；`ensure_demo_account` 共用密碼雜湊；測試的上傳目錄隔離；4 個後端測試、1 個前端測試；README 與 spec
- 人做了什麼：指定範圍，授權有問題時採最推薦作法
- 驗證：`initial_data` 第一次 7.1 秒、再次 1.5 秒；資料庫查得 32 筆 `drawn`、1 張對戰表、32 場；後端全套 2177 passed，新增的前端測試經突變檢查（拿掉查詢 key 的場次版本會失敗）
- 問題與修正：(1) AI 想用暫存資料庫驗證，下了 `-e POSTGRES_DB=...`，但 compose 的 `DATABASE_URL` 是寫死的，環境變數沒有作用，示範資料實際寫進本機開發資料庫（含 158 個產生的帳號、32 隊，截圖存到容器的 `/tmp/up71`，重建後就消失）。後續查詢暫存資料庫時出現 `relation does not exist` 才發現；AI 沒有自行刪除，回報由我決定是否清空。(2) 第一版測試斷言抽籤後狀態是 `accepted`，實際會轉成 `drawn`。(3) 每個帳號各算一次雜湊使一次載入需 19 秒，改為共用雜湊後 5.5 秒
- 成熟度：L3（人決定範圍，AI 實作並驗證）
- 證據：`backend/app/demo_data/registration.py`、`backend/tests/identity/test_demo_data.py`、`frontend/tests/unit/match-score-entry.test.tsx`
### 2026-11-05｜審查｜審 D 的 #51（S13 我執法的場次與「裁判」身分）

- Story／範圍：4.4 S13（D），動到我負責的 identity 模組（`list_identities`、`IdentityKey.REFEREE`、`register_referee_lookup`）
- 工具：Claude Code（Opus 5.5），沒有用子代理，直接審查
- 怎麼用：AI 讀 spec（含 D 的 Review Triage Log）、contracts 與前後端 diff；以 identity 負責人的角度檢查呼叫方向（組裝層註冊、identity 不 import tournaments）、例外處理、登出時快取是否清除（`removeQueries`），以及測試是否會污染全域註冊
- AI 產出：核准，附 2 個低嚴重度意見（吞掉的例外如果是資料庫錯誤，PostgreSQL 交易會進入中止狀態；S31 接受邀請後要重抓身分清單）
- 人做了什麼：指定審查 #51
- 驗證：在暫存 worktree 合併 main 後跑全套：後端 1943 個測試中 1942 個通過、lint 通過；前端 biome、typecheck 通過，單元測試 804 個全過
- 問題與修正：後端唯一的失敗是 `test_smtp_sender_delivers_to_mailpit_from_flow`。AI 一開始只啟動了 db，沒有啟動 mailpit；這個 PR 也沒有改 notifications。啟動 mailpit 後重跑該檔案，26 個全部通過，確認是測試環境的問題
- 成熟度：L2（AI 審查，人決定是否核准）
- 證據：PR #51 的審查意見

### 2026-11-08｜審查｜以 bmad-code-review 審 #56、#57、#59

- Story／範圍：4.1 S27 抽籤按鈕（D，#56）、6.2／6.5 前置的 competition 公開函式（D，#57）、3.5 先搶期即時分配（C，#59）
- 工具：Claude Code（Opus 5.5）＋ bmad-code-review，每個 PR 4 個子代理（Blind Hunter、Edge Case Hunter、Verification Gap、Acceptance Auditor），共 12 個平行執行
- 怎麼用：AI 從 origin/main 取三個 PR 的 diff（排除產生檔與 docs/ai-usage），各自對照該 PR 的 spec 與 context 文件審查；再到 PR 分支逐項查證、分類，駁回誤報
- AI 產出：三個 PR 都沒有高嚴重度問題，也沒有違反 AC 或 frozen 規則。待修正共 14 項：#56 7 項（1 中 6 低，最主要的是預估回滾測試的結算紀錄比對無效，且沒涵蓋已結算的開放報名賽事）、#57 4 項、#59 3 項；以 PR 留言交給作者
- 人做了什麼：決定 #57 的 `unassign_referee_if_member` 在非 scheduled／live 時拋 `ValueError`（原本只寫在 docstring）；決定以 PR 留言交付，不改組員的分支
- 驗證：每項 finding 都到 PR 分支讀程式查證；Verification Gap 三個 PR 都回報沒有驗證缺口。這次沒有跑測試
- 問題與修正：子代理有幾項誤報，在查證時駁回：
  - 「#59 併發測試以 dict 收集會漏掉重複報名」：`Registration.team_id` 有 unique 限制。
  - 「#57 `populate_existing` 會蓋掉呼叫端未 flush 的修改」：查詢前會 autoflush，後端沒有用 `no_autoflush`。
  - 兩則「PR 沒附 ai-usage 紀錄」：其實是 AI 建 diff 時排除了 `docs/ai-usage/`，造成審查員誤判。之後排除檔案時，要在審查員的指示中說明。
- 成熟度：L4（多代理審查＋逐項查證，人只在決策點決定）
- 證據：PR #56、#57、#59 的審查留言（issuecomment-6717676635、6717676986、6717677315）

### 2026-11-08｜專案管理與流程｜核對 Story 5.2 並收成 done

- Story／範圍：5.2 逾時判棄權
- 工具：Claude Code（Opus 5.5）
- 怎麼用：AI 依 `deferred-work.md` 那筆「第二階段尚未實作」列的範圍，逐項到 main 的程式核對
- AI 產出：確認 worker 工作、操作紀錄與事件、狀態轉換、S4 棄權標記與申訴期倒數都已完成；刪除過時的 deferred 項目，`sprint-status.yaml` 改為 done
- 人做了什麼：決定收成 done
- 驗證：讀 `forfeit_job.py`、`worker/jobs.py`、`match-status.ts`；這次沒有跑測試
- 問題與修正：無
- 成熟度：L3（人決定範圍，AI 查證並修改）
- 證據：`_bmad-output/implementation-artifacts/sprint-status.yaml`

### 2026-11-08｜需求｜Story 7.3 測試報告的 spec

- Story／範圍：7.3 測試覆蓋率與測試報告素材
- 工具：Claude Code（Opus 5.5）＋ bmad-build，1 個子代理調查測試現況
- 怎麼用：AI 調查測試腳本、覆蓋率設定、併發測試、回應時間紀錄與標註慣例，寫成 spec，並把需要人決定的地方列成問題
- AI 產出：`spec-7-3-test-coverage-report.md`（約 2,500 token）
- 人做了什麼：決定 Story／FR 用集中對應檔、200 筆報名自建 3.4 情境、總指令預設含 e2e、spec 不拆開
- 驗證：spec 由人核准；AI 查到 C 的 #59 已有 200 筆測試但不輸出數字，才提出這個問題
- 問題與修正：spec 的 I/O 矩陣寫「同時登錄同一局時其餘請求收到業務錯誤」，是 AI 沒查 5.3 規則的假設。實作時發現 5.3 是依序覆寫，8 個請求全部成功。凍結區塊未改，差異寫在 Implementation Notes 與 PR 說明
- 成熟度：L3（人決定範圍與取捨，AI 調查與撰寫）
- 證據：`_bmad-output/implementation-artifacts/spec-7-3-test-coverage-report.md`

### 2026-11-08｜測試｜Story 7.3 測試總指令、併發測試與測試報告

- Story／範圍：7.3 測試覆蓋率與測試報告素材
- 工具：Claude Code（Opus 5.5）＋ bmad-build，1 個子代理實作，主對話接手驗證
- 怎麼用：AI 依 spec 新增 `scripts/test-all.sh`、報告腳本、Story／FR 對應檔、2 個併發測試檔與 API 耗時紀錄
- AI 產出：一個指令跑完三層並產生繁中報告；後端分層與追溯對應檔涵蓋所有測試檔
- 人做了什麼：決定跑完沒問題就直接開 PR
- 驗證：實跑總指令（含 e2e）：Vitest 831 通過、後端單元 791 通過、整合 1230 通過、e2e 12 通過 60 略過；整體覆蓋率 97.0%（分支 95.6%）；四個純函式分支 100%、100%、100%、98.7%；200 筆報名正取 32、名額 32、候補 168；整合 P95 52 ms、e2e P95 109 ms；CI 用的 `scripts/test.sh` 全部通過
- 問題與修正：
  - 子代理寫的 90% 門檻用 `coverage report --fail-under`，判斷的是敘述加分支的合計，不是 AC 要的分支覆蓋率。主對話讀 diff 時發現，改成新增 `check_branch_coverage.py` 只看分支，再用竄改的 json 確認低於門檻會失敗
  - 子代理跑驗證時 10 分鐘沒有進展被中止，但它啟動的腳本還在跑；主對話查 process 後等它跑完，沒有重跑
  - 「某層失敗」只用竄改的 junit 測了報告腳本，沒有實際注入失敗跑過一次總指令
- 成熟度：L3（人決定範圍，AI 實作，主對話逐項查證）
- 證據：`scripts/test-all.sh`、`backend/scripts/check_branch_coverage.py`、`backend/tests/traceability.yaml`

### 2026-11-09｜測試｜依 D 的審查修正 #61 的併發測試與追溯標註

- Story／範圍：7.3（PR #61）
- 工具：Claude Code（Opus 5.5）
- 怎麼用：AI 讀 D 的審查意見，修正 `test_score_concurrency.py` 的錯誤分類與 `traceability.yaml` 的 FR，合併 main 並補上 #64 新增的 3 個測試檔
- AI 產出：非預期錯誤改以 `unexpected:` 前綴區分，並斷言其餘結果都是 `RESULT_ALREADY_SUBMITTED`
- 人做了什麼：指示依 D 的訊息完成修正
- 驗證：對應檔與併發測試 5 passed；在容器內把重複送出改成拋 `RuntimeError`，新斷言確實失敗，還原後重跑通過；2,179 個後端測試都有分層
- 問題與修正：
  - AI 原本用 `not o.startswith("<")` 判斷業務錯誤，但 `repr(IntegrityError(...))` 不是 `<` 開頭，死結或鎖逾時會被算成業務錯誤，測試照樣通過。這是 D 審查時發現的，AI 自己的驗證沒抓到
  - AI 替 D 的 `test_replay_hooks.py`、`test_match_transitions.py` 標錯 FR，由 D 確認後改正
  - 第一次變異測試找錯拋錯的位置，改在 `_ENTRY_REJECTIONS` 查表處才真正驗到
- 成熟度：L3（組員審查指出問題，AI 修正並驗證）
- 證據：PR #61 的 OG-Matcha 審查意見、`backend/tests/competition/test_score_concurrency.py`

### 2026-11-09｜審查｜以 bmad-code-review 審 #69（Story 6.2 主辦方處理申訴）

- Story／範圍：6.2（B，#69），37 個檔案、+4694／−28；動到 D 的 competition 與我負責的 S4、S27、側欄掛載點
- 工具：Claude Code（Opus 5.5）＋ bmad-code-review，4 個子代理（Blind Hunter、Edge Case Hunter、Verification Gap、Acceptance Auditor）平行執行
- 怎麼用：AI 取 origin/main 到 PR 的 diff（4787 行，排除產生檔），對照 spec、epic-6 context、contracts/disputes.md 與 6.1 spec 審查；我選擇整包審查不分批；AI 再到 PR 分支查證、分類
- AI 產出：沒有高嚴重度問題，兩條 AC 與 I/O 矩陣都有對應實作。待修正 17 項（8 中、9 低）：程式與文件 8 項（最主要的是另一分頁已處理時錯誤訊息隨對話框消失、S32 與 S4 在兩輪處理時顯示不同結果）、測試缺口 9 項（雙方棄權的重賽按鈕、處理申訴與提出申訴的併發等）；駁回 11 項
- 人做了什麼：指定審查 #69、選擇整包審查、同意以 PR 留言交給作者，不改組員的分支
- 驗證：程式面的 findings 到 PR 分支讀程式查證；測試缺口採用 Verification Gap 附的證據（拿掉對應程式後現有測試仍會通過），未另外重做。這次沒有跑測試
- 問題與修正：Blind Hunter 提出「更正結果會讓原始登錄者永久消失」，查證後 spec 規定整份替換，因此駁回；「404／403 順序可判斷場次歸屬」查證後對戰資料本來就公開，也駁回。Acceptance Auditor 指出 `deferred-work.md` 加回 6.1 已刪除的項目，比對 main 的程式與 6.1 spec 後確認屬實。上次審 #56、#57、#59 時因排除 `docs/ai-usage/` 造成誤報，這次 diff 改為包含它，沒有再出現這類誤報
- 成熟度：L4（多代理審查＋逐項查證，人只在決策點決定）
- 證據：PR #69 的審查留言（issuecomment-6731464359）、`spec-6-2-resolve-appeals.md`

### 2026-11-09｜審查｜審 D 的 #70（S12 我的隊伍顯示下一場）

- Story／範圍：5.1 補遺（D，#70）
- 工具：Claude Code（Opus 5.5），沒有用子代理，直接審查
- 怎麼用：我要求不跑 bmad-code-review、節省 token；AI 讀 spec 的 frozen 區塊與前後端實作 diff，測試只看測試清單，再查 `_public_matches` 只傳部分場次時來源文字是否正確、`checkInCountdownPhase` 的分段與倒數歸零的處理、登出時快取是否清除
- AI 產出：沒有發現功能缺陷；2 個低嚴重度意見（`epic-5-context.md` 有 38 行新增、34 行刪除，但 spec 與 PR 說明都沒提到；手機寬度下右側箭頭會單獨掉到第三行）
- 人做了什麼：指定審查 #70，決定用較省 token 的方式
- 驗證：CI 的 check 通過；本機沒有跑測試，手機版面只依 CSS 判斷，沒有實際開畫面
- 問題與修正：無（這次沒有發現 AI 判斷錯誤）
- 成熟度：L2（AI 審查，人決定是否核准）
- 證據：PR #70

### 2026-11-10｜測試｜Story 7.2 第三階段：端對端演練跑完報名到頒獎

- Story／範圍：7.2（A），`frontend/tests/e2e/`、`frontend/Dockerfile.e2e`、`compose.yml` 的 e2e 服務
- 工具：Claude Code（Opus 5.5）＋ bmad-build，沒有用子代理
- 怎麼用：我授權「遇到問題選最推薦的，完成後開 PR」；AI 寫 spec，並把 `tournament.spec.ts` 的 fixme 換成真測試：兩款遊戲各 32 隊打到頒獎、第三款遊戲 8 隊確認一場
- AI 產出：`support/db.ts`（改期限、查 AuditLog）、`support/bulk.ts`（API 準備大量資料）、`support/matchday.ts`（畫面步驟）、`spec-7-2-e2e-tournament-drill-3.md`
- 人做了什麼：開工時的授權與範圍；設計取捨由 AI 依授權決定並記在 spec 的 Decisions
- 驗證：獨立 compose 專案完整執行 17 passed、3 failed（28.6 分鐘），桌機全過；typecheck、biome 無錯誤。3 個失敗都在 mobile-375，暫時略過一個斷言後這 3 個也通過（9.7 分鐘，未提交）
- 問題與修正：AI 第一版把優先期結束設成現在減 1 秒，第一隊送出時間晚於它而沒被結算，等 worker 逾時；查 worker log 與 `_settle_locked` 的條件後發現是測試寫錯，改成 `now()`。AI 也誤以為送出後「填寫我的資料」會消失，看失敗當下的頁面後改驗「名單已鎖定」。e2e 抓到 S4 比分表在 375 px 有內部橫向捲動；AI 沒有為了通過而放寬檢查，也沒有改 D 的元件，記進 deferred-work 交由人決定
- 成熟度：L3（AI 依 spec 產出並以 e2e 驗證，這次沒有多代理審查，留待統一 code review）
- 證據：`spec-7-2-e2e-tournament-drill-3.md` 的 Implementation Notes

### 2026-11-10｜測試／測試修正｜Story 7.2 處理 PR #77 審查的 6 點

- Story／範圍：7.2（`spec-7-2-pr77-review-fixes.md`）
- 工具：Claude Code（Opus 5.5）＋ bmad-build
- 怎麼用：請 AI 依 PR #77 審查的 6 點修正 e2e 測試，跑完完整 e2e 後開 PR
- AI 產出：修改 3 個測試檔（`support/db.ts`、`support/matchday.ts`、`tournament.spec.ts`），新增 1 個輔助函式 `expectRegistrationAccepted`、1 份 spec
- 人做了什麼：決定處理這 6 點、要求跑完再開 PR；第 2 點由 AI 選補畫面斷言，因為另一個選項要改凍結區塊
- 驗證：完整 e2e（desktop＋mobile-375）20 passed；暫時的測試（未提交）3 passed，確認 psql 失敗時錯誤不含密碼、改到 0 列時拋錯；biome 通過，tsc 沒有輸出錯誤；流程內的審查依偏好跳過，未記錄審查問題數
- 問題與修正：無程式錯誤。開發前 AI 差點為 PR #78 的後續開重複的 PR，執行 `gh pr list` 才發現組員的 PR #79 已在處理
- 成熟度：L3（AI 依審查意見與既有 spec 修正並以 e2e 驗證，人決定範圍）
- 證據：`_bmad-output/implementation-artifacts/spec-7-2-pr77-review-fixes.md`、PR #77 的審查意見
### 2026-11-10｜審查｜審 D 的 #78（S4 比分登錄表 375 px 不橫向捲動）

- Story／範圍：5.3（D，#78），配合 7.2 的 mobile-375 演練；`ScoreEntryPanel.tsx` +61／−23
- 工具：Claude Code（Opus 5.5）＋ bmad-code-review 的流程與審查清單，沒有用子代理，審查層由主對話依序做
- 怎麼用：我要求直接上 GitHub 審查；AI 取 PR 的 diff，對照 5.3 spec 的 375 px 列，並在獨立 compose 專案用 PR 的 class 組出相同表格量測溢出
- AI 產出：PR 留言審查 1 則，建議修正 2 項（1 中、1 低）與 1 項待完成的驗證，沒有核准
- 人做了什麼：指定審查並上傳到 GitHub
- 驗證：量測在 mobile-375 的 Chromium 執行：中文長隊名溢出 0，英文連續長隊名溢出 272 px，比分框輸入 `123` 時 scrollWidth 48、clientWidth 46。完整 e2e 跑到第 10／20 個測試時中止，桌機版當時沒有失敗，mobile-375 沒有跑到；建議的修法沒有實測；CI 的 check 通過
- 問題與修正：#78 說明寫「3 位數放得下」，只驗證表格溢出，沒有量輸入框本身，這次量測發現不符；PR 的量測只用中文隊名，英文連續字串的情況沒有涵蓋
- 成熟度：L3（AI 依 spec 審查並實際量測，人決定是否上傳）
- 證據：PR #78 的審查留言（pullrequestreview-5838318984）

### 2026-11-10｜測試／端對端測試｜PR #78 手機版演練重跑

- Story／範圍：7.2、5.3（PR #78，S4 比分表 375 px）
- 工具：Claude Code（Opus 5.5）＋ Playwright
- 怎麼用：請 AI 用 PR #78 的 57ffa5f 跑完 mobile-375 演練，並把結果補進自己在 PR 上的審查留言
- AI 產出：暫時的 worktree 與獨立 compose 專案（跑完已刪除），1 段補在審查留言的驗證結果
- 人做了什麼：指定要補的驗證，決定直接更新 PR 留言
- 驗證：`bunx playwright test --project mobile-375` 為 10 passed、0 failed、0 skipped，包含之前因比分表橫向捲動失敗的 3 個演練；發留言前確認 `expectNoHorizontalScroll` 仍啟用，`tests/e2e` 沒有 `test.skip`、`test.fixme`
- 問題與修正：無。演練只用一般隊名，審查留言指出的無空格長英文隊名與 3 位數比分框沒有涵蓋，已在留言寫明；#78 未修改這兩點就合併
- 成熟度：L3（AI 依既有 e2e 規格執行並回報證據，人決定要驗證什麼）
- 證據：PR #78 的審查留言（pullrequestreview-5838318984）

### 2026-11-11｜設計／文件同步｜期中文件 A～D 依實作更新

- Story／範圍：`docs/midterm/` 的 A～D 與 README，對照 `main` 的 6d2c5a7（第一批 35 個 Story 完成後）
- 工具：Claude Code（Opus 5.5）＋ bmad-build，依專案設定跳過 Story 審查步驟，沒有用子代理
- 怎麼用：我要求依目前程式同步四份文件並全部重新產生；AI 比對各模組的 models、service、router、worker 與 spec 的 Decisions，改寫 Markdown 後用 `build.mjs` 排版
- AI 產出：A 1.4、B 1.5、C 1.4、D 1.5；B 新增期中實作範圍與 PRIORITY_WINDOW_SETTLEMENT，C 改為實際 API，D 依程式重畫類別圖並新增期中後設計清單；`spec-midterm-docs-sync.md`
- 人做了什麼：確認文件要依實作更新、從最新 main 開分支，並指定 Markdown、PDF、Word 都要是最新版；內容待組內確認
- 驗證：`node docs/midterm/_build/build.mjs` 結束碼 0、沒有畫圖錯誤；用 Python AST 比對 D 類別圖的函式名稱與參數；五個 Markdown 檢查為 LF。Word 沒有開啟檢查
- 問題與修正：AI 依行號改 D 時吃掉 3 個 mermaid 的結尾標記，排版回報 Lexical error 才發現；核對 diff 時發現 FR-2、FR-3 的規則漏補；AST 比對發現類別圖有 7 個函式的參數與程式不同，其中依記憶寫的參數名要修正；AI 原本寫「每個 PR 都經組員審查」，用 `gh pr list` 查 81 個已合併 PR，#1、#2 沒有審查，改掉這個說法；`frontend/openapi.json` 是舊檔，API 改以各 `router.py` 為準
- 成熟度：L3（AI 依程式與 spec 產出，人決定範圍並審查）
- 證據：`_bmad-output/implementation-artifacts/spec-midterm-docs-sync.md`

### 2026-11-11｜文件｜依 PR #82 審查意見修正期中文件 A～D

- Story／範圍：期中文件同步（PR #82），A、B、C、D 與 README
- 工具：Claude Code（Opus 5.5），沒有用子代理
- 怎麼用：我把組員的審查意見（4 項必改、4 項建議、1 項待確認）貼給 AI；AI 逐項到 `competition/disqualification.py`、`competition/service.py`、`competition/schedule.py`、各模組 `models.py`、`tournaments/router.py` 查證後再改
- AI 產出：B 的 FR-22、功能說明 4.4、場次狀態圖、MATCH outcome、FR-23 與 6 張資料表；C 的 AD-10 例外與取消資格的實際順序；D 的取消資格說明與時序圖、`advance()` 的裁判收回、改期範圍；A 的 M6 驗收條件；重新產生 4 份 PDF 與 Word
- 人做了什麼：要求依審查意見修正；M6 的意思由組內確認，AI 先寫成「50 個 Story 完成後重跑演練」
- 驗證：9 項意見都對照程式確認屬實；`node docs/midterm/_build/build.mjs` 正常結束、沒有畫圖錯誤（D 的 3 張類別圖縮放 0.55～0.62，審查者已表示可接受）；Markdown 檢查為 LF
- 問題與修正：上一輪 AI 同步文件時，把取消資格依「輪空」的舊設計描述決賽與季軍賽，沒有對照 `_plan()` 實際回傳的 `_AwardOpponent`；也依架構規則 AD-4 寫成「先改對戰表、再改報名」，沒有看 `disqualify()` 實際的呼叫順序；`priority_school_ids` 照打底稿寫成 JSONB。三者都由組員對照程式審查發現。修正時 AI 另外發現功能說明 4.4 與 C 的貳、三有同樣的錯誤，一併修正
- 成熟度：L3（組員審查指出問題，AI 查證並修正）
- 證據：PR #82 的審查意見

### 2026-11-12｜設計／圖面改善｜期中文件 B、C 的狀態圖、類別圖與模組依賴圖簡化

- Story／範圍：期中文件 B、C（分支 docs/midterm-sync）
- 工具：Claude Code（Opus 5.5）
- 怎麼用：先問「用 archify 重畫能否改善圖的線太亂」，AI 用無頭 Chrome 把 A～D 全部 37 張 Mermaid 圖依文件設定渲染出來逐張檢查，比較 archify、換 ELK 排版、拆簡內容三種方案後建議拆簡內容；使用者選定後由 AI 修改
- AI 產出：B 三張狀態圖改用複合狀態外框（含起點與終點的轉換線：報名狀態 22→17 條、賽事 15→11、場次 16→13）；B 類別圖由兩張拆成四張；C 模組依賴圖只畫相鄰層並補文字；B、C 各新增一筆版本紀錄；重新產生 B、C 的 PDF 與 Word
- 人做了什麼：決定採用拆簡方案、不採用 archify 與 ELK
- 驗證：每次修改後重新渲染並看圖確認；用 grep 程式的跨模組 import，確認「上層可呼叫下方任一模組」與附錄 AD-3 一致；建置腳本無新增警告（D 的 3 個縮放警告修改前就有）
- 問題與修正：(1) 第一版報名狀態圖用兩層巢狀外框，AI 沒預料到 Mermaid 會把在外框內提到的狀態移出內框，渲染後看圖才發現，改成單層外框。(2) 外框拉出的退回、撤回兩條線會穿過另一個節點，看起來像「撤回 → 退回」，調整宣告順序無效，改用 UML 選擇節點分岔。(3) 一度把「送出」合成一條指向外框的線，自行檢查發現會看不出送出後進入哪個狀態，恢復成三條。(4) 場次狀態圖底部兩個標籤重疊，試了 6 種寫法都無法完全消除；改成左右方向雖然不會重疊，但圖寬約 1400 px，縮進版心後字太小，使用者要求用最不明顯的方式解決，最後在這張圖加上專屬的 themeCSS，把「一方被取消資格」標籤往右下移 14 px；第一次寫的 CSS 選擇器含 `>`，被 Mermaid 的指令過濾掉而沒有生效，AI 檢查渲染後的 SVG 樣式才發現，改用不含 `>` 的選擇器
- 成熟度：L3（AI 依既有文件與 AD-3 規格修改圖面並自行渲染驗證，人做方案決策）
- 證據：docs/midterm/B-軟體需求分析文件.md 四、狀態圖與七、類別圖；docs/midterm/C-軟體設計文件.md 貳、三

### 2026-11-12｜設計／圖面改善｜使用案例圖 «include»／«extend» 標籤位置修正

- Story／範圍：期中文件 B 的使用案例圖（分支 docs/midterm-sync）
- 工具：Claude Code（Opus 5.5）
- 怎麼用：使用者說「使用案例圖好像有問題」，AI 逐張檢視 7 張圖並讀繪圖程式找原因
- AI 產出：找出 `_build/usecase.js` 把標籤固定放在箭頭中點正上方 5 px，垂直或斜向箭頭時標籤會壓在線或橢圓上（6.0、4.0、2.0）；改成沿箭頭法線方向推開到文字框不碰線；4.0 另外調整使用案例位置（排定場次時間移到抽籤正下方）
- 人做了什麼：提出問題；詢問「時間」是否該當參與者，聽完說明後決定先不改
- 驗證：重新建置後看 2.0、4.0、6.0 的輸出圖；4.0 試了 4 種排法才選定
- 問題與修正：只改標籤位置後，4.0 兩條 include 箭頭角度太接近，第二個標籤仍夾在兩線之間分不出歸屬；第一次改排法時主辦方到抽籤的線穿過新位置的橢圓，看圖後把主辦方往上移才解決
- 成熟度：L3（AI 診斷並修正繪圖程式，人提出問題並做決策）
- 證據：docs/midterm/_build/usecase.js；docs/midterm/figures/src/B-usecase-4.usecase

### 2026-11-12｜設計／圖面改善｜B 實體關聯圖拆分與去除交叉

- Story／範圍：期中文件 B 的實體關聯圖（分支 docs/midterm-diagrams）
- 工具：Claude Code（Opus 5.5）
- 怎麼用：使用者問「雞爪圖是否還是有點混亂」，AI 用無頭 Chrome 依文件設定渲染 7 張 ER 圖逐張檢查，回報 3 張亂、2 張小問題並提出方案，使用者同意後修改
- AI 產出：（四）對戰拆成對戰表結構與場次紀錄兩張；（五）爭議拆成申訴與檢舉兩張；（三）的 TEAM_MEMBER–TOURNAMENT 關聯（唯一鍵用的冗餘外鍵）改列在資料表說明；（二）（三）（四）調整關聯宣告順序；ER 圖由 7 張變 9 張，前言與版本紀錄 1.7 同步更新；重新產生 B 的 PDF
- 人做了什麼：提出問題、同意方案
- 驗證：每個候選寫法都渲染看圖，（二）（三）場次紀錄各試 2～3 種順序後選出沒有交叉的版本；建置正常結束，B 的 Word 檔因使用者正以 Word 開啟（EBUSY）未寫入
- 問題與修正：（六）通知與紀錄試了 2 種順序仍有一處交叉，AI 判斷是兩個上層實體各連兩個下層實體的結構，分層排版一定交叉一次，因此維持原樣不再嘗試
- 成熟度：L3（AI 檢查並修改圖面、自行渲染驗證，人做決策）
- 證據：docs/midterm/B-軟體需求分析文件.md 參、五

### 2026-11-12｜設計／圖面改善｜A～D 全部圖面複查與 C 部署圖交叉修正

- Story／範圍：期中文件 A～D（分支 docs/midterm-diagrams）
- 工具：Claude Code（Opus 5.5）
- 怎麼用：使用者要求檢查 A～D 還有沒有沒優化的圖；AI 渲染 41 張 Mermaid 圖、7 張使用案例圖與 2 張泳道圖拼成總覽圖逐張看，對字可能太小的圖再用 PyMuPDF 把 PDF 頁面轉成圖片確認
- AI 產出：回報只剩三處小問題（D 三張類別圖縮放 0.55～0.62、C 部署圖一處交叉、B 泳道圖 2 一條線沿泳道交界）並建議只修 C；把 `be --> up` 移到 `be --> db` 前面消除交叉；C 新增版本紀錄 1.6；重新產生 B、C 的 PDF 與 Word（B 的 Word 上一輪因檔案被開啟沒寫入，這次補上）
- 人做了什麼：同意只修 C 部署圖，關閉 Word 讓建置能寫入
- 驗證：C 部署圖試 3 種寫法渲染確認都沒有交叉，選改動最小的一種；從 PDF 轉出 C 第 3 頁確認
- 問題與修正：AI 第一次用 Mermaid 預設設定渲染甘特圖，圖寬 1745 px，誤以為縮進版面後字會太小；改看實際 PDF 才發現建置腳本另有甘特圖設定、PDF 裡字很清楚，沒有列為問題
- 成熟度：L3（AI 檢查並修改、自行驗證，人做決策）
- 證據：docs/midterm/C-軟體設計文件.md 貳、一

### 2026-11-12｜需求／審查｜比對組員的使用案例圖修訂版（PR #84）並套用到 B

- Story／範圍：期中文件 B 參、一使用案例圖（分支 docs/usecase-apply）
- 工具：Claude Code（Opus 5.5）
- 怎麼用：組員 sususu0804 開 PR #84 提出使用案例圖修訂版，請組長比對。AI 逐行比對兩版原始檔、看修訂版的圖，並對照 B 的 FR-9、14、17、18、19、27、31、37、39 與名詞表，逐項判斷修改理由是否成立；整理意見讓我在 PR 留言，組員 OG-Matcha 也審查後，依組內結論把修改套回原本的 B
- AI 產出：PR 留言草稿兩版；套用時以 `usecase-v2.js` 取代 `_build/usecase.js`（多了功能群框語法、連線接到橢圓朝向參與者的一端），換上 7 張分圖與新增的整體圖原始檔；4.0 依討論把「抽籤 «include» 截止補位」改成「截止補位 «extend» 抽籤」，並在說明文字補上僅校園賽與自動抽籤的順序；B 參、一換成修訂版的圖例與說明；壹、二使用者類型「觀眾」改「訪客」、名詞定義新增「訪客／觀眾」；兩處講權限的句子同步改成「訪客」；版本紀錄 1.8；重新產生 B 的 10 張圖、PDF 與 Word
- 人做了什麼：決定採用哪些修改、在 PR 留言並選定三層編號；修訂內容主要來自 sususu0804 的 PR #84，4.0 改 «extend» 與編號方式採納 OG-Matcha 的審查
- 驗證：每項修改都對照 FR 原文；重新建置後逐張看 8 張使用案例圖；不採用 `build-v2.mjs`（與 build.mjs 只差在只排修訂版文件）；編輯過的檔案確認為 LF
- 問題與修正：AI 第一次比對時以為原版原始檔在 B 的 Markdown 裡，抽出空內容導致 diff 全部顯示為新增，發現後改從 `figures/src/` 讀；初審時 AI 判斷「抽籤 «include» 截止補位」不正確，OG-Matcha 起初認為正確，後來查程式 `close_registration` 只在校園賽做截止補位而改為同意；AI 也一度建議整體圖不要放、維持「觀眾」，組員修正整體圖並補上名詞定義後改為採用；修訂版 4.0 的說明文字仍寫「包含截止補位」，套用時一併改掉
- 成熟度：L3（AI 比對並套用修改，組員與我做決策）
- 證據：PR #84 的審查留言；docs/midterm/B-軟體需求分析文件.md 參、一

### 2026-11-13｜需求／審查｜核對 Fable 5.2 對 B 的 30 項審查並修正

- Story／範圍：期中文件 B 全文與圖面（分支 docs/b-review-fixes）
- 工具：Claude Code（Opus 5.5 核對與修改）；Fable 5.2（另開對話審查 B）
- 怎麼用：AI 寫一段省 token 的審查提示，我交給 Fable 5.2 審查 B 的文字與圖，Fable 回報 30 項問題；AI 逐項對照 B 的原文，有疑問的查程式（`disqualification.py`、`registration/service.py` 的狀態轉換表、`disputes/models.py`、`tournaments/models.py`、`identity/router.py` 的 `PUBLIC_WRITE_ROUTES`），判定 24 項要修、6 項不修
- AI 產出：申訴次數以 FR-30 為準（功能說明、Use Case（三）、類別圖多重性 0..*）；輪空的定義刪掉「取消資格後無人遞補」，改為準決賽敗隊頂替進決賽後的季軍賽；3.0「送出報名 «include» 判定報名結果」改名改號；6.0 取消資格改為由對戰表頂替與候補遞補 «extend»；4.0 補上優先期分配 «extend» 抽籤；報名狀態圖標籤改「名單解鎖」；ER 圖段位改一到多、出賽拆成 A 隊與 B 隊；類別圖補 TournamentReferee 屬性；泳道圖 2 補重新比賽回到報到的箭頭；退回通知對象、改期限制、訪客權限、BO 數與用詞統一；版本紀錄 1.9；重新產生 B 的 PDF 與 Word
- 人做了什麼：決定交給 Fable 審查並同意修改清單
- 驗證：每項修改先以字串比對次數確認位置唯一再替換；重新建置後看 3.0、4.0、6.0 使用案例圖與泳道圖 2，並從 PDF 轉出 ER 圖與類別圖頁面確認
- 問題與修正：Fable 的 30 項裡有 6 項 AI 判定不成立或不值得改（例如 13 隊 13 場次其實正確，第一輪輪空不建立場次）；FR-22「期中版」字樣要看期末規劃，沒有改。AI 第一次重畫 4.0 時新增的橢圓壓到圖框標題、泳道圖 2 的「維持或更正」標籤壓到方框，看圖後調整列位置並刪掉多餘標籤；泳道圖 2 的報到步驟漏改「開賽前」，看圖時才發現補上
- 成熟度：L3（另一個模型審查、AI 核對並修改，人做決策）
- 證據：docs/midterm/B-軟體需求分析文件.md 版本紀錄 1.9

### 2026-11-13｜需求／一致性修正｜修正 issue #88：A～D 與 B 1.9 不一致

- Story／範圍：期中文件 A、B、C、D（issue #88，分支 docs/issue-88-sync）
- 工具：Claude Code（Opus 5.5）＋ se-course-docs
- 怎麼用：請 AI 依組員開的 issue #88 修好並開 PR；AI 讀 issue 列出的位置，再用 grep 在四份文件找同一用詞的其他出處
- AI 產出：A 的使用者身分改為依權限的六種（含訪客）並說明觀眾與訪客的區別、責任矩陣同步、報到改為「場次預定開始前 30 分鐘」（A 1.5）；C 參、二的輪空來源刪掉取消資格、補上季軍賽輪空並說明取消資格的處理（C 1.8）；B 三處「退賽後無人遞補」標示期中後（B 1.10）；D 版本紀錄註明已對照 B 1.8、1.9（D 1.6）；重新產生四份 PDF 與 Word
- 人做了什麼：交代任務，審查 PR
- 驗證：每處替換先以字串出現次數確認位置；對照 `disqualification.py` 的說法（issue 已附）與 D 第 652 行；排版程式執行無錯誤，只有 D 既有的三張類別圖縮放警告
- 問題與修正：issue 只列出 B 的輪空定義與 4.3 兩處，AI 替換時的次數檢查發現 B 的場次狀態圖說明還有第三處，一併標示；AI 第一次寫 C 的版本紀錄時把晉級填位的章節寫成參、一，查章節標題後改成參、二；沒有另外跑 se-spec-review
- 成熟度：L3（AI 依 issue 與既有文件修改，人審查 PR）
- 證據：issue #88；docs/midterm 的 A 1.5、B 1.10、C 1.8、D 1.6 版本紀錄

### 2026-11-15｜需求／一致性修正｜依 PR #89 審查留言修正期中文件 B、C、D

- Story／範圍：期中文件（PR #89，issue #88 的後續）
- 工具：Claude Code（Opus 5.5）＋ se-course-docs skill、排版程式 `docs/midterm/_build/build.mjs`
- 怎麼用：讀 PR #89 兩位組員的審查留言，AI 先對照程式確認 6 個中度問題，再修改 Markdown 並重新產生 PDF 與 Word
- AI 產出：B 1.11、C 1.9、D 1.7——輪空來源補上「準決賽以取消資格或輪空定勝負時季軍賽少了敗隊」（B 名詞定義、4.3、場次狀態圖說明、FR-21，C 參、二改用審查者給的句子）；賽事狀態圖改為提前抽籤由開放報名直接轉賽程已公布；BO 數改為賽事設定的 BO（B 6 處、D 2 處）；三張循序圖的通知步驟標示期中後；C 的 AD-14 改為四種輪詢（補 S12 每 60 秒）、加鎖改為鎖整個對戰表的場次（內文與循序圖）
- 人做了什麼：組員審查並對照程式列出問題、決定 1～6 在本 PR 改、低度問題期末處理；人關閉開著的 Word 檔讓排版程式重新產生
- 驗證：對照 `competition/progression.py` 的 `_HAS_LOSER`、`competition/service.py` 抽籤直接轉 PUBLISHED 與 `lock_bracket_matches`、`tournaments/service.py` 的 `data.bo`、`next-match-queries.ts` 的 60 秒、`notifications/service.py` 只處理驗證與重設密碼信；排版程式產生 B 89 頁、C 28 頁、D 33 頁，無錯誤（D 三張類別圖縮放 0.55～0.62 的警告為原有）
- 問題與修正：上一版（issue #88）AI 照組員的敘述把「取消資格不會產生輪空」寫進 B、C，沒有對照程式，漏了準決賽以取消資格定勝負時季軍賽輪空的情況，由另一位組員在 PR 審查時對照 `progression.py` 與測試發現；本次也發現 BO 的最小每輪間隔在 B 的資料表與 D 的設計重點還有兩處同樣的寫法（審查只列了 B 第 311、1528 行），一併修正；第一次產生時 B 的 Word 檔被 Word 開著（EBUSY），請人關閉後重新產生
- 成熟度：L3（AI 依審查意見與程式修改文件，人審查 PR 並決定範圍）
- 證據：PR #89；docs/midterm 的 B 1.11、C 1.9、D 1.7 版本紀錄

### 2026-11-19｜程式／程式生成與 refactor｜清理 deferred-work 的 8 項

- Story／範圍：deferred-work 中不需他人決定的項目（spec-deferred-cleanup，PR 尚未建立）
- 工具：Claude Code（Sonnet 5.5）＋ bmad-build、Explore 子代理（調查）、general-purpose 子代理（實作）
- 怎麼用：先請 AI 盤點 deferred-work.md 的 220 行並分類，我選「只做能獨立完成的」並決定 email 非 ASCII 回 422；bmad-build 先調查寫 spec，我核准後由子代理實作
- AI 產出：`core/errors.py` 新增 `RequestValidationError` handler（約 40 個內建錯誤代碼對應繁中）、`_validate_email` 擋非 ASCII、`compose.yml` worker 加 `restart`、`test_reset_verify_concurrency.py`、`main-wiring.test.tsx`、兩個連點測試、`support/drawn.ts` 與走真 API 的觀眾 e2e、`test_migrations.py` 開 `compare_server_default`；deferred-work.md 刪除 10 筆
- 人做了什麼：決定範圍（9 項放同一個 PR、分支 `story/deferred-cleanup`）、決定 worker 只補 restart、home e2e 不做、觀眾 e2e 要補、核准 spec；要求跑完整測試
- 驗證：後端 pytest 通過（覆蓋率 97%，通過總數未抓到）、lint 通過；前端單元 1025 項、typecheck、biome 通過；`tournament.spec.ts` 12 項通過（32.2 分鐘）；子代理自述臨時破壞程式碼確認新測試會失敗（未獨立重跑）；完整 e2e 因系統記憶體不足被停止，`spectator.spec.ts` 只有子代理自報 6 項通過
- 問題與修正：deferred-work 有三筆內容已過時，AI 靠調查才發現——首頁已沒有「後端狀態：正常」元件、worker 的 rollback 保護 `_run_item` 早已存在、觀眾 e2e 的 `test.fixme` 已被假資料版取代；因此縮小範圍並先問我。子代理少刪一筆殘留的 `test.fixme` 條目、刪除時吃掉一個空行，由我讀 diff 發現後補修；我在 spec 寫刪除筆數時多算一筆（11），核對 diff 後改為 10
- 成熟度：L4（調查、spec、實作、diff 核對與多層測試的固定流程，人在範圍與 spec 兩個 checkpoint 決策；完整 e2e 未跑完，所以不算完整驗證）
- 證據：`_bmad-output/implementation-artifacts/spec-deferred-cleanup.md`、分支 `story/deferred-cleanup`

### 2026-11-20｜程式／程式審查修正｜PR #94 審查後修正兩個問題

- Story／範圍：清理 deferred-work（PR #94 的審查留言）
- 工具：Claude Code（Sonnet 5.5）
- 怎麼用：讀組員的審查留言，先逐點實測驗證，成立的才修；改完重跑後端完整測試
- AI 產出：自訂 type `url_too_long` 改名為 `livestream_url_too_long`，並新增「自訂 type 不得和 Pydantic 內建代碼同名」的測試；email 改檢查整個地址 `isascii()`，三個端點各補中文網域案例；還原 deferred-work 的 migration 那筆後半段；統一 spec 與 PR 的筆數
- 人做了什麼：組員 D 做審查並指出兩個必修與兩個 nit
- 驗證：先實測確認 `url_too_long` 撞名（全專案唯一一個）、`a@例子.com` 會通過；把改名還原後，新測試確實失敗並指出 `url_too_long`；後端完整測試 2430 項通過、mypy／ty／ruff 通過
- 問題與修正：上一輪 AI 把非 ASCII 檢查只做在 @ 前面，沒有想到中文網域一樣寄不出去；handler 依 type 翻譯時沒有檢查自訂 type 是否與內建代碼重名，兩點都由審查者實測發現，AI 與測試都沒有擋下；AI 在 PR 說明寫「登入會變 422」，審查者對照程式指出登入沒有用 `EmailField`；deferred 的 migration 那筆被整筆刪掉，漏了資料升級測試的後半句；spec、PR 標題與 commit 的筆數（8、9、10）不一致
- 成熟度：L3（AI 依審查意見修正，人審查並決定要修的範圍）
- 證據：PR #94；`_bmad-output/implementation-artifacts/spec-deferred-cleanup.md`
### 2026-11-18｜設計／圖對照程式標註｜B、C、D 其餘的圖全部標出對應的程式

- Story／範圍：期中文件 B、C、D（分支 docs/figures-code-annotate；承接 PR #91 只標了部分圖的缺口）
- 工具：Claude Code（Sonnet 5.5）＋ se-course-docs skill、排版程式 `docs/midterm/_build/build.mjs`
- 怎麼用：給 AI 一張已標好函式的報名狀態圖當範例，要求 A～D 所有圖都照這個樣子對照程式；AI 先逐張盤點哪些圖沒標，再讀 `models.py`、各模組 `service.py`、`router.py`、`worker/jobs.py` 找出對應的檔案與函式，用腳本與手改補上
- AI 產出：B 1.13——場次狀態圖 11 個轉換標函式並加註解框、ERD 9 張圖的實體標 models.py、使用案例圖 7 張共 64 個使用案例標函式（期中後的標 Story 編號）、類別圖 4 張標檔案、循序圖 2 張拆成 Router 與 Service 並標 API 路徑；C 1.11——4 張圖；D 1.9——架構圖、13 張類別圖的類別標檔案、取消資格循序圖；`usecase.js` 新增 `<br>` 換行；重新產生 PDF 與 Word
- 人做了什麼：指定範例與範圍、要求對照程式碼
- 驗證：函式名稱以 grep 對照程式（例如 `file_appeal`、`resolve_appeals`、`replay_match`、`confirm_walkover`、`auto_confirm_expired`）；排版程式無錯誤，使用案例圖逐張檢視；B 重新產生後 86 頁
- 問題與修正：AI 用腳本取代 B 的兩張循序圖時，標題「裁判登錄比分與送出系列結果」在文件裡出現兩次（使用案例規格也有），腳本取到第一個位置，一次刪掉約 900 行；以 `git diff --stat` 看到 952 行刪除、排版程式回報 B 只剩 53 頁（原本 89 頁）才發現，從 `main` 還原 B 後重做所有修改並限定在「八、循序圖」之後尋找；另外 ERD 實體標籤加上檔名後，多張圖縮放低於 0.62，改成兩行標籤仍未全部解決，B 與 C、D 仍有縮放警告（原有的警告另計）
- 成熟度：L3（AI 依範例與程式碼修改文件，人指定範圍並審查）
- 證據：docs/midterm 的 B 1.13、C 1.11、D 1.9 版本紀錄

### 2026-11-19｜設計／依審查留言修正圖與程式標註｜PR #92 審查 11 點

- Story／範圍：期中文件 B、C、D 與 `_build/usecase.js`（PR #92 的審查留言）
- 工具：Claude Code（Sonnet 5.5）＋ se-course-docs skill、排版程式 `docs/midterm/_build/build.mjs`
- 怎麼用：讀組員貼在 PR #92 的審查留言（11 點），AI 先對照程式確認每一點（`advance()`、`auto_confirm_expired()`、`submit_registration()`、`worker/__init__.py`、`appeals.py`），再修改文件與排版程式並重新產生
- AI 產出：B 1.15、C 1.12、D 1.11——輪空標註、兩張循序圖與申訴循序圖的順序與歸屬、commit 位置、使用案例圖漏標的函式與期中後標示、期中後實體附 Story 編號；D 以程式的型別註記為 44 個欄位標上可為空的「?」；`usecase.js` 函式名稱不再逐字斷行、行數多時自動加大列高、關聯標籤改在橢圓之上繪製
- 人做了什麼：轉達審查留言、決定全部在本 PR 修正
- 驗證：逐點對照程式；重新產生後逐張檢視使用案例圖 1、3、4、6、7 確認沒有斷字、重疊或被遮住的標籤；排版程式無錯誤
- 問題與修正：上一輪 AI 把輪空標成 `confirm_walkover()`、把申訴期滿的加鎖順序寫成先鎖整個對戰表，都沒有逐行讀 `advance()` 與 `auto_confirm_expired()`，由審查者對照程式發現；AI 修標籤位置時第一版把標籤移到橢圓上方遠離箭頭，檢視圖片才發現更難讀，改成維持在箭頭旁、最後繪製並加白邊；`auto_confirm_expired()` 實際是先鎖賽事與本場、確認時 `advance()` 才鎖整個對戰表，與 AD-6「連鎖流程不能先鎖本場」的敘述不同，文件已改成程式的實際做法，是否要改程式留給組內決定
- 成熟度：L3（AI 依審查意見與程式修改文件，人決定範圍）
- 證據：PR #92 審查留言；docs/midterm 的 B 1.15、C 1.12、D 1.11 版本紀錄

### 2026-11-20｜專案管理與流程／期末分工｜把 15 個期中擱置 Story 分給四人

- Story／範圍：期中擱置的 15 個 Story（1.6、2.3、2.5、2.6、2.8、3.7～3.11、4.2、4.5、4.7、5.7、6.3）
- 工具：Claude Code（Sonnet 5.5）
- 怎麼用：請 AI 讀 CONTRIBUTING 6.1 的模組歸屬、sprint-status 與 epics.md 各 Story 的行數、驗收條件數與相依，提出分工草案；我確認後請它寫進 CONTRIBUTING 與 sprint-status
- AI 產出：CONTRIBUTING 第 7 節（分工表、四批做的順序、4 組相依、做的時候的規則）；sprint-status 15 個 Story 的標記由「擱置（期中後）」改為「負責：X（期末）」
- 人做了什麼：確認依模組歸屬分、核准草案、決定開 PR；組員尚未看過，需在 PR 審查時確認
- 驗證：sprint-status 以程式比對 15 個 Story 的負責人與草案一致、擱置標記清空；`git diff --check` 無輸出；沒有 CRLF；未驗證 YAML 解析（環境沒有 pyyaml），只改註解
- 問題與修正：AI 第一次用鍵名前 3 個字元比對，漏掉 3-10 與 3-11 兩個 Story（更新數 13 而不是 15），在核對更新數時發現並補上；分工是依模組與行數的推論，2.8、3.9 給 A、D 負擔較輕等是 AI 的判斷，未與組員討論
- 成熟度：L3（AI 依既有分工與文件產出草案，人決定並審查）
- 證據：分支 `docs/final-assignment`；CONTRIBUTING 第 7 節
### 2026-11-20｜專案管理與流程／改善 AI 工作流程｜讓 bmad-build 讀得到期末規則（epics.md 與 epic context）

- Story／範圍：epics.md〈期中範圍〉與 epic-1～7-context.md
- 工具：Claude Code（Sonnet 5.5）
- 怎麼用：讀 PR #96 的審查留言，核對 `bmad-build` 讀的是 epics.md 與 epic context、而不是 CONTRIBUTING，確認審查者說的缺口成立後修正
- AI 產出：epics.md〈期中範圍〉開頭加一段「期中已結束，期末以原版驗收條件為準」；7 份 epic context 各加一行同義說明，15 個「期中擱置」Story 標成「期中擱置，期末要做」
- 人做了什麼：組員 D 在審查中指出缺口；我決定另開 PR 處理
- 驗證：改後以 workflow 的規則（`git log` 比對 context 與 planning artifacts 的最後 commit）確認 context 不會被判成過期；沒有 CRLF；`git diff --check` 無輸出
- 問題與修正：AI 上一輪把「期末改依完整驗收條件」只寫進 CONTRIBUTING 第 7.3 節，沒有想到 `bmad-build` 讀的是 epics.md 與 epic context，AI 照做會把期末的 Story 做小，由審查者指出；這次是就地修改 context，不是用編譯指示整份重產，讀不到的新規則因此靠人工維持一致
- 成熟度：L5（修正的是 AI 工作流程讀不到規則的問題，審查者發現缺口後補上，並用 context 過期判斷規則驗證）
- 證據：分支 `docs/epic-context-final`；PR #96 的審查留言

### 2026-11-21｜需求／Story spec｜Story 1.6 通知中心

- Story／範圍：1.6（分支 `story/1-6-notification-center`）
- 工具：Claude Code（Opus 5.5）＋ bmad-build-auto，GitHub Actions 執行
- 怎麼用：flow-bot 以 bmad-build-auto 讀 epic-1-context、epics.md Story 1.6 原版驗收條件、PRD FR-37 通知對象表與架構 D-6，盤點 18 種已發出的事件與各模組可用的公開查詢函式後寫 spec
- AI 產出：`spec-1-6-notification-center.md`：I/O 矩陣 13 列、6 條 AC、14 列收件規則表（事件 → 收件人 → link）、9 條 Decisions（範圍包含登錄期中事件、Notification 加 `body`、別人的通知回 404、未讀數增加時刷新身分清單等）
- 人做了什麼：無人值守執行；Decisions 由 AI 依推薦做法選定，列在 PR「給審查者」等組員提出異議
- 驗證：spec 通過 READY FOR DEVELOPMENT 自檢；epic context 依 git 規則判斷未過期，沒有重新產生
- 問題與修正：spec 的 Verification 寫前端單元測試用 `bun run test`，實際上那是 Playwright，單元測試是 `test:unit`；實作代理照 CI 設定跑時發現
- 成熟度：L4（AI 依固定流程讀需求來源、產出 spec，再交給實作代理與自動驗證）
- 證據：commit f1aefb9、d35c507；`_bmad-output/implementation-artifacts/spec-1-6-notification-center.md`

### 2026-11-21｜程式／程式生成｜Story 1.6 通知登錄機制、收件規則與通知中心

- Story／範圍：1.6（分支 `story/1-6-notification-center`）
- 工具：Claude Code（Opus 5.5）＋ bmad-build-auto，GitHub Actions 執行
- 怎麼用：bmad-build-auto step-03 交給一個沒有對話脈絡的實作代理，只依 spec 實作；完成後由主流程讀 diff、重跑 CI 檢查並對照 I/O 矩陣
- AI 產出：後端 `notification` 表與遷移 `d1f3a5c7e9b2`、`registry.py`（登錄機制）、`rules.py`（15 種事件的收件規則）、`dispatch_event` 分派與去重、3 支通知 API；identity 新增 2 個公開函式、disputes 新增 `get_report_parties`；前端頂欄鈴鐺（30 秒輪詢、99+、Popover 8 則）、S14 `/notifications`、相對時間與 `10/18（六）19:00` 格式
- 人做了什麼：無人值守執行；主流程審 diff 時決定保留 deferred-work 既有項目、把實作中的決定補進 spec Decisions
- 驗證：後端 `scripts/test.sh` 2531 個測試 exit 0、`scripts/lint.sh` 全過；前端 build、typecheck、biome 全過；`generate-client.sh` 後 client 無差異；Alembic 單一 head
- 問題與修正：實作代理刪掉了 deferred-work.md 裡 1.5 的既有項目（理由是本 Story 已補上斷言），違反「既有項目維持原樣」的規則；主流程讀 diff 時發現並還原，在 Decisions 註明已處理、留給人刪除。另外代理為了不跨模組 import `competition/forfeit_job.py`，在 notifications 另定義同名 `MatchForfeited` 事件類別，這是 spec 沒寫的做法，已補進 Decisions 讓 D 審查
- 成熟度：L4（spec → 實作代理 → 主流程審 diff 與自動驗證，人只在 PR 決策）
- 證據：commit 3808723、d35c507

### 2026-11-21｜測試／測試個案產生｜Story 1.6 分派、收件規則、通知 API 與端對端測試

- Story／範圍：1.6（分支 `story/1-6-notification-center`）
- 工具：Claude Code（Opus 5.5）＋ bmad-build-auto，GitHub Actions 執行
- 怎麼用：實作代理依 I/O 矩陣寫後端與前端測試；主流程逐列對照矩陣確認每列都有通過的測試，再在既有 UJ-1 端對端測試加上「核准後在鈴鐺收到通知、點擊導向主辦方後台、S14 列表」一步
- AI 產出：`test_dispatch.py`（12 個，用測試專用事件類型）、`test_rules.py`（15 個，以真實流程建資料驗證收件人與 link）、`test_notification_api.py`（11 個測試函式，含參數化）；前端 `notifications.test.tsx` 16 個；改寫 1.8 的 worker 測試為「申請人各收到一封、重跑不重寄」；e2e `identity.spec.ts` 新增一步並截圖
- 人做了什麼：無人值守執行
- 驗證：notifications 與 1.8 審核測試 105 個通過；前端單元測試 74 個檔、1060 個通過；Playwright `identity.spec.ts` desktop 與 mobile-375 共 2 個通過，375 px 沒有橫向捲軸
- 問題與修正：1.8 的 `test_worker_marks_review_events_processed_without_sending_email` 斷言期中「審核事件不寄信」，與本 Story 衝突而失敗（全套 2530 個中 1 個失敗）；實作代理判斷是預期中的行為改變，改寫成檢查新行為，而不是刪測試
- 成熟度：L4（依矩陣產生測試，主流程逐列稽核並跑端對端測試）
- 證據：commit 3808723、346478f；`backend/tests/notifications/`、`frontend/tests/unit/notifications.test.tsx`、`frontend/tests/e2e/identity.spec.ts`

### 2026-11-21｜需求／Story spec｜Story 4.7 對戰樹隊伍搜尋與晉級路徑

- Story／範圍：4.7（分支 `story/4-7-bracket-team-search`）
- 工具：Claude Code（Opus 5.5）＋ bmad-build-auto，GitHub Actions 執行
- 怎麼用：flow-bot 以 bmad-build-auto 讀 epic-4-context、4.6 spec、epics.md Story 4.7 原版驗收條件與 EXPERIENCE.md／DESIGN.md 的隊伍搜尋、示意稿 `key-s3-bracket.html` 寫 spec
- AI 產出：`spec-4-7-bracket-team-search.md`：I/O 矩陣 10 列、4 條 AC、9 個任務、9 條 Decisions（搜尋列蓋過頂欄而不改共用 `TopBar`、桌機也固定、一次只高亮一隊、虛線待定列的判定、最遠輪次的定義等）
- 人做了什麼：無人值守執行；Decisions 由 AI 依推薦做法選定，列在 PR「給審查者」等組員提出異議
- 驗證：spec 通過 READY FOR DEVELOPMENT 自檢；實作後 I/O 矩陣 10 列逐列對照，都有通過的測試
- 問題與修正：spec 的手動檢查寫搜「Hydra」，但 32 隊假資料裡清大 Hydra 第一輪就落敗，看不到虛線待定列；實作代理截圖時發現，改用中興 Titan，並補進 Decisions
- 成熟度：L4（AI 依固定流程讀需求來源、產出 spec，再交給實作代理與自動驗證）
- 證據：commit f734988；`_bmad-output/implementation-artifacts/spec-4-7-bracket-team-search.md`

### 2026-11-21｜程式／程式生成｜Story 4.7 隊伍搜尋、晉級路徑高亮與固定搜尋列

- Story／範圍：4.7（分支 `story/4-7-bracket-team-search`）
- 工具：Claude Code（Opus 5.5）＋ bmad-build-auto，GitHub Actions 執行
- 怎麼用：bmad-build-auto step-03 交給一個沒有對話脈絡的實作代理，只依 spec 實作；完成後主流程讀 diff、重跑 CI 的全部檢查
- AI 產出：純前端。新增 `bracket-search.ts`（`searchBracketTeams`、`bracketTeamPath`）、`BracketTeamSearch.tsx`（搜尋框與 `BracketExplorer`）；`BracketTree` 多 3 個選用 prop、欄頭移出橫向捲動容器並同步位移、畫高亮與虛線連接線、換隊時自動橫向捲動；`BracketMatchCard` 命中列與虛線列樣式；`bracket-layout.ts` 匯出單邊連接線產生函式
- 人做了什麼：無人值守執行；主流程審 diff 時把實作中的兩個決定（`className` 移到最外層、手動檢查改搜 Titan）補進 spec Decisions
- 驗證：前端 build、typecheck、biome（314 個檔）全過；後端 `scripts/test.sh` 2531 passed、`scripts/lint.sh` 全過；`generate-client.sh` 後 client 無差異；Alembic 單一 head
- 問題與修正：無（主流程讀 diff 沒有發現要退回的問題；375 px 截圖可見搜尋列兩側頁面內距處仍露出頂欄邊緣，列在 PR 給審查者判斷）
- 成熟度：L4（spec → 實作代理 → 主流程審 diff 與自動驗證，人只在 PR 決策）
- 證據：commit 0d10dbc

### 2026-11-21｜測試／測試個案產生｜Story 4.7 搜尋與路徑的單元測試及端對端測試

- Story／範圍：4.7（分支 `story/4-7-bracket-team-search`）
- 工具：Claude Code（Opus 5.5）＋ bmad-build-auto，GitHub Actions 執行
- 怎麼用：實作代理依 I/O 矩陣寫單元與端對端測試；主流程逐列對照矩陣確認涵蓋，並在 e2e 加上截圖供 PR artifact
- AI 產出：`bracket-search.test.ts` 18 個、`bracket-team-search.test.tsx` 15 個（含 `bracketScrollLeftForRound`）、`tournament-bracket-page.test.tsx` 新增 2 個（網址不變、未抽籤沒有搜尋框）；e2e `bracket-search.spec.ts` 1 個測試 5 個步驟，desktop 與 mobile-375 各 3 張截圖
- 人做了什麼：無人值守執行
- 驗證：前端單元測試 76 個檔、1093 個通過；Playwright `bracket-search.spec.ts`＋`spectator.spec.ts` desktop 與 mobile-375 共 8 個通過（含 4.6 的 S3→S4 流程），375 px 沒有橫向捲軸
- 問題與修正：無
- 成熟度：L4（依矩陣產生測試，主流程逐列稽核並跑端對端測試）
- 證據：`frontend/tests/unit/bracket-search.test.ts`、`frontend/tests/unit/bracket-team-search.test.tsx`、`frontend/tests/e2e/bracket-search.spec.ts`

### 2026-11-21｜測試／程式審查｜Story 4.7 對戰樹隊伍搜尋：處理審查意見

- Story／範圍：4.7（PR #101）
- 工具：Claude Code（Opus 5.5）＋ bmad-build-auto，GitHub Actions 執行
- 怎麼用：flow-bot 讀 D 黃鉅燊在 PR 的 2 個 thread 與核准留言（4 條不擋合併的建議），逐條到程式碼驗證後修正、補測試、回覆
- AI 產出：改 3 個檔（`BracketTree.tsx` 固定列底色用 box-shadow＋clip-path 延伸滿版、`bracket-search.ts` 比對改 NFKC＋去空白、`BracketTeamSearch.tsx` 報讀目前隊伍）；新增單元測試 5 個（全形／空白比對、空白字元 U+3000、forfeit、double_forfeit、disqualified）、擴充 2 個既有測試的斷言，e2e 加頂端兩側像素比對；spec Decisions 新增 3 條
- 人做了什麼：D 審查並指出問題；這輪無人值守執行
- 驗證：前端單元測試 76 個檔、1098 個通過；typecheck、biome、build 通過；Playwright `@story-4.7` desktop 與 mobile-375 共 2 個通過。另外把底色修正暫時拿掉重跑 e2e，兩個專案都在「左側不應露出頂欄」失敗，確認新斷言抓得到原本的問題
- 問題與修正：審查者抓到 AI 上一輪的 3 個問題：(1) sticky 搜尋列只有 `main` 內容區寬，375 px 往下捲時左右各露出 16 px 頂欄，原 e2e 只用 `elementFromPoint` 檢查畫面正中間一點所以沒抓到；而且 box-shadow 不參與 hit test，新的檢查改成比對截圖像素。審查者建議用負邊距，但負邊距補不了寬螢幕超出 `max-w-content-max` 的部分，改用 box-shadow 延伸。(2) 比對只去前後空白，全形「ｔｉｔａｎ」與「清大Hydra」都找不到。(3) 切換上一隊／下一隊時 `role=status` 不變，報讀軟體不知道跳到哪一隊。另外 AI 補 disqualified 測試時第一次沒指定 `scenario: "finished"`（假資料預設是待開打），測試失敗後修正
- 成熟度：L4（組員審查找出問題，AI 驗證後修正並以單元測試與 e2e 驗證，並反向確認 e2e 抓得到原問題）
- 證據：PR #101、commit eca0317、`_bmad-output/implementation-artifacts/spec-4-7-bracket-team-search.md`
### 2026-11-21｜需求／Story spec｜Story 2.8 主辦方查閱操作紀錄

- Story／範圍：2.8（分支 `story/2-8-organizer-audit-log`）
- 工具：Claude Code（Opus 5.5）＋ bmad-build-auto，GitHub Actions 執行
- 怎麼用：flow-bot 以 bmad-build-auto 讀 epic-2-context、epics.md Story 2.8 原版驗收條件、UX 的 S34 與 Data table 規格，盤點 `core/audit.py`、目前所有寫進操作紀錄的動作代碼與既有分頁 API 格式後寫 spec
- AI 產出：`spec-2-8-organizer-audit-log.md`：I/O 矩陣 13 列、8 個任務、8 條 Decisions（由新到舊、伺服器端分頁沿用 `OrganizerApplicationPage` 格式、system 操作者由前端顯示「系統自動」、時間到秒、變更內容只列差異欄位、欄位名稱與 id 不翻譯等）
- 人做了什麼：無人值守執行；Decisions 由 AI 依推薦做法選定，列在 PR「給審查者」等組員提出異議
- 驗證：spec 通過 READY FOR DEVELOPMENT 自檢；epic context 依 git 規則判斷未過期（`7fc4a57` 之後沒有 commit 動到 planning artifacts），沒有重新產生
- 問題與修正：spec 的 Code Map 寫 e2e 建立賽事的函式在 `tournament.spec.ts`，實際上在 `support/drill.ts`；實作代理寫 e2e 時發現，已記在 spec Implementation Notes
- 成熟度：L4（AI 依固定流程讀需求來源、產出 spec，再交給實作代理與自動驗證）
- 證據：commit 5caac65；`_bmad-output/implementation-artifacts/spec-2-8-organizer-audit-log.md`

### 2026-11-21｜程式／程式生成｜Story 2.8 操作紀錄 API 與 S34 頁面

- Story／範圍：2.8（分支 `story/2-8-organizer-audit-log`）
- 工具：Claude Code（Opus 5.5）＋ bmad-build-auto，GitHub Actions 執行
- 怎麼用：bmad-build-auto step-03 交給一個沒有對話脈絡的實作代理，只依 spec 實作；完成後由主流程讀 diff、重跑 CI 檢查並對照 I/O 矩陣
- AI 產出：tournaments 新增 `AuditLogEntry`、`AuditLogPage`、公開函式 `list_audit_log` 與 `GET /organizer/tournaments/{id}/audit-log`；前端 `audit-log.ts`（30 個動作的繁中對照、台北時間到秒、變更差異計算）、`AuditLogPage.tsx`、路由 `audit-log.tsx`、側欄「操作紀錄」；重新產生 API client；contracts 與 deferred-work 各補項目
- 人做了什麼：無人值守執行；主流程審 diff 時把實作中的決定（各模組自定 `PAGE_SIZE`、查不到名稱顯示「未知帳號」、動作用詞待組員確認）補進 spec Decisions
- 驗證：後端 `scripts/lint.sh` 全過；前端 build、typecheck、`biome check`（314 個檔）全過；`generate-client.sh` 後 client 無差異；Alembic 單一 head；沒有新增遷移
- 問題與修正：主流程看 e2e 截圖時發現側欄「總覽」與「操作紀錄」同時顯示為目前頁面；查到是共用 `BackofficeLayout` 以前綴比對 active 的既有問題，不在本 Story 範圍，記在 spec Implementation Notes 與 PR 說明
- 成熟度：L4（spec → 實作代理 → 主流程審 diff 與自動驗證，人只在 PR 決策）
- 證據：commit 05debf2

### 2026-11-21｜測試／測試個案產生｜Story 2.8 操作紀錄 API、S34 畫面與端對端測試

- Story／範圍：2.8（分支 `story/2-8-organizer-audit-log`）
- 工具：Claude Code（Opus 5.5）＋ bmad-build-auto，GitHub Actions 執行
- 怎麼用：實作代理依 I/O 矩陣寫後端整合測試、前端單元測試與 e2e；主流程逐列對照矩陣，確認每列都有執行且通過的測試
- AI 產出：`test_audit_log.py`（9 個測試函式、參數化後 10 個案例：排序含同一時間、分頁、超出頁碼、422、system 與帳號操作者、不含其他賽事、403 兩種、401、404）；`audit-log.test.tsx` 15 個；`organizer-tournaments.test.tsx` 補側欄斷言；e2e `audit-log.spec.ts`
- 人做了什麼：無人值守執行
- 驗證：`test_audit_log.py` 10 passed；後端全套 2540 passed、1 failed（見下）；前端單元測試 75 個檔、1075 個通過；Playwright `audit-log.spec.ts` desktop 與 mobile-375 共 2 個通過，375 px 沒有橫向捲軸
- 問題與修正：主流程第二次跑全套後端測試時，同時另開 pytest 跑單一檔案，測試資料庫初始化中斷了全套那邊的連線（`AdminShutdown`），`test_teams.py::test_create_team_requires_verified_email` 失敗；判斷是測試方式錯誤而不是程式問題，單獨重跑 `test_teams.py` 125 個全過。之前另一次全套測試的輸出也被截斷，因為 `docker compose --profile e2e run` 重啟了 backend 容器。教訓：全套測試期間不要並行跑其他會碰資料庫或容器的指令
- 成熟度：L4（依矩陣產生測試，主流程逐列稽核並跑端對端測試）
- 證據：commit 05debf2；`backend/tests/tournaments/test_audit_log.py`、`frontend/tests/unit/audit-log.test.tsx`、`frontend/tests/e2e/audit-log.spec.ts`

### 2026-11-21｜測試／程式審查｜Story 2.8 PR #104 審查建議：對照表漏項檢查

- Story／範圍：2.8（PR #104，分支 `story/2-8-organizer-audit-log`）
- 工具：Claude Code（Opus 5.5）＋ bmad-build-auto，GitHub Actions 執行
- 怎麼用：flow-bot 讀 @OG-Matcha 的核准留言（附「不擋」建議），先確認建議成立再決定做法
- AI 產出：`backend/tests/tournaments/test_audit_action_labels.py`（3 個測試）：以 AST 掃描 `app/` 下 42 處 `audit.record(...)`，取 `tournament_id` 不是 None 的動作（可解析字串、條件運算式、模組常數），與前端 `AUDIT_ACTION_LABELS` 鍵值的副本雙向比對；`traceability.yaml` 補一列；`audit-log.ts` 註解指向這個測試；spec Decisions 補一條
- 人做了什麼：審查者 D 對照全部 audit 動作與對照表後，指出「新增動作卻忘了加對照，畫面會直接顯示英文代碼」且目前沒有任何測試會擋；AI 只負責實作防護
- 驗證：新測試與 `test_traceability.py` 6 passed；故意刪掉 `match.voided` 後測試失敗並指出 `app/modules/competition/service.py:1048`；後端全套 `scripts/test.sh` exit 0（通過數未記錄）；`scripts/lint.sh` 全過；`biome check` 314 個檔無修正
- 問題與修正：原本實作沒有任何機制保證對照表與後端動作同步，由人工審查發現。AI 評估過讓前端測試直接讀後端原始碼，但兩個容器 build 時只複製各自目錄，不可行，改用後端快照測試；另外驗證時用掛載目錄跑 `sed` 製造失敗案例，修改寫回了本機檔案，AI 發現後還原並重跑格式檢查
- 成熟度：L4（人工審查提出缺口，AI 實作並以故意製造的失敗驗證測試有效）
- 證據：commit 4647d4e；`backend/tests/tournaments/test_audit_action_labels.py`
### 2026-11-21｜測試／程式審查｜Story 1.6 合併後審查建議的後續修正

- Story／範圍：1.6（原 PR #100，後續分支 `story/1-6-followup`）
- 工具：Claude Code（Opus 5.5）＋ bmad-build-auto，GitHub Actions 執行
- 怎麼用：flow-bot followup 任務讀 D（OG-Matcha）在 #100 核准時留的 4 項建議與 2 則逐行意見，逐條在 main 的程式碼驗證是否成立，再修正、補測試
- AI 產出：審查者抓到 4 個問題，4 個都成立：(1) 一則分派失敗的事件會卡住整條 outbox，驗證信也寄不出去 → `dispatch_outbox` 先取驗證信與重設信事件，core 新增 `events.next_unprocessed_matching`；一般事件之間的重試上限記進 deferred-work；(2) `except LookupError` 會把 `KeyError`／`IndexError` 程式錯誤當成查不到而吞掉 → 改用自訂 `registry.RecipientsNotFound`；(3) `MatchForfeited` 的對應測試用的是 notifications 自己的類別 → 改發 competition 的事件類別，並斷言事件名稱相同；(4) S14 手動輸入超出範圍的頁碼顯示空卡片 → 以 replace 導回最後一頁。新增後端測試 4 個（含參數化）、前端 1 個
- 人做了什麼：D 審查並提出 4 項建議；修法由 AI 依推薦做法選定，寫進 spec Decisions，等組員在新 PR 提出異議
- 驗證：後端 `scripts/test.sh` exit 0（覆蓋率 97%）、`scripts/lint.sh` 全過；notifications、worker、identity 測試 354 個通過；前端 typecheck、biome 全過，單元測試 74 個檔、1061 個通過
- 問題與修正：原 Story 的實作代理用 `LookupError` 代表「查不到實體」、讓分派只略過這兩種例外，兩個自動審查都沒抓到它會吞掉 `KeyError`，是 D 人工審查才發現。這次 followup 中，AI 對整個 `tests/` 跑 `ruff format`，連帶改了 5 個不相關的測試檔；看 `git status` 發現後還原，只保留本次修改的檔案
- 成熟度：L4（人審查提出問題，AI 依固定流程驗證、修正並自動驗證）
- 證據：commit a88d62a、febee63、855d749、4f16057；PR #100 的審查

### 2026-11-21｜測試／程式審查｜PR #102 核准留言的格式小意見

- Story／範圍：1.6 後續（PR #102，分支 `story/1-6-followup`）
- 工具：Claude Code（Opus 5.5）＋ bmad-build-auto，GitHub Actions 執行
- 怎麼用：flow-bot feedback 任務讀 D（OG-Matcha）在 #102 的核准留言，對照 diff 確認 4 項修正已被逐條認可，再驗證附帶的格式意見
- AI 產出：審查者指出 `notifications/service.py` 的 `except` 區塊註解後多一行空白，查證成立，刪除該空行
- 人做了什麼：D 審查並核准，提出格式小意見（標明不用改）
- 驗證：`ruff check`、`ruff format --check` 對該檔通過；只刪空行，未重跑測試
- 問題與修正：前一輪 followup 的 AI 在改寫 except 註解時留下多餘空行，`ruff format` 不會移除註解後的空行所以沒被自動檢查抓到，是 D 人工審查發現
- 成熟度：L4（人審查提出問題，AI 驗證並修正）
- 證據：commit 606ecf5；PR #102 的審查留言

### 2026-11-22｜需求／驗收條件｜Story 3.9 公開正取名單（第 1 部分）spec

- Story／範圍：3.9 第 1 部分（分支 `story/3-9-public-accepted-teams`）
- 工具：Claude Code（Opus 5.5）＋ bmad-build-auto，GitHub Actions 執行
- 怎麼用：flow-bot story_spec 任務；相依的 Story 2.6（取消賽事）還沒完成，指示 AI 逐條檢查驗收條件，只做不需要 2.6 的部分
- AI 產出：`spec-3-9-public-accepted-teams.md`：3 條驗收條件中，正取隊伍分頁、總覽已正取數、校園賽優先期內不公布 3 項放第 1 部分；取消賽事通知整條移到「第 2 部分（等 Story 2.6）」，寫明缺 `TournamentCancelled` 事件、之後接在 `notifications/rules.py`。I/O 矩陣 17 列；Decisions 9 則（列入名單的狀態、優先期判斷放後端、空狀態文案、每列「檢舉」不改 C 的 `ReportTeamDialog` 等）
- 人做了什麼：無人值守執行；Decisions 會在 PR「給審查者」列出，由組員提出異議
- 驗證：spec 經 READY FOR DEVELOPMENT 自我檢查；epic 3 context 以 git 判斷仍有效，沒有重新產生
- 問題與修正：無
- 成熟度：L3（AI 依 epic context、前一個 Story spec 與 UX 文件產出 spec，等組員審查決策）
- 證據：commit 0b8355e；`_bmad-output/implementation-artifacts/spec-3-9-public-accepted-teams.md`

### 2026-11-22｜程式／程式生成｜Story 3.9 正取隊伍分頁、公開 API 與總覽已正取數

- Story／範圍：3.9 第 1 部分（分支 `story/3-9-public-accepted-teams`）
- 工具：Claude Code（Opus 5.5）＋ bmad-build-auto，GitHub Actions 執行
- 怎麼用：主流程把 spec 交給沒有對話脈絡的實作子代理，回來後讀 diff 核對
- AI 產出：registration 新增公開函式 `list_public_accepted_teams` 與 `GET /tournaments/{id}/accepted-teams`（不需登入）；前端新增 `AcceptedTeamsPage.tsx`、`AcceptedCount.tsx`、`disputes/AcceptedTeamReportAction.tsx`、路由 `teams.tsx`；B 的 `TournamentTabs.tsx` 加一個分頁、`TournamentOverview.tsx` 加一個掛載點；重新產生 client 與 `routeTree.gen.ts`。沒有新遷移
- 人做了什麼：無人值守執行
- 驗證：後端 `scripts/test.sh` 2559 passed（覆蓋率 97%）、`scripts/lint.sh` 通過；前端 build、typecheck、biome 通過
- 問題與修正：實作子代理讓 `TournamentOverview.tsx` 從 `AcceptedTeamsPage.tsx` import `AcceptedCount`，而分頁又經 `TournamentPage` import 回總覽，形成循環 import；建置與測試都沒擋下，是主流程讀 diff 時發現，拆成獨立的 `AcceptedCount.tsx`
- 成熟度：L4（spec → 子代理實作 → 主流程讀 diff 修正 → CI 檢查全跑）
- 證據：commit 24d43b5、b327171

### 2026-11-22｜測試／測試個案產生｜Story 3.9 矩陣測試與 e2e

- Story／範圍：3.9 第 1 部分（分支 `story/3-9-public-accepted-teams`）
- 工具：Claude Code（Opus 5.5）＋ bmad-build-auto，GitHub Actions 執行
- 怎麼用：依 spec 的 I/O 矩陣產生測試，主流程逐列對照測試名稱稽核覆蓋
- AI 產出：`backend/tests/registration/test_public_accepted_teams.py`（14 例，含優先期結束那一刻、自訂模式、回應只有三個欄位）；`frontend/tests/unit/accepted-teams.test.tsx`（22 例）；假資料 e2e `accepted-teams.spec.ts`（desktop、mobile-375 共 4 例）；真 API 的 `spectator.spec.ts` 加「抽籤後觀眾在正取隊伍分頁看到所有隊伍」一步；`traceability.yaml` 加一列
- 人做了什麼：無人值守執行
- 驗證：矩陣 17 列都有對應測試且通過；前端單元測試 76 個檔、1098 個通過；`accepted-teams.spec.ts` 4 passed，375 px 沒有橫向捲動；子代理回報真 API 觀眾測試兩個 project 都通過（約 3.2 分鐘，主流程沒有重跑）
- 問題與修正：主流程第一次跑全套後端測試時，同時執行 `docker compose --profile e2e run`，重建了 backend 容器，測試跑到 97% 中斷；判斷是執行方式錯誤，不碰 compose 重跑一次全過。2.8 的紀錄已記過同樣的教訓，這次仍重犯
- 成熟度：L4（依矩陣產生測試，主流程逐列稽核並跑 e2e）
- 證據：commit 24d43b5；上列測試檔

### 2026-11-23｜程式／程式生成｜Story 3.9 第 2 部分：取消賽事通知的收件規則

- Story／範圍：3.9 第 2 部分（PR #112，分支 `story/3-9-followup`）
- 工具：Claude Code（Opus 5.5）＋ bmad-build-auto，GitHub Actions 執行
- 怎麼用：flow-bot followup 任務；2.6 合併後，依 spec〈第 2 部分〉在 `notifications/rules.py` 接上 `TournamentCancelled`
- AI 產出：`rules.py` 新增 `_tournament_cancelled` 與 `_CANCEL_NOTIFIED_STATUSES`（pending、accepted、waitlisted、drawn），登錄 `TournamentCancelled`，更新檔頭註解；spec Decisions 新增三項（收件人、文案、不補發 3.9 上線前已取消賽事的通知），刪除 deferred-work 中 2.6 留下的補發項目
- 人做了什麼：無人值守執行；收件人狀態集合與不補發的決定列在 PR「給審查者」，由 B 確認是否符合 2.6 對話框的本意
- 驗證：後端 `scripts/test.sh` 2810 passed、`scripts/lint.sh` 通過；沒有 API、遷移與前端變動
- 問題與修正：AI 用 Python 修改 spec 時，要取代的字串漏了任務列表的 `[x] ` 前綴，比對失敗；因為腳本先斷言再寫檔，檔案沒有被寫到一半，修正字串後重跑
- 成熟度：L3（AI 依 spec 預先寫好的接點產出，決策等組員審查）
- 證據：commit 82308de；`backend/app/modules/notifications/rules.py`

### 2026-11-23｜測試／測試個案產生｜Story 3.9 第 2 部分：取消賽事通知測試

- Story／範圍：3.9 第 2 部分（PR #112）
- 工具：Claude Code（Opus 5.5）＋ bmad-build-auto，GitHub Actions 執行
- 怎麼用：以真的取消流程（API 與 `cancel_tournament`）產生 outbox 事件，交給 `dispatch_event`，檢查 Notification 與 EmailDelivery
- AI 產出：`backend/tests/notifications/test_tournament_cancelled.py` 9 例：經 API 取消時三種狀態的隊伍都收到站內通知與 Email、五種不通知的狀態（參數化）、抽籤後取消、只有組隊中的隊伍時沒有收件人、賽事不存在時略過；`traceability.yaml` 加一列（3.9、FR-10）
- 人做了什麼：無人值守執行
- 驗證：`tests/notifications/` 加 traceability 共 98 passed；全套 2810 passed
- 問題與修正：無
- 成熟度：L3（依 spec 的驗收條件產生測試並全數執行）
- 證據：commit 82308de

### 2026-11-23｜測試／程式審查｜Story 3.9 #106 審查建議的處理

- Story／範圍：3.9（原 PR #106，處理在 PR #112）
- 工具：Claude Code（Opus 5.5）＋ bmad-build-auto，GitHub Actions 執行
- 怎麼用：收集 #106 上組員的審查意見，先在目前的 main 驗證是否成立，再決定修正、延後或不採用
- AI 產出：D 指出 `useReportableTeamsById` 重寫了 6.4 的查詢鏈。AI 對照兩個檔案確認前端前置條件確實重複，但哪些隊伍可檢舉由後端 `reportable-teams` 決定、兩邊共用；抽出共用 hook 要改 C 的檔案，所以寫進 deferred-work 並附修法，在 #106 回覆
- 人做了什麼：D 提出建議；無人值守執行
- 驗證：讀 `ReportTeamEntry.tsx` 與 `AcceptedTeamReportAction.tsx` 對照，確認重複的範圍
- 問題與修正：第 1 部分的 AI 為了遵守「不改別人的檔案」而複製了一份查詢鏈，留下日後兩邊不同步的風險，是 D 人工審查指出
- 成熟度：L4（人審查提出問題，AI 驗證並依專案規則決定處理方式）
- 證據：PR #106 的審查；`deferred-work.md` 新增項目

### 2026-11-22～23｜測試／程式審查｜審查 D 的 PR #109、#111

- Story／範圍：#109（Story 4.5 抽籤後退賽與候補遞補）、#111（賽事取消後的公開場次頁不再顯示倒數）
- 工具：Claude Code（Opus 5.5），flow-bot review_others，GitHub Actions 執行
- 怎麼用：flow-bot 審查組員的 PR，由 workflow 決定是否核准
- AI 產出：兩個 PR 都核准，0 則意見
- 人做了什麼：無人值守執行
- 驗證：未記錄
- 問題與修正：無
- 成熟度：L3（AI 依專案規則審查，結果交給 workflow 與作者）
- 證據：PR #109、#111

### 2026-11-28｜測試／測試報告｜期末文件 E 測試計畫、F 測試報告、G AI 應用文件初稿

- Story／範圍：期末交件文件 E、F、G（`docs/final/`），本機分支 `overnight/2026-11-28`
- 工具：Claude Code（Opus 5.5）＋ se-course-docs、se-spec-review skill
- 怎麼用：無人值守夜間執行，要求 AI 依目前程式與實際執行結果寫 E、F、G，數字只取自實際輸出
- AI 產出：E 測試計畫（範圍、方法、環境）；F 測試報告（6 個模組的測試功能表與 13 個測試個案、四層結果、覆蓋率、端對端情境、壓力測試）；G AI 應用文件（從四份紀錄共 298 筆整理 18 個案例與統計）；`build.mjs` 加 `--dir` 與 `stage` 參數，排出期末版 PDF 與 Word
- 人做了什麼：無人值守執行，待組內審閱
- 驗證：`bash scripts/test-all.sh` 全部通過（前端單元 1,278、後端單元 851、整合 2,199、端對端 46；覆蓋率 97.0%）；排版無縮放警告，含圖頁面算繪成圖片檢查；se-spec-review 自審
- 問題與修正：初稿有三處錯誤，是 AI 自審對照原始資料時發現：壓力測試的瓶頸寫成「執行緒池」並自行列出改善方向（README 的機制是 session 收尾占用執行緒池名額、登入是 argon2 吃 CPU，且 README 註明不是修正建議）；端對端寫了不存在的 `account.spec.ts`，`tournament.spec.ts` 案例數多算 2 個（用 grep 數 log 重複計算，改以 `playwright.json` 統計）；E 前端測試檔數欄把 helper 也算進去（89→84）
- 成熟度：L3（AI 依課程章節規格與實際執行結果產出，以 skill 自審，交由組內決定）
- 證據：`docs/final/`、`reports/test-report.md`（2026-11-28 02:28）

### 2026-11-28｜測試／程式審查｜依 D 的審查修正期末文件 E、F、G（#130）

- Story／範圍：#130 期末文件 E、F、G 初稿，處理 D 的審查留言（competition、端對端、壓力測試、UAT 與 G 引用 D 紀錄的段落）
- 工具：Claude Code（Opus 5.5）＋ bmad-build-auto，GitHub Actions 執行
- 怎麼用：AI 逐條對照程式碼、B 的 FR 標題、`traceability.yaml`、`scripts/load/README.md`、`uat-script.md` 與四份 AI 紀錄驗證意見，成立的就改；先把已合併的 #128 合進分支，再單獨跑新增的端對端情境取得實際數字
- AI 產出：E 改正併發比分的描述、規則演算法與各模組的 FR 範圍、UAT 受試者；F 改正情境一步驟、頂替規則、假資料案例說明、worker 期限觸發方式，加入 `schedule-forfeit.spec.ts`，新增〈伍、使用者驗收測試〉，壓力測試補上約 9 分鐘自行恢復、主機 CPU 與 200 人重跑；G 統計更新為 299 筆並補上第二組重複紀錄，案例 11 移到單元測試
- 人做了什麼：D 審查並提出意見；最後由組內確認
- 驗證：`schedule-forfeit.spec.ts` 在合併後的分支補跑，4 passed（7.1m）；`test_score_concurrency.py:50`「未指派裁判（記分者是主辦方）」、`support/drawn.ts` 的步驟名稱、`tournament.spec.ts:392`、spectator／bracket-search 的 `page.route` 註解逐一核對；D 的紀錄重算為 80 筆、重複兩組
- 問題與修正：審查者抓到初稿多處 AI 寫錯：把「同一位記分者重複送出」寫成「兩位裁判同時登錄」；把用 `page.route` 假資料的 12 個案例寫成對完整系統執行；寫成 worker 以縮短的時間觸發（實際是用 SQL 把期限改成現在）；E 的 FR 範圍與規則演算法對應的 FR 錯位；F 漏了 UAT 一整章。這些都是 AI 憑檔名與標題推測內容、沒有打開測試本身核對造成的。另外審查者建議直接把端對端改成 50 個，但 F 的執行結果只跑了 46 個，直接改數字等於宣稱沒跑過的結果，所以改成補跑 4 個並在結果表分列
- 成熟度：L4（組員審查找出錯誤，AI 逐條對照原始資料驗證後修正，並補跑測試取得數字）
- 證據：#130 的審查留言與回覆；commit：見 #130

### 2026-12-08｜專案管理與流程／收尾｜Epic 狀態結案，F 測試報告補〈已知問題與延後項目〉

- Story／範圍：期末收尾；`sprint-status.yaml` 與 F 專案測試報告（`docs/final/`），分支 `docs/final-wrapup`
- 工具：Claude Code（Opus 5.5）
- 怎麼用：先請 AI 盤點專案是否已全部完成；AI 列出 epic 狀態沒結案與 56 筆延後項目後，我選擇只做收尾，不去實作延後項目
- AI 產出：epic-1、2、3、6 從 in-progress 改為 done；F 新增第陸章，把 56 筆延後項目分成 9 類（介面 12、規則邊界 8、測試 8、效能 7、安全 6、背景工作 5、功能範圍 4、示範資料 3、程式重複 3），附嚴重度統計（13 筆中、0 筆高）與建議處理順序；重新排版 F 的 PDF 與 Word
- 人做了什麼：在「只收尾／做自己模組的項目／56 筆全部實作」三個選項中選擇只收尾
- 驗證：Story 數由 `sprint-status.yaml` 計算（50 個全部 done）；期中後刪除的延後項目數由 `git log` 逐一統計 commit 中刪掉的 `source_spec`（28 筆）；排版成功產生 23 頁 PDF 與 Word（第一次 CDN 的 DNS 解析失敗，重跑成功）
- 問題與修正：AI 初稿有三處沒有根據的寫法，送出前自己對照原始資料發現：Story 數寫成 45（實際 50）；期中後清掉的項目寫「約 20 筆」（實際 28 筆，其中 2 筆是查證後不成立）；效能類的延後原因寫「示範規模下回應時間符合 NFR」，但 F 第肆章的報到尖峰 p95 是 1.4 秒，已超過 1 秒，改為說明 NFR 以整合與端對端測試驗收。另外發現清單裡有些項目已被後續 Story 處理（例如 6.5 第二階段），依「只新增不修改」的規則不刪，改在文件註明沒有逐筆重新查證
- 成熟度：L3（AI 盤點並撰寫，人決定範圍，AI 對照原始資料自我修正）
- 證據：`docs/final/F-專案測試報告.md` 第陸章；`_bmad-output/implementation-artifacts/sprint-status.yaml`

### 2026-12-09｜設計＋程式／UI 改版｜S1 賽事列表改整列式清單，開發工具預設隱藏

- Story／範圍：S1 賽事列表（B 的 Story 2.4 頁面）版面，以及 `__root.tsx` 的開發工具開關；spec `_bmad-output/implementation-artifacts/spec-s1-row-layout-and-devtools-toggle.md`
- 工具：Claude Code（Opus 5.5）＋ frontend-design、modern-web-guidance、bmad-build（oneshot）
- 怎麼用：我截圖說 S1 右半邊空空的，請 AI 提三個方案並解釋右下角的綠色按鈕；AI 用 ASCII 示意給出整列式清單、狀態篩選＋三欄網格、主欄＋右側近期時程三案，並指出綠色按鈕是 React Query／Router 的開發工具
- AI 產出：新增 `TournamentRow.tsx`（寬螢幕用 CSS subgrid 讓欄位跨列、跨分組對齊；手機維持單欄卡片），`TournamentList.tsx` 改用它；開發工具改由 `VITE_SHOW_DEVTOOLS=true` 才顯示（`compose.yml`、`.env.example`、`vite-env.d.ts`）
- 人做了什麼：選整列式清單；選開發工具「加開關、預設隱藏」；AI 指出 S1 屬 B 的模組、專案規則是只新增不改，我決定由我改並請 B 審查；不做 code review
- 驗證：biome、typecheck 通過；前端單元測試 84 檔、1,278 個全部通過；Chrome 無頭截圖 1024、1440 px；暫時的 Playwright 測試在 desktop、mobile-375 檢查沒有橫向捲動（2 passed）後刪除
- 問題與修正：AI 第一版的四個欄位用自動寬度，截圖後自己發現兩個問題：每個狀態分組是各自的清單，不同分組的欄位沒有上下對齊；subgrid 的欄距被連結本身的 `gap-3` 覆蓋，欄位全擠到右邊。改為固定欄寬、每層 subgrid 再設欄距後重拍確認。另外第一次 375 px 截圖看起來右邊被切掉，查明是 Chrome 無頭模式的視窗最小寬度造成，改用 Playwright 的 mobile-375 才是真的手機寬度
- 成熟度：L3（AI 提方案、實作並用截圖自我檢查，人決定方案與模組權屬）
- 證據：commit `eaa613c`；spec 的 Implementation Notes

### 2026-12-09｜設計＋程式／UI 改版｜S1 賽事列表改回卡片、分組兩兩並排

- Story／範圍：S1 賽事列表版面（接續上一筆整列式清單）；spec `_bmad-output/implementation-artifacts/spec-s1-row-layout-and-devtools-toggle.md` 的「後續變更」
- 工具：Claude Code（Opus 5.5）
- 怎麼用：我看過整列式清單後截圖說不好看，要求改回上一版卡片、但兩場賽事一排，解決右半邊空白
- AI 產出：刪除 `TournamentRow.tsx`、`TournamentList.tsx` 還原成上一版卡片；外層分組改成桌機兩欄格線，只有一場的分組佔半欄、相鄰兩組並排，兩場以上的分組佔滿整列、組內兩兩一排；卡片加 `h-full` 讓並排等高
- 人做了什麼：否決整列式清單，指定「卡片＋兩場一排」的方向
- 驗證：biome、tsc 通過；`tournament-pages.test.tsx` 21 個測試通過；Chrome 無頭 1440 px 截圖確認「開放報名」「賽程已公布」兩組並排
- 問題與修正：上一版其實已是組內兩欄，右半邊空白的真正原因是每個狀態分組通常只有一場；AI 判斷若只把組內改兩欄不會改善，改成讓分組本身並排，同時保留依狀態分組與 h2 標題，既有測試不必改。限制：3 場的分組或夾在多場分組之間的單場分組仍會留半邊空白（維持狀態順序的取捨），已向使用者說明
- 成熟度：L2（人定方向，AI 實作並截圖確認）
- 證據：本次 commit；spec 的「後續變更」

### 2026-12-13｜專案管理與流程／展示成果物｜錄製期末 DEMO 影片

- Story／範圍：A 文件〈最終展示成果物〉第 3 項的 DEMO 影片 `FLOW-DEMO.mp4`（檔案不在 repo）
- 工具：Claude Code（Opus 5.5）＋ Playwright（錄製）、ffmpeg（剪輯轉檔）
- 怎麼用：我請 AI 錄完整的 DEMO 影片並存檔；AI 先提出七段腳本，我同意後由它寫自動化腳本操作真實網站並錄影
- AI 產出：5 分 48 秒、1920×1080、深色介面、繁中字幕的 MP4，共七章（瀏覽、建立賽事、報名、抽籤、比賽、申訴、決賽與頒獎）；以《特戰英豪》32 隊跑完一場。31 隊報名與多數場次由 API 完成，優先期、開賽時間、申訴期以改資料庫快轉，影片內有註明
- 人做了什麼：同意腳本內容與執行 Docker；詢問影片是深色或淺色版
- 驗證：錄影腳本最後一次執行 1 passed，包含頒獎台出現冠軍隊名的檢查；抽查 48 個影格皆為 1920×1080；白畫面偵測 0 處；抽格總覽檢查各章畫面與字幕
- 問題與修正：AI 前兩次完整錄出的影片都不合格。第一次換頁會閃白畫面、文字太小；第二次 AI 只看輸出檔標示 1920×1080 就以為合格，後來修字幕時放大原始影格，才發現實際只有 800×450（Playwright 的 trace 共用同一個擷取），關掉 trace 後重錄。另外字幕寫「申訴結果會通知隊長」，但當時 worker 還沒送出通知、畫面上沒有，改成等通知送達再拍
- 成熟度：L3（人同意腳本，AI 依既有端對端測試的步驟實作並自我檢查）
- 證據：`FLOW-DEMO.mp4`（約 12 MB，未放進 repo，由 A 保存）

### 2026-12-13｜專案管理與流程／展示成果物｜DEMO 精華版影片與期末簡報內容修訂

- Story／範圍：精華版影片 `FLOW-DEMO-精華版.mp4`；期末結案報告簡報（11 頁）；檔案都不在 repo
- 工具：Claude Code（Opus 5.5）＋ ffmpeg、Playwright（字卡）、python-pptx
- 怎麼用：我請 AI 先說明想怎麼優化簡報，看過建議後指定只修內容、精華版影片另外給檔案，不放進簡報
- AI 產出：77 秒精華版影片（由完整版剪輯，加上六步驟進度列）；簡報改 6 頁：封面放產品畫面、第 2 頁精簡、第 3 頁放大測試結果、第 5 頁改語意不清的說明、第 8 頁統一成功數並標出報到 p95 1.4 秒超過標準、第 11 頁改以結論收尾
- 人做了什麼：從 AI 的建議中選定範圍（只修內容、影片不嵌入）
- 驗證：壓力測試數字逐項對照 `docs/final/F-專案測試報告.md` 第肆章；簡報通過檔案結構檢查，並用 PowerPoint 匯出修改的頁面檢查版面；影片抽格檢查
- 問題與修正：原簡報第 8 頁把成功數（32/32）和失敗數（129/200）並排，而且報到超過自訂標準只寫在講稿；AI 檢視時指出，改為都用成功數並把未達標寫上投影片
- 成熟度：L3（AI 提出建議並實作，人決定範圍）
- 證據：`FLOW-DEMO-精華版.mp4`（約 6 MB，未放進 repo，由 A 保存）

### 2026-12-13｜專案管理與流程／展示成果物｜期末簡報兩個修訂版的比對與合併

- Story／範圍：期末結案報告簡報（合併後 12 頁，檔案不在 repo）
- 工具：Claude Code（Opus 5.5）＋ python-pptx、PowerPoint 匯出
- 怎麼用：我請 AI 比對「修訂版」和它前一筆做的「內容修正版」，看過差異與建議後同意合併
- AI 產出：差異說明；合併版以修訂版為底，搬入四項：期中後改進頁精簡、測試頁標題寫出 4,378、壓測頁統一成功數並標出超過標準、結尾改成結論句，對應講稿同步修改
- 人做了什麼：決定採用以修訂版為底的合併方式
- 驗證：逐行比對合併前後的投影片文字與講稿；簡報通過檔案結構檢查；用 PowerPoint 匯出修改的四頁檢查版面
- 問題與修正：
  - AI 前一筆的內容修正版保留了原檔「每個 PR 由 CI 跑完」的說法，但端對端測試不在 CI；結論句「資料始終正確」也沒有交代 129 隊要重送。和修訂版比對後才發現，合併版改用修訂版的說法
  - 合併時壓測頁的報到說明殘留舊文字「p95 1.4 秒」，比對文字差異時發現並清除
- 成熟度：L3（AI 比對與實作，人決定合併方式）
- 證據：合併版簡報第 3、4、9、12 頁

### 2026-12-13｜專案管理與流程／展示成果物｜期末報告四人分工、7 分 30 秒講稿與影片頁

- Story／範圍：期末結案報告簡報的備忘稿與第 13 頁（檔案不在 repo）
- 工具：Claude Code（Opus 5.5）＋ python-pptx、PowerPoint 匯出
- 怎麼用：我請 AI 把 12 頁分給四個人講，再依限時 7 分 30 秒改寫講稿，最後加一頁可以視時間決定是否播放的精華版影片
- AI 產出：四人分工表；12 頁講稿由約 9 分 15 秒縮為估計 7 分 30 秒，每頁標講者代號與秒數；第 13 頁內嵌影片，點擊才播放
- 人做了什麼：要求每人連續講一段、不另設問答主持人；指定總長；要求銜接句不念名字，改稱「下一位同學」
- 驗證：簡報通過檔案結構檢查；比對確認縮短講稿時只動到備忘稿；用 PowerPoint 讀取影片，長度 76.8 秒、內嵌、不會自動播放。尚未實際排練計時與放映
- 問題與修正：
  - AI 第一次的分工讓組長講開場又講結尾，我要求改成每人連續一段
  - AI 估講稿時間時先用每秒 4.3 字，比原講稿標示的語速（約 3.6 字）快，會低估時間；改用原講稿的語速重算
  - AI 第一次把講稿縮到約 6 分 50 秒以留緩衝，但我要的是 7 分 30 秒，再補回內容
- 成熟度：L3（AI 依人指定的分工與時間改寫，人逐次修正）
- 證據：簡報第 1～13 頁與備忘稿
