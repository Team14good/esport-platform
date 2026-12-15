# 蘇采羚 的 AI 使用紀錄

格式與等級定義見 [README](README.md)。只在檔尾新增，最新的在最下面。

### 2026-10-29｜需求／設計｜Story 2.1 spec：拆出後端第一階段

- Story／範圍：2.1（PR #9）
- 工具：Claude Code（Opus 5.5）＋ bmad-build
- 怎麼用：以 bmad-build 讀 epic-2-context 與既有程式，產生 spec，列出需要人決定的問題
- AI 產出：`spec-2-1-game-settings-and-school-list.md`（I/O Matrix 10 列）；`deferred-work.md` 新增 2 筆（第二階段畫面、移到 2.2 的快照驗收）
- 人做了什麼：回答 2 個 Open Questions：後台版面（A 的 1.8）還沒好，決定先做後端、畫面等 1.8；需要 Tournament 的兩條 AC 移到 2.2 驗收
- 驗證：spec 經人核准後鎖定 `<frozen-after-approval>`
- 問題與修正：第一版 spec 把前後端一起寫，約 3400 tokens，超過 bmad-build 建議的 1600；AI 依 SCOPE STANDARD 指出後，配合人的決定改成只做後端，約 2200 tokens
- 成熟度：L3（AI 依 epic context 與既有程式產出 spec，範圍與驗收由人決定）
- 證據：`_bmad-output/implementation-artifacts/spec-2-1-game-settings-and-school-list.md` 的 Decisions

### 2026-10-29｜程式／程式生成｜Story 2.1 第一階段：遊戲設定與學校清單的後端

- Story／範圍：2.1（PR #9）
- 工具：Claude Code（Opus 5.5）＋ bmad-build（實作子代理）
- 怎麼用：核准 spec 後，由不帶對話脈絡的實作子代理只依 spec 實作
- AI 產出：`game_title`、`rank_tier` 兩張表與遷移檔；遊戲 API 4 支（`/admin/games`）、學校 API 2 支（`/admin/schools`）；公開函式 `tournaments.service.get_game()` 供 2.2 使用；共用測試工具 `tests/helpers.py`；重新產生 `frontend/src/client`
- 人做了什麼：核准 spec；決定分兩階段
- 驗證：後端 319 個測試全過、覆蓋率 95%；`scripts/lint.sh`（mypy、ty、ruff）、前端 build 與 typecheck 通過
- 問題與修正：子代理第一次執行時對話中斷，沒有寫出任何程式，以 `git status` 確認後讓它接續完成。另外 uv 在 Windows 安裝 Python 3.14 時回報連結錯誤，AI 確認直譯器本身可用後改以 `UV_PYTHON` 指定，bmad-build 才能執行
- 成熟度：L4（固定流程：spec → 子代理實作 → 自動測試，人只在 checkpoint 決策）
- 證據：PR #9、spec 的 Implementation Notes、commit 未記錄

### 2026-10-29｜測試／程式審查｜Story 2.1 三個審查者審查與修正

- Story／範圍：2.1（PR #9）
- 工具：Claude Code（Opus 5.5）＋ bmad-build（Blind Hunter、Edge Case Hunter、Verification Gap 三個審查子代理）
- 怎麼用：三個審查者各自只看 diff 審查，主代理逐筆查證後分類為 patch、defer 或不處理
- AI 產出：17 筆發現（Blind Hunter 14、Edge Case Hunter 3、Verification Gap 0）；4 筆修正、1 筆延後、12 筆不處理（逐筆理由記在 spec 的 Review Triage Log）；新增 4 個測試
- 人做了什麼：未記錄（審查分類由 AI 完成，待人在 PR 審查時確認）
- 驗證：修正後後端測試由 315 個增為 319 個，全部通過，覆蓋率 95%
- 問題與修正：審查抓到實作的錯誤：段位名稱的驗證不分大小寫，但資料庫唯一限制區分大小寫，繞過 API 的寫入可存入「Diamond」與「diamond」，改成 `lower(btrim(name))` 唯一索引；重名判斷以錯誤訊息字串比對索引名稱，前綴相同的索引也會命中，改成比對 `diag.constraint_name`；競態與 404 測試沒有檢查錯誤代碼與「沒有寫入操作紀錄」。另有 1 筆既有問題（Pydantic 內建 422 訊息是英文）記進 `deferred-work.md`
- 成熟度：L4（多個審查者＋主代理查證＋測試驗證，人只在 PR 決策）
- 證據：spec 的 Review Triage Log、`deferred-work.md`

### 2026-10-30｜設計／介面約定｜tournaments 模組介面約定

- Story／範圍：CONTRIBUTING 6.5 約定介面；回覆 `contracts/competition.md`〈三〉第 1、3 項
- 工具：Claude Code（Opus 5.5）＋ Explore 子代理
- 怎麼用：請 AI 整理設計文件、epic 2～7 context、D 的 competition 約定與 A 已推上的分支中，其他模組對 tournaments 的需求，寫成約定文件
- AI 產出：`contracts/tournaments.md`（4 個 schema、9 個公開函式、7 種狀態轉換）；同步修改 `competition.md` 的欄位名稱與待確認事項、`contracts/README.md`
- 人做了什麼：決定申訴相關的 4 個 competition 函式由自己實作、D 審查
- 驗證：未記錄（待 C、D 在 PR 確認）
- 問題與修正：AI 對照各方需求時發現名稱不一致：D 的約定把每局預估時間叫 `game_minutes_per_game`，2.1 已實作的 `GameTitle` 與設計文件叫 `game_minutes`，統一為後者並改 D 的文件；也找到 A 的 5.2 分支已假設 `lock_tournament` 回傳 `status` 與 `appeal_minutes`，納入 `TournamentRead`
- 成熟度：L3（AI 依既有規格彙整並提出介面，人做決策，組員審查）
- 證據：`_bmad-output/implementation-artifacts/contracts/tournaments.md`

### 2026-10-30｜需求／設計｜Story 2.2 spec：建立賽事的後端

- Story／範圍：2.2（PR #15）；附帶回寫 Story 2.1 第一階段的 commit `d4227cd`
- 工具：Claude Code（Opus 5.5）＋ bmad-build（Explore 子代理調查程式）
- 怎麼用：以 bmad-build 依 epic-2-context、tournaments 介面約定與 A 的 1.8 分支產生 spec，列出需要人決定的問題
- AI 產出：`spec-2-2-create-tournament.md`（I/O Matrix 17 列）；`deferred-work.md` 新增第二階段畫面與「名額超過 128 提醒」2 筆
- 人做了什麼：回答 3 個問題：先做後端、開賽與報名截止必須晚於現在、名額上限；實作開始後把名額改為「128 是提醒門檻、不是上限，超過時畫面彈出確認」
- 驗證：spec 經人核准後鎖定；名額規則變更以人修改 Decisions 後通知實作子代理
- 問題與修正：AI 起初只提供「上限 128／不設上限」兩個選項，沒想到「提醒但可確認」的做法，由人提出；AI 依此把規則拆成後端（不限）與第二階段畫面（提醒）兩部分
- 成熟度：L3（AI 依規格產出 spec，範圍與規則由人決定）
- 證據：spec 的 Decisions、`deferred-work.md`

### 2026-10-30｜程式／程式生成｜Story 2.2 第一階段：Tournament 資料表、建立賽事 API、自動開放報名

- Story／範圍：2.2（PR #15）
- 工具：Claude Code（Opus 5.5）＋ bmad-build（實作子代理）
- 怎麼用：核准 spec 後，由不帶對話脈絡的實作子代理只依 spec 實作
- AI 產出：`tournament` 表與遷移檔（含 `audit_log.tournament_id` 外鍵）；API 4 支（`/games`、`/organizer/tournaments`）；`Organizer` 權限、`core/authz.py`；介面約定的 6 個公開函式；worker 工作 `open_registrations`；重新產生 `frontend/src/client`
- 人做了什麼：核准 spec；實作中途修改名額規則
- 驗證：後端 463 個測試全過、覆蓋率 95%；lint、前端 build 與 typecheck 通過
- 問題與修正：實作中途收到兩次名額規則變更（先上限 128、再改回不設上限），子代理照最後的規則實作，測試確認名額 128、129、200 都能建立，程式中沒有殘留 128 的限制
- 成熟度：L4（固定流程：spec → 子代理實作 → 自動測試，人只在 checkpoint 決策）
- 證據：PR #15、spec 的 Implementation Notes、commit 未記錄

### 2026-10-30｜測試／程式審查｜Story 2.2 三個審查者審查與修正

- Story／範圍：2.2（PR #15）
- 工具：Claude Code（Opus 5.5）＋ bmad-build（Blind Hunter、Edge Case Hunter、Verification Gap）
- 怎麼用：三個審查者各自只看 diff，主代理逐筆查證後分類
- AI 產出：23 筆發現（Blind 13、Edge 9、Gap 1）；4 筆修正、1 筆延後、18 筆不處理（理由記在 spec 的 Review Triage Log）；新增 3 個測試、修改 2 個
- 人做了什麼：未記錄（審查分類由 AI 完成，待人在 PR 審查時確認）
- 驗證：修正後測試由 458 增為 463 個，全部通過
- 問題與修正：審查抓到 worker「鎖定後重新檢查」的分支沒有測試，拿掉這段檢查也不會有測試失敗；一個測試只檢查測試自己定義的集合（循環斷言），沒有呼叫 service；建立賽事時以 `FOR UPDATE` 鎖遊戲，讓同一款遊戲的建立互相排隊，改成 `FOR SHARE`。另有一筆審查者宣稱「只載入 core 的腳本會找不到 tournament 表」，主代理在容器實測後判定為誤報。「報名截止後沒有工作轉成 closed」屬於 C 的 3.6，記進 `deferred-work.md`
- 成熟度：L4（多個審查者＋主代理實測查證＋測試驗證）
- 證據：spec 的 Review Triage Log、`deferred-work.md`

### 2026-11-02｜需求／設計｜Story 2.4 spec：公開賽事列表與賽事頁

- Story／範圍：2.4（PR #29）
- 工具：Claude Code（Opus 5.5）＋ bmad-build（Explore 子代理調查程式與組員分支）
- 怎麼用：以 bmad-build 依 epic-2-context、介面約定與 A、C、D 尚未合併的分支產生 spec
- AI 產出：`spec-2-4-public-tournament-pages.md`（I/O Matrix 11 列）；`deferred-work.md` 新增第二階段 1 筆
- 人做了什麼：決定拆兩階段、S1 分組順序（觀眾最關心的在前）；審查後兩度決定倒數文字（報名開始寫「開放報名」、歸零寫「報名開放中 · 系統處理中」），並同意第二次以小修正處理、不還原重做
- 驗證：spec 經人核准後鎖定；兩次修改凍結區塊都由人決定
- 問題與修正：AI 調查時先找出 A 的 5.8 已在 S2 底下建了場次頁，若照一般寫法加外框路由會把 S4 包進 S2，因此改用 `index.tsx`。但 AI 寫 spec 時規定所有倒數都寫「截止」，沒想到報名開始也用同一個元件，造成報名開始被標成「截止」，第一輪審查才發現
- 成熟度：L3（AI 依規格與組員程式產出 spec，規則由人決定）
- 證據：spec 的 Decisions、Spec Change Log

### 2026-11-02｜程式／程式生成｜Story 2.4 第一階段：公開 API、S1、S2 總覽、Countdown、Page banner

- Story／範圍：2.4（PR #29）
- 工具：Claude Code（Opus 5.5）＋ bmad-build（實作子代理，intent_gap 後重新實作一次）
- 怎麼用：核准 spec 後由實作子代理依 spec 實作；第一輪審查發現 intent_gap，依流程還原程式、人修改 spec 後重新實作（沿用第一輪 patch 中做對的部分）
- AI 產出：公開 API 2 支與 `PublicTournament`；S1 賽事列表、S2 賽事頁總覽；全站共用的 Countdown、Page banner 元件；重新產生 client 與路由檔
- 人做了什麼：核准兩版 spec；回答倒數文字的兩個問題
- 驗證：後端 948 個測試、覆蓋率 96%；前端 287 個單元測試（24 個檔案）連跑多次皆通過；lint、build、typecheck、biome 通過；實作子代理在瀏覽器以 375 px 檢查 S1、S2 沒有橫向捲軸
- 問題與修正：第一輪的 patch 是 BOM＋CRLF，無法直接套用，重新實作的子代理轉成 LF 後套用。另外子代理回報：新增 3 個測試檔後，前端單元測試在並行負載下偶爾冷啟動逾時（既有問題，已記在 deferred-work）
- 成熟度：L4（spec → 子代理實作 → 自動測試；intent_gap 依流程回到人決定）
- 證據：PR #29、spec 的 Implementation Notes、commit 未記錄

### 2026-11-02｜測試／程式審查｜Story 2.4 兩輪三人審查

- Story／範圍：2.4（PR #29）
- 工具：Claude Code（Opus 5.5）＋ bmad-build（Blind Hunter、Edge Case Hunter、Verification Gap，兩輪）
- 怎麼用：每輪三個審查者各自只看 diff，主代理逐筆查證後分類
- AI 產出：第一輪 20 筆（1 筆 intent_gap 導致還原重做，10 筆改寫進 spec 的 Design Notes、1 筆延後）；第二輪 17 筆（1 筆 intent_gap 經人同意當小修正，7 筆修正、2 筆延後）；共 28 列記在 Review Triage Log
- 人做了什麼：兩次決定倒數文字；決定第二次不還原重做
- 驗證：修正後全部測試通過；第二輪修正的「deadline 改變時閃錯數字」先確認測試在修正前會失敗
- 問題與修正：審查抓到的 AI 錯誤包括：報名開始倒數寫成「截止」、歸零又寫「已截止」（兩次都源自 spec）；分頁型別在 5.8 合併後會讓別人的 PR typecheck 失敗；離開賽事頁後分頁標題沒有還原；公開 API 的時間欄位對調也不會有測試失敗。審查者宣稱 S2 漏了優先期結束倒數，主代理對照 epics.md 判定該倒數在主辦方的 S27，屬誤報
- 成熟度：L4（多個審查者＋主代理查證＋測試驗證；需要決定的事回到人）
- 證據：spec 的 Review Triage Log、Spec Change Log、`deferred-work.md`

### 2026-11-02｜測試／CI｜Story 2.2 修正 CI 失敗：兩個 Alembic head

- Story／範圍：2.2（PR #15）
- 工具：Claude Code（Opus 5.5），未經 BMAD
- 怎麼用：只下「2.2 給我修好」，AI 自己找出 PR #15、讀 CI log 與組員留言，判斷要修什麼
- AI 產出：遷移檔 `e4b8c1d2a6f7` 的 `down_revision` 與檔頭 `Revises:` 改成 1.7 的 `c7e2a4d9b8f1`（2 行）；更新 PR 說明的遷移順序
- 人做了什麼：同意 commit、push 並更新 PR 說明
- 驗證：容器內 `alembic heads` 只剩一個 head；後端測試 1002 個通過、1 個失敗，失敗的是寄信測試，因第一次只啟動 db 與 backend、沒有 mailpit，補上 mailpit 後重跑該測試檔 26 個全過；ruff check 與 format 通過
- 問題與修正：本機 `story/2-2` 落後遠端 3 個 commit（A 已合併 main），AI 先比對遠端才發現，改為同步後再修，避免在舊版上修改；為了不蓋掉使用者正在跑的 2.4 容器，AI 另開 git worktree，並用暫時的 compose 設定清掉對外 port，在獨立的 compose 專案跑測試
- 成熟度：L3（AI 依 CONTRIBUTING 第 4 節與審查意見修正，人決定是否推上去）
- 證據：PR #15、CI run 41384713533（修正前失敗）

### 2026-11-03｜需求／設計｜Story 2.4 第二階段 spec：狀態徽章與申請主辦方 banner

- Story／範圍：2.4 第二階段（第 1、2 項；PR 未開）
- 工具：Claude Code（Opus 5.5）＋ bmad-build，由另一個 Claude Code session 交辦
- 怎麼用：依 deferred-work 的 2.4 第二階段項目、第一階段 spec、epic-2-context 與 DESIGN／EXPERIENCE 產生 spec
- AI 產出：`spec-2-4-status-badge-and-organizer-banner.md`（I/O Matrix 8 列）；1 個 Open Question（banner 文字與按鈕的兩種寫法）
- 人做了什麼：選定 banner 文字「想辦賽事？」、按鈕「申請成為主辦方」；核准 AI 自行決定的三件事（關閉狀態依帳號分開、S2 總覽「狀態」欄也換徽章、S1 分組標題維持文字）；決定第 3 項等 PR #31 合併再做
- 驗證：spec 經人核准後鎖定
- 問題與修正：AI 對照 DESIGN.md 後發現交辦內容「開放報名、進行中：live 加上進行中脈動」若照字面會讓開放報名也有脈動點，依設計表改為只有進行中有脈動點，寫進 spec。AI 第一次用 Git Bash 的 `python` 改 spec 沒有生效（這台電腦的 `python` 是 Windows 商店的別名，沒有報錯），檢查 `grep` 結果才發現，改用編輯工具
- 成熟度：L3（AI 依規格產出 spec，需要使用者察覺的選擇回到人決定）
- 證據：spec 的 Decisions

### 2026-11-03｜程式／程式生成｜Story 2.4 第二階段：S1、S2 狀態徽章與申請主辦方 banner

- Story／範圍：2.4 第二階段（PR 未開）
- 工具：Claude Code（Opus 5.5）＋ bmad-build（實作子代理）
- 怎麼用：核准 spec 後由實作子代理依 spec 實作，審查後再由同一個子代理修正
- AI 產出：新增 `TournamentStatusBadge.tsx`、`OrganizerApplyBanner.tsx`（`useOrganizerApplyBanner` hook）；修改 `status.ts`、`TournamentList.tsx`、`TournamentPage.tsx`、`TournamentOverview.tsx`；2 個測試檔共 20 個測試；`deferred-work.md` 新增 2 筆
- 人做了什麼：核准 spec；交辦時指定原本的延後項目不可刪除
- 驗證：前端 typecheck、biome、build 通過；單元測試 49 個檔、562 個測試全部通過（`--maxWorkers=4`）；子代理以 375 px 在瀏覽器量 S1、S2 的 `scrollWidth` 為 375
- 問題與修正：實作子代理把交辦時明確要求保留的 2.4 第二階段延後項目刪掉，主代理比對 `deferred-work.md` 的 diff 發現並還原。子代理為了實測 banner，自行連到另一個 session 的 docker 堆疊並各建了一個測試帳號（未刪除），回報後主代理要求之後不再這樣做
- 成熟度：L4（spec → 子代理實作 → 主代理比對 diff → 自動測試）
- 證據：spec 的 Implementation Notes、commit 未記錄

### 2026-11-03｜測試／程式審查｜Story 2.4 第二階段三人審查

- Story／範圍：2.4 第二階段（PR 未開）
- 工具：Claude Code（Opus 5.5）＋ bmad-build（Blind Hunter、Edge Case Hunter、Verification Gap）
- 怎麼用：三個審查者各自只看 diff，主代理逐筆查證後分類
- AI 產出：16 筆發現（Blind 13、Edge 3、Gap 0）；5 筆修正、1 筆延後、10 筆不處理，記在 spec 的 Review Triage Log
- 人做了什麼：未記錄（審查分類由 AI 完成，待人在 PR 審查時確認）
- 驗證：修正後前端 typecheck、biome、build 通過，單元測試 562 個全部通過
- 問題與修正：審查抓到 banner 元件自己包一個 `PageBannerSlot`，S1 頁面失去「同頁最多一則」的控制，與 spec 不符，改成 hook 由頁面擁有 slot。主代理修正後單獨重跑新測試時，S2 的徽章測試固定失敗（路由延遲載入的冷啟動超過 1 秒），全部一起跑時剛好通過，實作子代理與審查者都沒發現；比照既有測試加上預先載入後通過。審查者宣稱「未驗證 Email 的帳號點 banner 會卡住」，主代理查 S15 確認會引導去驗證，判定為誤報
- 成熟度：L4（多個審查者＋主代理查證＋測試驗證）
- 證據：spec 的 Review Triage Log、`deferred-work.md`
### 2026-11-02｜需求／驗收條件｜Story 2.2 第二階段 spec：S25、S26、S27 畫面

- Story／範圍：2.2 第二階段（PR 未建立）
- 工具：Claude Code（Opus 5.5）＋ bmad-build（另一個 session 交辦，在獨立 worktree 進行）
- 怎麼用：AI 先用 `gh pr list --state all` 確認沒有重複；接著讀 epic-2-context、第一階段 spec、epics.md 的 2.2 AC、EXPERIENCE.md、1.8 的元件與後端驗證規則，寫成 spec
- AI 產出：`spec-2-2-organizer-tournament-ui.md`，含 15 列 I/O Matrix 與 Code Map；從 origin/main 開 `story/2-2-ui` 分支
- 人做了什麼：決定優先期以「小時」輸入，預設 24（UX 文件標為未定）；決定 spec 約 3000 tokens 超過建議值也不拆；核准 spec
- 驗證：spec 經人核准後鎖定
- 問題與修正：交辦時 worktree 停在別人進行中的 PR #30（2.1 第二階段）分支上，AI 改從 origin/main 開新分支，避免把未合併的內容帶進來。AI 調查時發現 UX 的 reconcile 文件把優先期單位列為未定，沒有自己假設，改問人
- 成熟度：L3（AI 依既有規格整理 spec，未定事項交給人決定）
- 證據：spec 的 Decisions、Code Map

### 2026-11-02｜程式／程式生成｜Story 2.2 第二階段：S25 我的賽事、S26 建立賽事、S27 賽事總覽

- Story／範圍：2.2 第二階段（PR 未建立）
- 工具：Claude Code（Opus 5.5）＋ bmad-build（實作子代理）
- 怎麼用：核准 spec 後，由沒有對話脈絡的子代理只依 spec 實作；主代理讀完整 diff 再對照 Tasks 與 I/O Matrix 驗收
- AI 產出：只改前端。新增 3 個畫面元件、`TournamentStatusBadge`、主辦方的查詢與 mutation、側欄設定、`taipeiLocalToIso`（台北時間轉 UTC）、3 個路由檔，並改寫 1.8 的 S25 佔位頁；新增測試檔 `organizer-tournaments.test.tsx`；從 deferred-work 刪掉 2.2 的兩筆
- 人做了什麼：核准 spec，其餘由流程完成
- 驗證：在 worktree 自建的前端映像中跑 build、typecheck、biome 都通過；單元測試 45 個檔案、535 個全部通過
- 問題與修正：worktree 沒有 `.env`，而且使用者的主資料夾已啟動同名 compose 專案，子代理沒有照 spec 跑 `docker compose`，改用 `docker build` 建獨立映像驗證，避免動到共用容器。另外，用 bind mount 跑測試時，Windows 檔案系統太慢，各檔第一個測試會逾時，與本次改動無關。動到 A 的測試檔 `backoffice-layout.test.tsx`，把佔位頁的斷言改成新行為，要在 PR 說明列出
- 成熟度：L4（spec → 子代理實作 → 自動測試，主代理依 diff 驗收）
- 證據：spec 的 Tasks、Implementation Notes；commit 未記錄

### 2026-11-02｜測試／程式審查｜Story 2.2 第二階段三人審查

- Story／範圍：2.2 第二階段（PR 未建立）
- 工具：Claude Code（Opus 5.5）＋ bmad-build（Blind Hunter、Edge Case Hunter、Verification Gap）
- 怎麼用：三個審查者各自只看 diff，主代理逐筆查證、分類後，交回同一個實作子代理修正
- AI 產出：共 23 筆，Blind Hunter 13、Edge Case Hunter 7、Verification Gap 2＋1。其中 9 筆修正（含補測試），14 筆經查證不處理（6 筆誤報），0 筆延後；逐筆記在 Review Triage Log
- 人做了什麼：無，審查與修正都在流程內完成
- 驗證：修正後全部重新驗證，build、typecheck、biome 都通過，單元測試由 531 個增為 535 個，全部通過
- 問題與修正：
  - 審查抓到 AI 實作的錯誤：
    - 驗證期間連按「建立賽事」，或連按名額確認鈕，會呼叫兩次 API，建立重複的賽事。
    - 送出失敗後修正 BO 或開賽時間，每輪間隔、報名截止欄位的舊錯誤不會更新。
    - 背景重抓遊戲清單失敗時，即使有快取也會停用選單。
    - 直播連結長度以 UTF-16 計算，與後端算法不同。
    - 確認對話框的註解寫錯順序。
    - 頁碼超出的修正與 `GAME_NOT_FOUND` 重抓都沒有測試；把網址頁碼修正拿掉時，有賽事的主辦方會看到空狀態，測試卻照樣通過。
  - 修正連按時，子代理發現照主代理的建議在 `onSettled` 解鎖，測試中仍會送出兩次，改成只在失敗時解鎖。
  - 誤報：審查者認為 `datetime-local` 帶毫秒會被拒絕，但沒有設定 `step` 時瀏覽器的值只到分鐘。
- 成熟度：L4（多個審查者＋主代理查證＋測試驗證）
### 2026-11-02｜需求／設計｜Story 2.1 第二階段 spec：S36 遊戲設定與學校清單畫面

- Story／範圍：2.1 第二階段（分支 `story/2-1-ui`，PR 未建立）
- 工具：Claude Code（Opus 5.5）＋ bmad-build（Explore 子代理調查 1.8 的後台版面與前端寫法）
- 怎麼用：問 AI「2.1 現在可以動工了嗎」，AI 確認 1.8 已合併、沒有人重複後，以 bmad-build 依 epic-2-context、第一階段 spec 與 UX 文件產生第二階段 spec
- AI 產出：`spec-2-1-s36-game-settings-and-school-list-ui.md`（I/O Matrix 10 列）；1 個需要人決定的問題（側欄入口兩個項目或一個項目＋Tabs）
- 人做了什麼：選擇側欄放兩個項目；核准 spec；審查時決定遊戲列表「點名稱」進編輯頁即可，不做點整列
- 驗證：spec 經人核准後鎖定；兩個決定都寫進 spec 的 Decisions
- 問題與修正：AI 寫的凍結區塊自相矛盾：I/O Matrix 寫「點列進編輯頁」，Never 又寫「不改 1.8 既有元件」，而 1.8 的 Data table 沒有列點擊功能。實作子代理只能做名稱連結，Blind Hunter 審查時指出偏離凍結區塊，交由人決定後記入 Decisions。spec 長度約 7,400 字元，超過 BMAD 建議的上限，AI 提出後人選擇保留整份
- 成熟度：L3（AI 依既有規格產出 spec，規則由人決定）
- 證據：spec 的 Decisions、Review Triage Log #8

### 2026-11-02｜程式／程式生成｜Story 2.1 第二階段：S36 遊戲設定與學校清單畫面

- Story／範圍：2.1 第二階段（分支 `story/2-1-ui`）
- 工具：Claude Code（Opus 5.5）＋ bmad-build（不帶對話脈絡的實作子代理）
- 怎麼用：核准 spec 後，由實作子代理只依 spec 實作；主代理讀 diff 逐項核對任務與 I/O Matrix 的測試覆蓋
- AI 產出：新增 13 個前端檔案（遊戲列表、新增／編輯頁與共用表單、學校清單與 Dialog、4 個路由、側欄 2 個項目、重新產生 `routeTree.gen.ts`）；單元測試 2 個檔案、24 個
- 人做了什麼：核准 spec；確認實作時自訂的畫面文字與行為（學校空狀態文案、新增時不預選 BO、編輯後留在編輯頁）
- 驗證：主代理在獨立的 compose 專案重新 build 後執行，前端 build、typecheck、Biome 通過，單元測試 30 個檔案、329 個全過
- 問題與修正：子代理的回報與 diff 一致；它主動在 Implementation Notes 列出 spec 沒規定、由它自行決定的 5 件事，讓人確認
- 成熟度：L4（spec → 子代理實作 → 主代理依 diff 核對 → 自動測試）
- 證據：spec 的 Tasks、Implementation Notes；commit 未記錄

### 2026-11-02｜測試／程式審查｜Story 2.1 第二階段：三個審查者審查與修正

- Story／範圍：2.1 第二階段（分支 `story/2-1-ui`）
- 工具：Claude Code（Opus 5.5）＋ bmad-build（Blind Hunter、Edge Case Hunter、Verification Gap）
- 怎麼用：三個審查者各自只看 diff（Edge Case Hunter 最後才讀 spec），主代理逐筆查證後分類
- AI 產出：28 筆發現；12 筆修正、1 筆交由人決定、1 筆誤報、14 筆不處理（理由記在 spec 的 Review Triage Log），沒有延後項目；新增 9 個測試（S36 測試由 24 個增為 33 個）
- 人做了什麼：決定 1 筆凍結區塊的衝突（點名稱即可）
- 驗證：修正後前端 build、typecheck、Biome 通過，單元測試 338 個全過；後端 1003 個測試全過、覆蓋率 96%，lint 通過
- 問題與修正：審查找到實作的 3 個實際問題：網址的遊戲 id 不是 UUID 時後端回 422，畫面顯示英文驗證訊息；已載入後背景重抓失敗，表單被錯誤畫面取代，未儲存的修改消失；注音輸入法打出的全形數字「５」被判為「請輸入整數」。另外段位名稱比對用 `toLowerCase()`，後端用 `casefold()`，ß 與 SS 前端會放行。「路由產生檔沒有被審查」一筆為誤報：產生檔刻意不放進審查的 diff，build 通過。主代理在獨立的 compose 專案驗證時重新 build 了共用名稱的 `flow-backend:latest` 映像，事後才發現 compose 檔固定了這個映像名稱
- 成熟度：L4（多個審查者＋主代理查證＋測試驗證，人只決定凍結區塊）
- 證據：spec 的 Review Triage Log

### 2026-11-03｜測試／測試個案修正｜Story 2.4 第二階段：依 PR #32 審查加強 banner 測試

- Story／範圍：2.4 第二階段（PR #32）
- 工具：Claude Code（Opus 5.5），未經 BMAD，由另一個 Claude Code session 轉交
- 怎麼用：照 D 在 PR #32 的審查意見第 1、2 點修改測試，再用突變檢查確認測試會失敗
- AI 產出：`organizer-apply-banner.test.tsx` 的 `settle()` 改成等 QueryClient 中帳號與申請查詢的狀態落定才斷言；加上 `beforeAll` 預先載入 S1
- 人做了什麼：D 審查時指出「不顯示」的測試可能在查詢 pending 時空過；使用者決定處理第 1、2 點、第 3 點不做
- 驗證：3 種突變（申請條件兩種、帳號條件一種）各自讓對應測試失敗，還原後 11 個全過；前端 typecheck、biome、build 通過，單元測試 662 個中 661 個通過，失敗的是 2.1 的 `admin-games.test.tsx` 偶發逾時，單獨跑全過
- 問題與修正：這是先前 AI 寫的測試的缺陷，三個 AI 審查者都沒抓到，由組員 D 在 PR 審查發現。AI 修改時第一版用了 `.at(-1)`，vitest 能跑但 typecheck 失敗（專案的 lib 設定沒有 ES2022），跑完整檢查才發現，改成索引取值
- 成熟度：L3（AI 依人的審查意見修正，並以突變檢查驗證）
- 證據：PR #32 的 review、spec 的 Implementation Notes

### 2026-11-04｜程式／程式生成｜Story 2.4 第二階段第 3 項：S1 空狀態對主辦方顯示「建立賽事」

- Story／範圍：2.4 第二階段第 3 項（PR 未開）
- 工具：Claude Code（Opus 5.5）＋ bmad-build（oneshot 路線、Blind Hunter 審查），由另一個 Claude Code session 轉交
- 怎麼用：PR #31（S26）合併後，依 deferred-work 那筆與 EXPERIENCE.md〈通用狀態〉以 oneshot spec 實作，主辦方判斷沿用 banner 的帳號查詢
- AI 產出：`spec-2-4-s1-empty-create-tournament.md`；新增 `CreateTournamentButton.tsx`（從 S25 抽出共用）；修改 `TournamentList.tsx`、`OrganizerTournamentsPage.tsx`；測試檔 1 個、5 個測試
- 人做了什麼：決定開始做第 3 項，指定至少涵蓋主辦方、一般帳號、未登入三種身分
- 驗證：突變檢查（按鈕改為一律顯示時 2 個測試失敗）；typecheck、biome、build 通過；單元測試 703 個中 701 個通過，失敗的 2 個（2.1、2.2 的第一個測試）是本機負載下的冷啟動逾時，單獨跑全過
- 問題與修正：AI 第一版在 S1 手刻空狀態，Blind Hunter 指出 S25 與 UX-DR17 都用共用的 `EmptyState`，改用後所有人看到的 S1 空狀態也一併統一；另補上「帳號載入失敗」的測試、刪掉多餘的 re-export。審查共 9 筆：3 筆修正、6 筆不處理（理由在 spec）
- 成熟度：L4（spec → 實作 → 審查者 → 突變檢查與自動測試）
- 證據：spec 的 Implementation Notes、Review Triage Log
### 2026-11-03｜測試／程式審查｜Story 2.1 依組長審查補測試與無障礙名稱

- Story／範圍：2.1 第二階段的審查後續（PR #30 已合併，另開修正 PR）
- 工具：Claude Code（Opus 5.5），未經 BMAD
- 怎麼用：AI 讀 A（@max930000）在 PR #30 的審查意見，照意見修正，並把要延後的項目記下來
- AI 產出：「編輯」「修正名稱」按鈕的無障礙名稱帶上遊戲名稱與學校名稱（2 個元件）；新增 1 個測試：已載入、改了欄位之後，背景重抓失敗，表單與改到一半的值仍保留；更新 5 處依舊按鈕名稱尋找元素的測試；`deferred-work.md` 新增 1 筆「防連點沒有測試」
- 人做了什麼：決定先做 PR #30 的後續修正，再做 2.4 第 3 項
- 驗證：前端 build、typecheck、Biome 通過；單元測試 55 個檔案、699 個全過（4 個 worker）。把 `EditGamePage` 的判斷改回「先看錯誤、再看資料」後，新測試失敗；改回來後通過
- 問題與修正：A 在審查中指出，S36 審查時補的測試只涵蓋「第一次載入就失敗」，沒有涵蓋 PR 說明中標為風險最高的「已載入後背景重抓失敗」，把判斷順序改回去，現有測試仍全部通過。AI 先前把兩種情境當成同一件事，主代理核對時也沒有發現。這次 AI 寫的新測試，第一版用「表單元素存在」當作等待條件，但表單本來就在畫面上，等於沒有等到重抓的錯誤，自行檢查後改成等請求結束、畫面重新渲染。另外 Biome 抓到一處換行格式不合規則
- 成熟度：L3（AI 依人的審查意見修正，並以故意改壞程式碼的方式確認測試有效）
- 證據：PR #30 的 A 審查意見；commit 未記錄

### 2026-11-04｜需求／設計｜Story 2.7 第一階段 spec：邀請裁判的後端

- Story／範圍：2.7 第一階段（分支 `story/2-7`，PR 未建立）
- 工具：Claude Code（Opus 5.5）＋ bmad-build
- 怎麼用：接續 11/2 的 spec 草稿，AI 查 planning 文件後提出兩個開放問題；實作後又提出兩個新問題
- AI 產出：`spec-2-7-referee-invitation.md` 的 Decisions 4 條、I/O 矩陣新增 2 列（主辦方接受 409、已結束／已取消 409）
- 人做了什麼：決定主辦方不能接受自己賽事的裁判邀請（沒有裁判時由主辦方代登）；已結束、已取消拒絕；第一階段就重新產生前端 client；已是裁判的人用過期連結維持 409
- 驗證：spec 經人核准後鎖定；決定都寫進 Decisions
- 問題與修正：AI 查遍 PRD、epics、架構、UX，確認文件沒有規定「主辦方能否當裁判」，才交給人決定。人的第一次回答提到「改由選手自己登錄比分」，與 FR-26 衝突，AI 沒有照做，而是先確認意思。AI 把人沒有回答的「範圍維持兩階段」自行寫進 Decisions，寫完後自己發現並刪除。草稿凍結區塊寫「第一階段不重新產生 client」，AI 實作後讀 CI 設定才發現這樣 CI 一定失敗（2.1、2.2 都有產生），由人改為要產生。草稿的遷移 `down_revision` 也已經過時（main 之後多了 4 支遷移）
- 成熟度：L3（AI 依既有規格產出 spec，規則由人決定）
- 證據：spec 的 Decisions

### 2026-11-04｜程式／程式生成｜Story 2.7 第一階段：裁判邀請資料表、5 支 API、is_referee／list_referees

- Story／範圍：2.7 第一階段（分支 `story/2-7`）
- 工具：Claude Code（Opus 5.5）＋ bmad-build（實作子代理）
- 怎麼用：核准 spec 後，由不帶對話脈絡的實作子代理只依 spec 實作；主代理讀 diff 逐項核對
- AI 產出：`referee_invitation`、`tournament_referee` 兩張表與 1 支遷移；5 支 API；tournaments 6 個公開函式；`core.authz` 2 個裁判判斷函式；identity 只新增 `get_display_names`；重新產生 `frontend/src/client`（新增 382 行）；測試 2 個檔案
- 人做了什麼：核准 spec；實作中回答 2 個新問題
- 驗證：子代理回報 1489 個測試通過；主代理讀 diff 確認檢查順序與兩個決定都有實作，I/O 矩陣每列都有測試
- 問題與修正：子代理自己抓到 3 個錯誤：以 `rowcount` 判斷是否新增裁判，結果判斷錯誤、少寫操作紀錄，冪等測試抓到後改用 RETURNING；推進凍結時鐘 7 天後 access token 過期，改成重新登入；ruff format 順手改到別人的 2 個測試檔，已還原。實作期間 `story/2-7` 被快轉到新的 main，主代理產生審查 diff 時發現混入 PR #37、#38 的檔案，改成和 HEAD 比對
- 成熟度：L4（spec → 子代理實作 → 主代理依 diff 核對 → 自動測試）
- 證據：spec 的 Implementation Notes；commit 未記錄

### 2026-11-04｜測試／程式審查｜Story 2.7 第一階段三個審查者審查與修正

- Story／範圍：2.7 第一階段（分支 `story/2-7`）
- 工具：Claude Code（Opus 5.5）＋ bmad-build（Blind Hunter、Edge Case Hunter、Verification Gap）
- 怎麼用：三個審查者各自只看 diff，主代理逐筆查證後分類
- AI 產出：21 筆發現；10 筆修正、1 筆延後、1 筆誤報、7 筆不處理，另 2 筆與其他筆重複（理由記在 spec 的 Review Triage Log）；測試增為 `test_referees.py` 35 個測試函式、`test_authz.py` 4 個
- 人做了什麼：未記錄（分類由 AI 完成，待組員在 PR 審查時確認）
- 驗證：修正後後端 1495 個測試全過、覆蓋率 97%；lint（mypy、ty、ruff）通過；Alembic 只有一個 head；前端 typecheck、build、Biome 通過
- 問題與修正：兩個審查者指出可能死結：接受邀請先以 FOR SHARE 鎖邀請，新增裁判時的外鍵檢查要對賽事列取 FOR KEY SHARE；重新產生邀請先以 FOR UPDATE 鎖賽事，再更新邀請，兩邊交叉等待。主代理查到 `lock_tournament` 確實是 FOR UPDATE，兩個外鍵都指向 `tournament`，判定成立。實作子代理在 spec 寫的「接受不鎖賽事就不會死結」是錯的，改成兩邊都先鎖賽事。原本的併發測試用 `sleep(0.5)` 判斷「另一邊在等鎖」並不可靠，改成查 `pg_stat_activity`。子代理自己承認，新增的反方向測試沒有直接重現舊程式的死結（要在 service 中間插入停點）。token 長度上限改變了 OpenAPI，client 又重新產生一次
- 成熟度：L4（多個審查者＋主代理查證＋測試驗證）
- 證據：spec 的 Review Triage Log、`deferred-work.md`
### 2026-11-04｜程式／程式生成｜Story 7.1 示範資料的 tournaments 步驟

- Story／範圍：7.1 第二階段的 tournaments 步驟（B 負責；分支 `story/7-1-tournaments`）
- 工具：Claude Code（Opus 5.5）＋ bmad-build（實作子代理、Blind Hunter、Edge Case Hunter、Verification Gap）
- 怎麼用：D 請 B 補上建立示範賽事並寫入 `context.tournament_to_draw` 的步驟；AI 查 planning 文件後列出 4 個開放問題（每題附建議值），人決定後由子代理實作，主代理接手驗證，三個審查者審查
- AI 產出：`demo_data/tournaments.py`（兩款遊戲＋段位表＋「FLOW 校園盃 特戰英豪」）；`STEPS` 新增一行；測試 1 個檔案；`deferred-work.md` 拆出只剩 C 的 registration 那一筆，並新增 1 筆延後項目
- 人做了什麼：決定示範賽事維持開放報名（不照 D 原本說的「已截止報名」，避免狀態和未來的截止時間矛盾）、不放直播連結（與 7.1 AC 不同，理由是一般賽事通常沒有）、遊戲與段位數值與賽事時間採 AI 的建議值；核准 spec
- 驗證：以 compose 實際啟動，log 顯示建立兩款遊戲與賽事，competition 步驟從「No demo tournament to draw」變成 `REGISTRATION_UNAVAILABLE`（等 C）；後端 1477 個測試全過、覆蓋率 97%，lint 通過
- 問題與修正：AI 發現 D 要的「已截止報名」和 2.2 的「報名截止必須晚於現在」互相矛盾，查到 D 的 `draw` 也接受開放報名，交給人選擇。人第一次只回答了一題，AI 沒有把其他建議值當成決定，而是再確認一次。實作子代理在驗證階段停滯 10 分鐘被中止（本機 `python` 是 Microsoft Store 空殼），主代理接手。接手後發現 A 的 `test_init_twice_keeps_demo_account_count` 失敗：它把所有含 `already exists, skipped` 的 log 都算成帳號數；沒有改 A 的測試，而是把本步驟對既有遊戲與賽事的 log 改成較準確的 `reused`。自己的兩個測試單獨跑會過、全部跑會失敗，原因是測試資料庫有併發測試提交的資料，改成只看示範資料自己的遊戲與操作紀錄。審查 14 筆：6 筆修正（包括測試與註解宣稱 savepoint 會撤銷資料，但實際上沒有東西可撤銷）、1 筆延後（保留資料庫超過 7 天會沿用過期賽事）、2 筆誤報、5 筆不處理
- 成熟度：L4（spec → 子代理實作 → 主代理驗證 → 多個審查者 → 測試）
- 證據：`spec-7-1-tournaments-demo-step.md` 的 Decisions、Implementation Notes、Review Triage Log；commit 未記錄

### 2026-11-04｜專案管理與流程／文件｜依 D 的審查補示範資料說明

- Story／範圍：7.1 tournaments 步驟（PR #42）的審查後續
- 工具：Claude Code（Opus 5.5），未經 BMAD
- 怎麼用：使用者問「所有留言都有看嗎」，AI 承認先前只看了開著的 PR、每則只讀前 200 字，補查今天有更新的 17 個 PR 全部留言（含行內），找出 PR #42 的 D 審查有兩點建議還沒處理
- AI 產出：README 示範資料段落更新（遊戲與示範賽事已存在、Demo 前 `docker compose down -v`）；`demo_data/__init__.py` 擴充說明新增「略過訊息不要用 `already exists, skipped`」；刪除已完成的 2.4 第二階段延後項目
- 人做了什麼：要求先做這個小 PR
- 驗證：ruff check、format 通過；只改說明文字
- 問題與修正：AI 前一次回報「所有留言都看過」時，實際只查了開著的 PR、截斷長度，也沒查行內留言與已合併 PR，漏掉 PR #42、#38 的審查內容；被使用者追問後才補查並修正
- 成熟度：L2（AI 產出文件修改，範圍由人決定）
- 證據：PR #42 的 D 審查；commit 未記錄

### 2026-11-05｜設計／介面約定｜Epic 6 disputes 模組介面約定（提議）

- Story／範圍：Epic 6 前置（6.1、6.2、6.4、6.5），CONTRIBUTING 6.5；分支 `docs/disputes-contract`
- 工具：Claude Code（Opus 5.5），未經 BMAD
- 怎麼用：AI 讀 epic-6-context、架構 D-5、competition 與 tournaments 約定，並直接查 disputes 骨架、competition 的場次狀態轉換表、registration 的報名狀態轉換表與 `core.storage`，寫出約定提議
- AI 產出：`contracts/disputes.md`（Appeal、Report 欄位；disputes 公開函式 11 個、API 11 支、錯誤碼、事件 4 個；B 在 competition 新增的 5 個函式與用到 D 的函式；registration 需要的 6 個函式，其中 2 個新增；6 個待確認事項）；`contracts/README.md` 加一列
- 人做了什麼：同意開 docs PR，待確認事項請 C、D、A 在 PR 回覆
- 驗證：未記錄（約定文件，待 C、D 審查）
- 問題與修正：AI 起初在約定裡寫「請 D 在 `MatchRead` 補上 `outcome`」，查 competition models 後發現欄位已存在，刪掉這一列；也查證 registration 的轉換表已允許四種報名狀態轉為 `disqualified`、competition 已允許申訴相關的場次轉換，把原本寫成「請確認」的兩項改為已確認
- 成熟度：L3（AI 依既有規格與程式產出介面，人與組員決定）
- 證據：`contracts/disputes.md`
### 2026-11-05｜需求／設計｜Story 2.7 第二階段 spec：S31 裁判管理與 S23 接受邀請

- Story／範圍：2.7 第二階段（分支 `story/2-7-ui`）
- 工具：Claude Code（Opus 5.5）＋ bmad-build（Explore 子代理調查前端）
- 怎麼用：AI 依 epic-2-context、第一階段 spec 與延後項目寫 spec，列出 3 個開放問題（各附建議）
- AI 產出：`spec-2-7-s31-s23-referee-ui.md`（I/O 矩陣 16 列、Decisions 3 條）
- 人做了什麼：三題都選建議：接受後留在原頁並連到 S13、後端加 `accepting` 欄位（順便清掉第一階段延後項目）、產生新連結前先確認
- 驗證：spec 經人核准後鎖定
- 問題與修正：epic-2 context 之後有 C 的 commit 動到 planning 文件卻沒標 `Epic-Context: unaffected`；AI 查到它改的是候補遞補規則，epic-2 context 完全沒有這些內容，沿用現有 context 並寫進 Implementation Notes，沒有重新產生（避免與其他人的版本衝突）。調查時發現接受與預覽的回應都沒有 tournament_id，連不到 S2，交給人決定接受後的去處
- 成熟度：L3（AI 依既有規格產出 spec，人做決定）
- 證據：spec 的 Decisions、Implementation Notes

### 2026-11-05｜程式／程式審查｜Story 2.7 第二階段：S31、S23 畫面與 `accepting` 欄位

- Story／範圍：2.7 第二階段（分支 `story/2-7-ui`）
- 工具：Claude Code（Opus 5.5）＋ bmad-build（實作子代理、Blind Hunter、Edge Case Hunter、Verification Gap）
- 怎麼用：子代理只依 spec 實作並在瀏覽器實測；三個審查者審 diff；主代理逐筆查證、交回子代理修正，最後自己跑完整驗證
- AI 產出：後端兩個 schema 新增 `accepting`＋4 種賽事狀態的測試；前端 S31、S23 兩頁、兩支路由、側欄「裁判」、`referee-queries.ts`；單元測試 1 個檔案（26 個測試）；重新產生 client
- 人做了什麼：核准 spec
- 驗證：前端 build、typecheck、Biome 通過，單元測試 62 個檔案、824 個全過；後端 1923 個全過、覆蓋率 97%，lint 通過，單一 head；重新產生的 client 與提交版本相同
- 問題與修正：子代理在瀏覽器實測時抓到單元測試漏掉的 bug：產生的 client 把 `null` 回應換成 `{}`，從未產生過邀請時 S31 顯示空白連結與「賽事已結束」，單元測試因 mock 成 `null` 而沒發現；改為有 `token` 才算有邀請，mock 也改成 `{}`。審查 19 筆：11 筆修正（公開頁連帶載入主辦方頁的程式、接受失敗後卡片沒更新、背景重抓失敗蓋掉成功畫面、賽事未載入前按鈕可按等），1 筆延後（S31 與 D 的 S30 各定義一次同一個裁判名單查詢 key），5 筆不處理，2 筆誤報。主代理驗證時第一次跑 `generate-client.sh` 因工作區沒有 `.env` 而沒有執行，輸出卻顯示「client unchanged」，AI 看到錯誤訊息後判定那次比對無效，改用 `COMPOSE_ENV_FILES` 指向主資料夾的 `.env` 重跑
- 成熟度：L4（spec → 子代理實作與實測 → 多個審查者 → 主代理驗證）
- 證據：spec 的 Review Triage Log、Implementation Notes；commit 未記錄

### 2026-11-07｜程式／程式審查｜審查 D 的 #56：Story 4.1 S27 抽籤按鈕與抽籤狀態

- Story／範圍：4.1 S27（D 的 PR #56，18 個檔案、+1459／-22 行；B 因 CODEOWNERS 的 `features/tournaments/` 被指定審查）
- 工具：Claude Code（Opus 5.5）＋ bmad-code-review（Blind Hunter、Edge Case Hunter、Verification Gap、Acceptance Auditor）
- 怎麼用：以 PR 的 spec（`spec-4-1-s27-draw-button.md`）與 `contracts/competition.md`、`epic-4-context.md` 為依據跑四個審查者；主代理逐筆對照程式核對、篩選，擬好審查意見，人確認後送出 approve
- AI 產出：四個審查者共 26 點（Blind Hunter 13、Acceptance Auditor 6、Edge Case Hunter 7、Verification Gap 0）；核對後留 3 點（中 1：停留在 S27 時抽籤狀態不會自動更新；低 2：合約的鎖順序與程式不一致、draw-status 那列少寫 503），排除 23 點；一份審查意見
- 人做了什麼：決定審查整份 diff（不只 tournaments 部分）；確認審查意見後送出 approve
- 驗證：每個留下的發現都回到程式與合約核對；Verification Gap 確認 diff 的每個改動都有會失敗的測試
- 問題與修正：審查者有數點誤判，主代理核對後排除：Blind Hunter 說抽籤後公開頁面快取會停在「尚未抽籤」，但專案的 QueryClient 預設 staleTime 為 0，換頁就重抓；Blind Hunter 也說合約沒寫這個 GET 會鎖賽事，實際合約有寫「先 `lock_tournament`」；Edge Case Hunter 說 `can_draw=false`、`reason=null` 會讓按鈕無說明地停用，以及主辦方在兩次讀取間被換人，後端都不會產生這種情況。工作階段中途中斷，Edge Case Hunter 沒跑完，重建 diff 確認程式沒變後重跑。bmad-code-review 的步驟要把發現寫進 spec 並改 sprint-status，但 PR 是 D 的，主代理改為只擬審查意見，不動別人的分支
- 成熟度：L4（多個審查者並行，主代理逐筆核對，人在送出前確認）
- 證據：PR #56 的審查意見（B，APPROVED，2026-11-07）

### 2026-11-07｜程式／程式審查｜審查 D 的 #57：6.2／6.5 前置的 competition 公開函式

- Story／範圍：6.2、6.5 前置（D 的 PR #57，5 個檔案、+802／-8 行；B 是這三個函式的呼叫端、disputes 約定 #55 的作者）
- 工具：Claude Code（Opus 5.5）＋ bmad-code-review（Blind Hunter、Edge Case Hunter、Verification Gap、Acceptance Auditor）
- 怎麼用：以 `spec-6-x-competition-hooks.md`、`contracts/disputes.md`、`contracts/competition.md` 為依據跑四個審查者；主代理對照 B 自己的 disputes 約定與程式逐筆核對，擬審查意見，人確認後送出 approve
- AI 產出：四個審查者共 16 點（Blind Hunter 12、Edge Case Hunter 4、Verification Gap 0、Acceptance Auditor 0 點違反、4 點備註）；核對後留 2 點低度約定文字建議（`get_replay_window` 的場次歸屬與主辦方由呼叫端檢查、`unassign_referee_if_member` 的狀態前提沒有在程式裡擋），另整理出 B 做 6.2 時要注意的呼叫順序（`check_replay_time` 要在 `clear_for_replay` 之前）
- 人做了什麼：確認審查意見後送出 approve
- 驗證：每個留下的發現都回到程式與約定核對；Verification Gap 確認改動都有會失敗的測試
- 問題與修正：Blind Hunter 說 `list_matches(fresh=True)` 會用資料庫的值蓋掉呼叫端還沒 flush 的修改，主代理查 `repository.list_matches` 與 Session 設定後判定為誤判：查詢前 autoflush 會先寫入；Edge Case Hunter 提的「季軍賽作廢時仍限制準決賽重賽時間」是 4.3 `_reschedule_window` 既有的行為，不是這個 PR 造成的
- 成熟度：L4（多個審查者並行，主代理逐筆核對，人在送出前確認）
- 證據：PR #57 的審查意見（B，APPROVED，2026-11-07）

### 2026-11-07｜需求／一致性檢查｜比對已實作的功能與原始規劃文件

- Story／範圍：Epic 1～5、7 已完成或進行中的 Story（1.1～1.5、1.7、1.8、2.1、2.2、2.4、2.7、3.1～3.4、3.6、4.1、4.3、4.4、4.6、5.1～5.6、5.8、7.1、7.2）與 Epic 6 現況
- 工具：Claude Code（Opus 5.5）＋三個唯讀子代理（依 Epic 分工）
- 怎麼用：子代理以 `epics.md`（套用期中版調整）、PRD、`EXPERIENCE.md`、架構文件為準，逐條對照 main 的程式與測試，區分「符合／部分符合／不符／未實作／有意偏離（已記錄）」；主代理抽查關鍵發現
- AI 產出：每個 Story 的 AC 對照表；7 個沒有追蹤的落差（S27 缺報名截止與優先期結束倒數、S12 缺下一場與優先期倒數、抽籤順延沒有提示主辦方、頒獎台與名次標記未做、比分登錄沒有併發測試、7.2 沒有操作紀錄斷言）、1 個過時的延後項目（5.2 第二階段）
- 人做了什麼：提出要檢查「做的東西跟原本文件是否相符」
- 驗證：主代理抽查 4 項：前端沒有 `podium` 元件、S12 沒有下一場資料、前端沒用到 `delayed_rounds`、S27 沒有 `Countdown`，都屬實；7 個落差尚未寫入 deferred-work
- 問題與修正：找到 B 自己負責的 2.4 有一條 AC（S27 倒數）在 2.2 第二階段 spec 寫「不做」、2.4 spec 只做 S2，兩邊都沒接到，Story 卻已標 done；這是流程上的缺口，不是 AI 這次的錯誤
- 成熟度：L3（AI 依既有規格逐條比對，人決定後續處理）
- 證據：未記錄（結果只在對話中，尚未寫入 deferred-work）

### 2026-11-07｜程式／程式生成｜Story 2.4 補遺：S27 報名開始、優先期結束、報名截止倒數

- Story／範圍：2.4 補遺（分支 `story/2-4-s27-countdown`，spec `_bmad-output/implementation-artifacts/spec-2-4-s27-countdowns.md`）
- 工具：Claude Code（Opus 5.5）＋ bmad-build（epic context 重新產生子代理、實作子代理、Blind Hunter、Edge Case Hunter、Verification Gap）
- 怎麼用：由文件比對找到的落差開 spec；主代理調查後寫 spec 並列出 2 個需要人決定的問題；子代理依 spec 實作；三個審查者審 diff；主代理逐筆核對、交回子代理補測試，最後自己在容器跑完整驗證
- AI 產出：`OrganizerTournamentOverview.tsx` 新增私有元件 `OrganizerStatusCountdowns`（沿用 2.4 的 `Countdown`、`registrationEndVariant`、`REGISTRATION_OPENING_TEXT`，不改 S2）；`organizer-tournaments.test.tsx` 新增〈S27 狀態倒數〉14 個測試，涵蓋 I/O 矩陣 7 個情境；sprint-status 註解；重新產生 `epic-2-context.md`（只多一行時間格式）
- 人做了什麼：決定尚未開放時 S27 也顯示「報名開始」倒數（照 EXPERIENCE.md）、優先期倒數歸零後直接隱藏（避免 2 分鐘後誤報逾時）；核准 spec
- 驗證：容器內 Biome 檢查 244 個檔案通過、型別檢查 0 錯誤、單元測試 63 個檔案 845 個全過；三個審查者共 15 點，3 點補測試（重抓失敗不重試也不換錯誤頁、尚未開放不顯示優先期倒數、徽章斷言檢查實際色調），12 點不處理（4 點誤判，8 點低度），0 點延後；375px 手動檢查未做
- 問題與修正：審查找出測試「看起來有驗、其實不會紅」的地方：倒數歸零後重抓的錯誤處理（`retry: false`、`.catch`）沒有任何失敗的測試，子代理補測試後以暫存副本拿掉 `retry: false` 確認新測試會失敗；徽章斷言只檢查屬性存在、不檢查值。Blind Hunter 建議把倒數規則搬到 `status.ts`，主代理判定會改到 S2，違反 spec 的 Never 而不採用。子代理第一次跑完整單元測試時有 1 個與本次無關的測試逾時，單獨重跑與全套重跑都通過；主代理最後重跑全套也通過。bmad-build 最後一步要 commit，依 CLAUDE.md「除非使用者要求，不要 commit」沒有執行
- 成熟度：L4（spec → 子代理實作 → 多個審查者 → 主代理核對與完整驗證，人在 spec 決策點介入）
- 證據：spec 的 Decisions、Implementation Notes、Review Triage Log；commit 未建立

### 2026-11-08｜程式／程式審查｜審查 D 的 #60：S27 抽籤狀態與 6.x 前置函式的審查後續

- Story／範圍：4.1 S27、6.2／6.5 前置（D 的 PR #60，9 個檔案、+394／-22 行；處理 B 與 A 在 #56、#57 的建議）
- 工具：Claude Code（Opus 5.5）＋ bmad-code-review（Blind Hunter、Edge Case Hunter、Verification Gap、Acceptance Auditor）
- 怎麼用：以 `spec-4-1-followup-review.md`、前兩支 spec 與 competition、disputes 約定為依據跑四個審查者；主代理對照 B 先前的建議與自己的 #62、disputes 約定核對，擬審查意見，人確認後送出 approve
- AI 產出：四個審查者共 17 點（Blind Hunter 11、Edge Case Hunter 1、Verification Gap 0、Acceptance Auditor 5）；核對後留 1 點低度建議（抽籤狀態的 queryKey 只有賽事 id，狀態變成報名截止後最多沿用 30 秒前的預估）與 1 點給 B 自己的提醒（`disputes.md` 第 124 行沒寫 `unassign_referee_if_member` 新的 `ValueError` 前提，6.5 要在 `confirm_walkover`／`confirm_match` 之前呼叫）
- 人做了什麼：確認審查意見後送出 approve
- 驗證：Verification Gap 確認每個改動拿掉後都有測試會失敗；留下的發現都回到程式與約定核對
- 問題與修正：Edge Case Hunter 的 queryKey 發現是單看 #60 看不出的跨 PR 互動，主代理對照 B 自己的 #62（報名截止歸零後重抓賽事）確認會發生；Acceptance Auditor 指出 competition 約定改了前提、但呼叫端的 disputes 約定沒同步，主代理判斷這是 B 自己的檔案，記為 6.5 的待辦而不要求 D 修改（Never 條款不允許 D 改 disputes）
- 成熟度：L4（多個審查者並行，主代理逐筆核對，人在送出前確認）
- 證據：PR #60 的審查意見（B，APPROVED，2026-11-08）

### 2026-11-08｜程式／debug｜PR #62 審查後續：狀態改變後重抓 S27 抽籤狀態

- Story／範圍：2.4 補遺（PR #62，D 審查「合併前請先修 1」）
- 工具：Claude Code（Opus 5.5）
- 怎麼用：AI 讀 D 的審查意見，對照剛合併的 #60 判斷兩種情況哪一種還會發生，再依 D 建議的做法修正並補測試
- AI 產出：`refetchAfterCountdown` 在重抓到的狀態與原本不同時 invalidate 抽籤狀態；2 個新測試（開放報名 → 報名截止、尚未開放 → 開放報名）
- 人做了什麼：決定照 D 的第 1 點修正，其他建議先不做
- 驗證：容器內 Biome 247 個檔案、型別檢查 0 錯誤、單元測試 64 個檔案 868 個全過；變異檢查（拿掉 invalidate）讓「開放報名 → 報名截止」的新測試失敗
- 問題與修正：D 列的兩種情況裡，「尚未開放 → 開放報名」在 #60 合併後已不會發生（尚未開放時不送出抽籤狀態查詢），變異檢查也證實這個測試不靠修正就會過，所以 PR 說明據實寫明只有後一種是這次修正擋下的。全套測試第一次有 1 個 S30 測試逾時，AI 查出是本機容器映像裡的 `vitest.config.ts` 是舊版（預設 5 秒、沒有 15 秒設定），掛上目前的設定檔後全過，不是程式錯誤
- 成熟度：L3（AI 依審查意見與既有規格修正，人決定範圍）
- 證據：spec-2-4-s27-countdowns.md 的 Implementation Notes；PR #62

### 2026-11-09｜程式／程式生成｜Story 6.1 提出申訴

- Story／範圍：6.1（分支 `story/6-1`，Draft PR #63，spec `_bmad-output/implementation-artifacts/spec-6-1-file-appeal.md`）
- 工具：Claude Code（Opus 5.5）＋ bmad-build（調查子代理、實作子代理、Blind Hunter、Edge Case Hunter、Verification Gap）
- 怎麼用：以 B 自己的 disputes 約定（#55）與 epic-6 context 寫 spec，列出 1 個需要人決定的問題；子代理依 spec 實作前後端；三個審查者審 diff；主代理逐筆核對、交回子代理修正，最後自己在容器跑後端與前端全套
- AI 產出：`appeal` 資料表與遷移；`file_appeal`、`get_appeal_state`、`open_appeal_attachment` 與三支 API；competition 新增 `mark_appealed`（新檔 `appeals.py`，`service.py` 只新增公開函式）；前端 `features/disputes/` 的 `AppealPanel`、`AppealDialog`、queries，S4 只加掛載點；約定 `disputes.md`、`competition.md` 依分工更新；後端測試 3 個新檔（含兩條真實連線的併發測試），前端 1 個新檔並在 `match-route.test.tsx` 補路由層測試
- 人做了什麼：與 D 協議 Epic 6 分工（competition 端的 4 個函式交給 D）；決定 S4 由 B 在 6.1 一併掛；核准 spec
- 驗證：後端 lint（mypy 70 個檔案無問題、ruff 通過）、全套 2161 passed、覆蓋率 97%；前端 Biome 251 個檔案、型別檢查 0 錯誤、單元測試 65 個檔案 868 個全過；三個審查者共 26 點，8 點修正、1 點延後（取消賽事後仍可申訴，期中 2.6 擱置走不到）、17 點不處理（含 6 點誤判）；375px 手動檢查未做
- 問題與修正：審查找出「看起來有驗、其實不會紅」的地方：router 在 commit 失敗時刪附件、S4 路由是否真的掛上申訴入口，都沒有任何測試，補上後拿掉對應程式會失敗。AI 實作的說明清理去掉所有控制與格式字元，會丟掉 tab、拆散 ZWJ 表情（申訴是證據，存下的文字會和隊長輸入不同），改成只去控制字元與雙向控制字元。第一隊送出後佔位資料讓舊的可按按鈕閃回，改成佔位期間停用，子代理拿掉修正確認新測試會失敗。審查員有誤判被主代理排除，例如「第二隊送出後不會重抓」（S4 的 refresh 會 invalidate 整場的查詢前綴）、「期限到了按鈕仍可按」（倒數歸零會觸發 refresh）。子代理第一次跑後端全套時，併發測試提交的操作紀錄（只增不改、刪不掉）讓別的測試計數多 1，改為只計該場次後通過。另外 frozen 區塊寫隊長判斷「經 `registration_port.is_captain`」，但那是 competition 內部檔案、架構測試不允許 disputes 匯入，實作改呼叫 `registration.service.is_captain`，已記在 Implementation Notes 待使用者確認
- 成熟度：L4（spec → 子代理實作 → 多個審查者 → 主代理核對與完整驗證，人在分工與 spec 決策點介入）
- 證據：spec 的 Decisions、Implementation Notes、Review Triage Log；Draft PR #63；commit 未建立

### 2026-11-09｜程式／程式審查｜審查 C 的 #64：Story 6.4 提出檢舉

- Story／範圍：6.4（C 的 PR #64，28 個檔案、+3683／-80 行；B 是 tournaments 負責人，也是 6.5 `resolve_report` 的實作者）
- 工具：Claude Code（Opus 5.5）＋ bmad-code-review（Blind Hunter、Edge Case Hunter、Verification Gap、Acceptance Auditor）
- 怎麼用：以 `spec-6-4-file-report.md`、epic-6 context 與 disputes 約定跑四個審查者，另請 Acceptance Auditor 從 6.5 的角度看 `Report`、`ReportRead`；主代理核對後擬審查意見，並用 `git merge-tree` 實際試合 #63 與 #64 列出衝突檔案，人確認後送出 approve
- AI 產出：四個審查者共約 23 點（Blind Hunter 13、Edge Case Hunter 2、Verification Gap 1、Acceptance Auditor 4 點加 6 點 6.5 備註）；核對後留 4 點低度建議（遷移進 main 前加 `reported_team_id` 索引、S2 掛載點的路由層測試、約定兩處仍寫 `ensure_captain`、存檔不見的 404 沒有測試）；6.5 的設計備註（多筆檢舉對同一隊、`ReportRead` 缺報名狀態、`resolve_report` 要先鎖賽事）留給 B 自己
- 人做了什麼：確認審查意見後送出 approve
- 驗證：Acceptance Auditor 逐條核對 spec 的 AC、Boundaries 與 I/O 矩陣；`git merge-tree` 確認 10 個衝突檔案與兩支遷移接在同一個 head
- 問題與修正：Edge Case Hunter 提的「隊長中途換人後一直 403」，主代理判斷要等期中擱置的 3.11（隊員異動）才會發生而排除；Blind Hunter 對 C 的 spec 與 AI 紀錄寫法的意見（任務勾選、計數）屬 C 自己的文件，不列入審查意見
- 成熟度：L4（多個審查者並行，主代理逐筆核對並實際試合，人在送出前確認）
- 證據：PR #64 的審查意見（B，APPROVED，2026-11-09）

### 2026-11-09｜專案管理與流程／進度盤點與合併衝突處理｜Story 6.5 分支合併 main

- Story／範圍：6.5（PR #65 草稿，分支 `story/6-5`，工作樹 `espory-6-5`）
- 工具：Claude Code（Opus 5.5）
- 怎麼用：先請 AI 依 sprint-status、CONTRIBUTING 分工表、`gh pr list`、各工作樹的 git 狀態整理 Epic 6 各 Story 的負責人與進度。之後請它把 main 合併進 6.5：解衝突、跑測試，經人同意後 commit 並推上去
- AI 產出：
  - 盤點：整理出 6.1、6.2、6.4、6.5 的負責人與狀態，並指出 sprint-status 與實際情況不一致，以及 6.2 有約 780 行還沒 commit
  - 第一次合併（#61、#64、#66、#67）：解 2 個衝突（`sprint-status.yaml`、`registration/service.py`，兩邊都保留），在 `traceability.yaml` 補上 6.5 的 2 個測試檔
  - 第二次合併（含 6.1 的 #63）：解 `sprint-status.yaml` 衝突，順手把 6-1 改成 `done`
- 人做了什麼：決定先處理 6.5（6.1 收尾另外處理），同意兩次合併的 commit 與推送
- 驗證：
  - 第一次合併後，全部後端測試 1 failed／2218 passed。失敗的是 #61 新增的 `test_every_test_file_is_listed`，補上 2 列後 2219 passed
  - 第二次合併後 2276 passed
  - 推上去後，`gh pr view 65` 顯示 `MERGEABLE`
- 問題與修正：
  - AI 第一次用 Python heredoc 解衝突時，腳本其實沒有執行，檔案沒變，也沒有報錯。AI 回頭讀檔才發現衝突標記還在，改用 Edit 工具。
  - 合併 main 前不知道 #61 規定每個測試檔都要寫進 `traceability.yaml`，跑完全部測試才發現。
  - 另一個工作階段傳來的交接訊息說 6-5 「合併到一半、有衝突」，AI 用 `git status` 與 `MERGE_HEAD` 核對後，確認那只是自己解好但還沒 `git add` 的狀態。
- 成熟度：L3（AI 依專案規則合併並跑全部測試，commit 與推送都由人決定）
- 證據：commit f96d871、ee0222e，PR #65

### 2026-11-09｜程式／程式生成｜Story 6.5 第一階段：對手未定時拒絕取消資格

- Story／範圍：6.5 第一階段（PR #65 草稿）
- 工具：Claude Code（Opus 5.5）＋ bmad-build（Blind Hunter、Edge Case Hunter、Verification Gap）
- 怎麼用：依 D 在 #65 的決定實作「對手尚未確定時回 409 `DISQUALIFY_OPPONENT_PENDING`、不改任何資料」，並以 `origin/main..` 的完整 6.5 差異跑三個審查者
- AI 產出：
  - 原本拋 `NotImplementedError` 的地方改成 409，2 個測試改為也斷言操作紀錄與 outbox 事件都不變
  - spec 情況表與 Decisions、contract、deferred-work 隨之更新
  - 審查共 13 點，核對後修正 4 點：
    - （高）被取消資格的隊伍已報到時，報到紀錄會殘留，棄權 worker 會一直卡在該場。新增 `repository.delete_check_in`
    - （中）頂替後沒有發 `MatchOpponentsDecided`，兩隊收不到新對手的通知
    - （中）沒有兩場以上勝場的頂替測試，補 16 隊的 2 個測試
    - （低）contract 缺 `REGISTRATION_INVALID_TRANSITION`
  - 另外延後 1 點（未驗證），排除 8 點
- 人做了什麼：spec 的情況表在凍結區塊內，人同意依 D 的決定修改，其餘由 AI 完成
- 驗證：
  - lint（ty、ruff）通過
  - 全部後端測試 2279 passed（新增 3 個），覆蓋率 97%，覆蓋率門檻通過
- 問題與修正：
  - 第一階段原本的實作漏了兩件事：頂替時清除報到紀錄、發對手確定的事件。這次的審查者找出來；Edge Case Hunter 和 Blind Hunter 都提到，AI 對照 `forfeit.judge_forfeit` 確認報到殘留會讓棄權 worker 拋 `ValueError`。
  - AI 跑 `scripts/test.sh` 時帶了 `-q` 等參數，結果覆蓋率門檻被設成 0，前兩次全部測試其實沒檢查到門檻。AI 從輸出的 `--fail-under=0` 發現後，改成不帶參數重跑。
  - 審查者另有 8 點是誤判，例如「已退賽的敗隊會被放回對戰表」：目前沒有程式會把報名改為退賽。這些都在 spec 的 Review Triage Log 記下排除理由。
- 成熟度：L4（固定流程實作，三個審查者並行，主代理逐筆核對並修正，全部測試與覆蓋率門檻驗證，人只在凍結區塊的修改做決定）
- 證據：commit 7cd8eb2，PR #65，`_bmad-output/implementation-artifacts/spec-6-5-disqualify.md`

### 2026-11-09｜程式／程式審查｜審查 D 的 #68：Story 5.3、5.4 對照 AC 後改為 done

- Story／範圍：5.3、5.4（D 的 PR #68，2 個檔案、+25／-3 行：`sprint-status.yaml` 與 D 的 AI 紀錄）
- 工具：Claude Code（Opus 5.5）＋ bmad-code-review（Blind Hunter、Edge Case Hunter、Verification Gap、Acceptance Auditor）
- 怎麼用：PR 沒有改程式，重點是「改成 done 是否合理」。所以把 epics.md 的 5.3、5.4 段落（12 條 Given）當規格，請 Acceptance Auditor 到 main 的程式逐條確認實作與測試；主代理核對後擬審查意見，人確認全文才送出
- AI 產出：
  - 四個審查者共 19 點（Blind Hunter 11、Edge Case Hunter 3、Verification Gap 1、Acceptance Auditor 4）
  - 核對後留 2 點建議：S12 缺的 AC（UX-DR37）只記在 AI 紀錄、沒寫進 deferred-work，4.1 仍標 done；`last_updated` 時間倒退
  - 1 點順帶發現：比分面板的「可開始」徽章只看局數，進行中的場次刪掉唯一一局後會重新出現（非本 PR 造成）
  - 排除 16 點
- 人做了什麼：選擇對照 AC 完整審查，決定以核准附建議送出，確認留言全文
- 驗證：
  - 誤判都在程式或文件中查證後排除：
    - 「比分寫入沒先鎖賽事」：對照 AD-6 原文，Match 寫入只需鎖 Match 列
    - 「進行中場次改時間沒有測試」：`test_reschedule.py` 的 `test_match_not_scheduled_rejected` 有參數化 `LIVE`
    - 「5.3、5.4 沒經過審查」：三份 5.3 spec 都有 Review Triage Log
  - 「可開始」徽章對照了 `ScoreEntryPanel.tsx:238` 與後端 `test_delete_only_game_keeps_match_live`
- 問題與修正：
  - 審查者有 3 點誤判，主代理讀程式與架構文件後排除
  - Blind Hunter 有 6 點在挑 D 個人 AI 紀錄的寫法，依「不改別人的紀錄」的規則不列入審查意見
- 成熟度：L4（多個審查者並行，主代理逐筆核對，人決定送出方式並確認全文）
- 證據：PR #68 的審查意見（B，APPROVED，2026-11-09）
### 2026-11-09｜程式／程式生成｜Story 6.2 主辦方處理申訴（接手、審查修正與合併）

- Story／範圍：6.2（分支 `story/6-2`，spec `_bmad-output/implementation-artifacts/spec-6-2-resolve-appeals.md`）
- 工具：Claude Code（Opus 5.5）＋ bmad-build（另一個工作階段做 spec、實作與第 1 輪審查；本工作階段接手後以子代理套用修正、解合併衝突）
- 怎麼用：另一個工作階段在 `espory-6-2` 完成實作與第 1 輪審查分類後停下，修改都沒有 commit；本工作階段讀 spec 與 Review Triage Log 確認進度，請使用者決定唯一的 intent_gap，再交子代理套用 12 項修正、解合併衝突，主代理整理分支並跑完整驗證
- AI 產出：competition `uphold_result`、`correct_result`、`replay_match`（新檔 `appeals.py`）；disputes 申訴列表、`resolve_appeals`、`count_open_disputes`、公開結果、重賽時間範圍與 5 支 API；前端 S32 申訴頁、側欄「申訴」、S27 待處理清單、S4 處理結果徽章；12 項審查修正（補授權邊界、處理期限、S4 路由層級等測試；`games` 上限 7 局；隊名改依 `appeal.team_id` 查；對話框列出目前結果；附件分頁改在點擊當下開啟等）；最終 36 個檔案、+4675／-28 行
- 人做了什麼：決定重新比賽也支援雙方棄權，並為此例外修改 D 的 `get_replay_window`、請 D 審查；決定由本工作階段接手
- 驗證：後端 lint（mypy 71 個檔案無問題、ruff 通過）、全套 2289 passed、覆蓋率 97%；前端 Biome、型別檢查通過，單元測試 68 個檔案 959 個全過；Alembic 單一 head
- 問題與修正：AI 的實作直接改了 D 的既有函式與 D 的測試，和 spec 自己寫的「不改 D 的既有行為」衝突，第 1 輪審查（主持人核對 diff）發現後標為 intent_gap 交給使用者，使用者決定保留並在 Decisions 記錄例外。第 1 輪審查的 12 項 patch 在前一個工作階段只分類、沒有套用，接手時對照程式逐項確認後才補做。6.2 是從 6.1 squash 合併前的舊 commit 開始做的，直接合併 main 有 19 個衝突檔（git 認不出兩份相同的 6.1）；AI 改為先合併本機 6.1 最終分支（樹與 main 相同），衝突降到 9 個，解完後確認樹相等，再把分支整理成 main 之上只含 6.2 的一個 commit。子代理也指出 6.4 已合併但 S27 待處理仍不計檢舉，屬需求決定，交給使用者
- 成熟度：L4（spec → 子代理實作 → 多個審查者 → 子代理修正與合併 → 主代理完整驗證，人在 intent_gap 介入）
- 證據：spec 的 Decisions、Implementation Notes、Review Triage Log；commit `bded082`

### 2026-11-09｜需求／範圍調整與驗收條件｜Story 6.5 第二階段 A 的 spec

- Story／範圍：6.5 第二階段（檢舉處理 `resolve_report`＋S33）
- 工具：Claude Code（Opus 5.5）＋ bmad-build（step 01～02，兩個調查子代理）
- 怎麼用：AI 依 epic-6-context、deferred-work、D 在 #65 的 3 點建議寫 spec。先用 git 確認 epic context 沒過期，再派後端、前端兩個子代理調查程式碼，只回傳摘要
- AI 產出：
  - 指出第二階段包含 3 個可以各自合併的成果，建議拆開
  - 列出 4 個需要人決定的問題：申訴因取消資格結案時的結果、賽事已取消時怎麼處理、被檢舉隊伍其他檢舉、D 建議的頂替規則
  - spec `spec-6-5-resolve-report.md`，含 11 列情況表
- 人做了什麼：
  - 決定拆成三個 PR，這次只做檢舉處理
  - 4 個問題都選建議的做法
  - 知道 spec 約 3,000 tokens、超過建議長度，仍保留完整
- 驗證：調查時發現 `Report` 的處理欄位在 6.4 的遷移已建好，不需要新遷移；產生的 client 還沒有處理檢舉的函式，寫進 Code Map
- 問題與修正：
  - 規劃時只列了 4 個問題，沒料到新增 `disqualified` 會影響既有的申訴處理 API。這點後來在審查才被找出（見下一筆）
- 成熟度：L3（AI 調查並寫 spec，人做範圍與規則決定）
- 證據：`_bmad-output/implementation-artifacts/spec-6-5-resolve-report.md` 的 Decisions

### 2026-11-09｜程式／程式生成｜Story 6.5 第二階段 A：檢舉處理與 S33

- Story／範圍：6.5 第二階段（分支 `story/6-5-phase2`）
- 工具：Claude Code（Opus 5.5）＋ bmad-build（實作子代理；Blind Hunter、Edge Case Hunter、Verification Gap）
- 怎麼用：沒有對話脈絡的子代理只依 spec 實作；主代理讀差異對照 spec 的任務與情況表，再跑三個審查者，核對後把修正交回同一個子代理
- AI 產出：
  - 後端：`resolve_report` 與處理路由。屬實時呼叫 `disqualify`，同一個交易結案受影響場次的申訴，被檢舉隊伍的其他檢舉也一併結案。另外新增 `AppealDecision.DISQUALIFIED`，並改了頂替規則
  - 前端：S33 檢舉處理頁、後台側欄「檢舉」、S4 顯示「取消資格」
  - 測試：新增 `test_resolve_report.py`（15 個測試函式）、`organizer-reports.test.tsx`
  - 共 30 個檔案
- 人做了什麼：批准 spec；被排除的「隊伍撤回後只能駁回」由人知悉
- 驗證：
  - 後端 2350 passed，覆蓋率 97%，覆蓋率門檻通過；lint 通過
  - 前端 typecheck、lint 通過，單元測試 973 passed
  - 審查 20 點：修正 5 點、排除 15 點，排除理由逐點記在 spec 的 Review Triage Log
- 問題與修正：
  - **（中）實作的 AI 新增 `AppealDecision.DISQUALIFIED` 時，沒注意到處理申訴的 API 也用同一個 enum。** `resolve_appeals` 會把它當成重新比賽，可能回 500，或把重賽記成取消資格。Verification Gap 審查者找出來後，改成回 422，並補了測試。
  - 審查也找出四個低度問題：
    - S33 在賽事資料還沒載入時，已結束的賽事會顯示「取消資格」；
    - 取消資格後，主辦方的場次管理與對戰表沒有重抓；
    - 確認對話框的說明寫得太滿；
    - 文件寫的錯誤順序與實際不符。
  - 實作子代理做到一半碰到用量上限中斷，額度恢復後用同一個子代理接續完成。
  - 前端單元測試第一次跑有 22 個失敗，當時另一個工作階段的後端測試正吃掉約 195% CPU，造成逾時；之後連續兩次重跑都全部通過。
  - 主代理在 commit 前檢查換行的腳本有語法錯誤、沒有實際執行，commit 後才發現並補查，30 個檔案都是 LF。
- 成熟度：L4（固定流程：子代理實作，三個審查者並行，主代理逐點核對、交回修正，前後端完整驗證；人在範圍與規則上做決定）
- 證據：commit `bf35b14`，`_bmad-output/implementation-artifacts/spec-6-5-resolve-report.md` 的 Review Triage Log

### 2026-11-09｜需求與設計｜Story 6.5 第二階段 B：S27 待處理清單加入檢舉的 spec

- Story／範圍：6.5 第二階段 B（分支 `story/6-5-s27-reports`）
- 工具：Claude Code（Opus 5.5）＋ bmad-build
- 怎麼用：AI 讀 `count_open_disputes`、`OpenDisputesPanel`、`deferred-work.md` 的兩個相關項目與 FR-31，寫 spec 並列出需要人決定的問題
- AI 產出：
  - spec `spec-6-5-s27-reports.md`，含 8 列情況表
  - 找出規劃文件沒有定義檢舉的處理期限，列出三個選項（被檢舉隊伍下一場、沒有期限、固定 24 小時）
  - 找出待處理區塊只在抽籤後顯示，但檢舉在報名期間就能提出，所以要加上開放報名、報名截止
- 人做了什麼：選「被檢舉隊伍下一場的開始時間，沒有下一場就不設期限、排在後面」；批准 spec
- 驗證：調查時確認不需要改資料表，`list_team_matches` 已能查被檢舉隊伍的場次
- 問題與修正：無
- 成熟度：L3（AI 調查並寫 spec，人做規則決定）
- 證據：`_bmad-output/implementation-artifacts/spec-6-5-s27-reports.md` 的 Decisions

### 2026-11-09｜程式／程式生成｜Story 6.5 第二階段 B：S27 待處理清單加入檢舉

- Story／範圍：6.5 第二階段 B（分支 `story/6-5-s27-reports`）
- 工具：Claude Code（Opus 5.5）＋ bmad-build（實作子代理；Blind Hunter、Edge Case Hunter、Verification Gap）
- 怎麼用：沒有對話脈絡的子代理只依 spec 實作；主代理讀差異對照 spec，再並行跑三個審查者，逐點核對後把修正交回同一個子代理，最後自己重跑全部檢查
- AI 產出：
  - 後端：`count_open_disputes` 加入未結案檢舉、處理期限與被檢舉隊名，`OpenDisputeItem.deadline` 改為可空
  - 前端：S27 清單依類型連到 S32／S33、沒有期限的列不顯示期限；開放報名、報名截止也顯示待處理區塊
  - 測試：新增 `test_open_disputes_reports.py`（6 個測試函式），`organizer-appeals.test.tsx` 新增 S27 的測試
  - 共 15 個檔案
- 人做了什麼：批准 spec；S27 的介面文字（計數分兩行、空狀態文字）在提交時仍待確認
- 驗證：
  - 後端 2382 passed，覆蓋率 97%；lint 通過
  - 前端 build、typecheck、biome 通過，單元測試 996 passed
  - 審查 13 點：修正 4 點、排除 8 點（含 1 點不成立）、1 點請人確認介面文字，理由逐點記在 spec 的 Review Triage Log
- 問題與修正：
  - 實作的 AI 自己定了 spec 沒規定的介面文字（S27 計數分兩行、空狀態改成「目前沒有待處理的申訴或檢舉。」），在報告中標為待確認；Blind Hunter 也指出這點，交由人確認。
  - 審查找出同期限、同提出時間的兩筆排序不固定（後端與前端都沒有用 id 排），改成依 id 排序並補測試。
  - 子代理第一次全跑後端測試時有 1 個與本次無關的裁判指派測試失敗，單獨連跑 3 次與全部重跑都通過，判斷為時好時壞的測試，未處理。
  - `scripts/generate-client.sh` 在 Windows Git Bash 解開 tar 時失敗，子代理改用容器內產生、`tar --force-local` 解開。
- 成熟度：L4（固定流程：子代理實作，三個審查者並行，主代理逐點核對、交回修正，前後端完整驗證；人在規則上做決定）
- 證據：`_bmad-output/implementation-artifacts/spec-6-5-s27-reports.md` 的 Review Triage Log
### 2026-11-09｜程式／debug｜Story 6.2 審查後續：處理 #69 合併後 A 與 D 的建議

- Story／範圍：6.2 審查後續（分支 `story/6-2-review-fixes`，PR #71，spec `_bmad-output/implementation-artifacts/spec-6-2-review-fixes.md`）
- 工具：Claude Code（Opus 5.5）＋ bmad-build（實作子代理、Blind Hunter、Edge Case Hunter、Verification Gap）
- 怎麼用：讀 #69 合併後 A 的 bmad-code-review（17 項）與 D 的審查（5 項）寫成 spec，唯一的需求決定（重賽後能否再申訴）交給使用者；子代理實作；三個審查者審 diff；主代理核對、交回修正，合併最新 main 後跑完整驗證
- AI 產出：前端 4 項修正（409 錯誤改用 Toast、S32 取最新一次的決定、雙方棄權確認文字、處理後重抓賽事詳情與場次列表）；可重賽 outcome 共用一份；重賽後可再申訴（新遷移：未結案申訴的部分唯一索引）；S32 再申訴時只列本輪申訴並依其排序；約 20 個新測試（處理與申訴雙向併發、操作紀錄前後值、公開結果取最後一次、部分唯一索引定義等）；約定與延後項目更新
- 人做了什麼：決定重新比賽後原申訴隊可以再申訴；核准 spec
- 驗證：後端 lint 通過、全套 2394 passed、覆蓋率 97%；前端 Biome 275 個檔案、型別檢查通過，單元測試 70 個檔案 999 個全過（第一次全套在機器同時跑多個工作樹容器時有 7 個登入、註冊測試逾時，重跑全過，與本次修改無關）；Alembic 單一 head；子代理把對應程式改壞確認新測試會失敗
- 問題與修正：審查找出 AI 新開的「重賽後再申訴」流程讓 S32 同一列混著兩輪申訴、還依上一輪時間排序，改為只列未結案申訴並依其排序；Alembic 的一致性測試不比對部分索引的條件，條件分岔不會被發現，改為直接讀 `pg_indexes.indexdef` 斷言；新遷移在已有再申訴資料時降版會中途失敗，改為先檢查並拋出清楚的錯誤。子代理的再申訴測試一開始失敗，原因是凍結時鐘下兩輪處理的 `handled_at` 相同，推進時鐘後通過（程式不變）。合併 main 時遇到另一個工作階段剛合併的 6.5 第二階段（#73），4 個衝突都是兩邊各自新增的內容，雙方保留後重新產生 client
- 成熟度：L4（spec → 子代理實作 → 多個審查者 → 主代理核對與完整驗證，人在需求決策點介入）
- 證據：spec 的 Decisions、Implementation Notes、Review Triage Log；PR #71

### 2026-11-10｜程式／程式生成｜Story 6.5 第二階段 C：對戰樹取消資格標記與處理理由（未審查，交接）

- Story／範圍：6.5 第二階段 C（分支 `story/6-5-dq-marks`）
- 工具：Claude Code（Opus 5.5）＋ bmad-build（只跑到實作子代理）
- 怎麼用：AI 調查後寫 spec，人決定標記只放在該隊最後一張卡；沒有對話脈絡的子代理只依 spec 實作
- AI 產出：
  - 後端：`PublicTeamRef.disqualified`、registration_port `list_disqualified_team_ids`、`GET /teams/{team_id}/disqualification`（只限隊員）
  - 前端：S3、S4 的「取消資格」標記（只標最後一張卡）、S12／S17 的處理理由
  - 測試：新增 `test_disqualification_marks.py`、`disqualification-marks.test.tsx`
- 人做了什麼：決定不拆小、分段檢查用量；用量超過門檻時先推上去交給組員
- 驗證：子代理回報後端 `scripts/test.sh` 結束碼 0、覆蓋率 97%，lint 通過；前端 1019 個單元測試通過，build、typecheck、biome 通過。主代理沒有重跑，也沒有跑審查
- 問題與修正：
  - 子代理第一次完整跑後端時有 3 個失敗：`PublicTeamRef` 多了欄位，D 的兩個測試鍵值斷言失敗，以及新測試檔漏列在 traceability；修正後重跑通過。
  - 子代理自訂了介面文字「主辦方的處理理由」「處理時間：…」，未經使用者確認。
  - 子代理把 `sprint-status.yaml` 的 6-5 改成 `done`，但審查還沒跑；主代理改回 `in-progress`。
- 成熟度：L3（子代理實作，未經審查）
- 證據：`_bmad-output/implementation-artifacts/spec-6-5-dq-marks.md` 的 Implementation Notes

### 2026-11-12｜需求／use case 修改｜B 使用案例圖對照老師範例審查與修訂版

- Story／範圍：期中文件 B 參、一使用案例圖（PR #84，由組長在 #85 套用到原本的 B 並合併）
- 工具：Claude Code（Opus 5.5）＋ bmad-build（只跑到規劃與實作，未跑審查）
- 怎麼用：先請 AI 讀老師範例（去年第 2 組期末版 A～G）與我們 `main` 的 A～D，列出不足與使用案例圖的問題；再請 AI 依審查結果修圖，每一輪都要 AI 先給圖、我看過再決定
- AI 產出：
  - 審查：跟範例比的 4 項不足、7 張使用案例圖的 14 個問題（include／extend 誤用、訪客／觀眾同義詞、漏畫的關係等，各附 FR 依據）
  - 修訂版：`B-使用案例圖修訂版.md`（只含參、一：圖例、整體圖、1.0～7.0）、整體圖與 7 張分圖的 v2 原始碼與 PNG、`usecase-v2.js`（功能群框語法）、`build-v2.mjs`、修訂版 PDF（11 頁）與 Word、`使用案例修訂說明.md`（含 B 其他章節要配合改的文字）
- 人做了什麼：逐張看圖後做了多次決定：
  - 不要參與者階層圖；整體圖改仿老師範例的功能群框
  - 2.0 的「瀏覽賽事」先加回後又拿掉；連線一律不加文字；6.0 不連主辦方
  - 不要期中後的＊標記；只拿掉 7.0 片段案例的編號
  - 最後要求另存新檔、不改原檔，等組員審核
- 驗證：
  - 每次修改後重跑排版，逐張用圖檢查（排版無錯誤）
  - 最後 `git status` 確認原有檔案沒有修改，只有新增檔案
  - 未跑 `bmad-code-review`
- 問題與修正：
  - AI 把「時間」重新定義成「背景工作程序」，但 worker 在系統邊界內，不能當參與者；我問「actor 有時間很怪嗎」時，AI 自己發現並改回「外部的期限到達」
  - 拿掉「接收」標籤後，「帳號 → 發送站內通知與 Email」看起來像帳號發起寄信，是我發現的；改名為「接收站內通知與 Email」
  - 我說「片段不編號」是指 7.0，AI 卻把 6 張圖的 12 個片段編號都拿掉，經我指正後恢復
  - AI 用不唯一的錨點做文字替換，把 B 的一大段內容重複插入，排版時找不到圖才發現，還原後重做
  - 原檔在工作期間被 #83 更新，AI 第一次還原時拿到新版 main 的檔案，造成分支狀態混雜；改為先還原到分支原版本，再 merge main，修訂版也以新版 B 為底重新套用
  - AI 一開始直接改原檔；我要求另存，才搬到 v2 檔案。AI 又把整份 B 複製成 87 頁的修訂版，我指正只要使用案例圖，才縮成 11 頁
- 成熟度：L3（AI 依 FR 與 UML 規則產出修訂，人逐張審圖並做所有取捨；未經多代理審查）
- 證據：`_bmad-output/implementation-artifacts/spec-midterm-usecase-fixes.md`、`docs/midterm/使用案例修訂說明.md`

### 2026-11-12｜需求／use case 修改｜依組員審查修正使用案例圖修訂版

- Story／範圍：期中文件 B 使用案例圖修訂版（PR #84）
- 工具：Claude Code（Opus 5.5）
- 怎麼用：讀黃鉅燊在 PR #84 的留言，請 AI 照建議修改並在 PR 說明記錄
- AI 產出：每個使用案例一個編號（11 個功能拆成 29 個子編號的使用案例，如 1.1.1～1.1.4；「賽事開始」補為 2.2.3，「名額判定」補為 3.6）、整體圖改為只畫 7 個功能群框與參與者、修訂說明與 PR 說明更新
- 人做了什麼：組員逐項對 FR 與程式碼審查（確認 extend、代登、截止補位等修改正確）；我決定照建議改
- 驗證：
  - 排版無錯誤（11 頁）
  - 用程式檢查各圖的使用案例編號沒有重複、沒有未編號的案例
  - 逐張看圖：整體圖第一版訪客、帳號的線斜跨整張圖，第二版裁判與時間的人形重疊，各調整一次
- 問題與修正：
  - 組員指出的編號重複，是我前一輪選「片段不編號」留下的；AI 當時已提出子編號方案，但也說明了兩案的差異，最後由人選錯方向、組員審查時抓到
  - 組員確認 AI 先前審查提出的 include／extend 判斷正確（他查了程式 `_locked_for_scoring`）
- 成熟度：L3（AI 依組員審查意見修改，人做決定、組員交叉審查）
- 證據：PR #84 的留言與說明、`docs/midterm/使用案例修訂說明.md`

### 2026-11-12｜需求／use case 修改｜使用案例圖修訂版的 include 誤判（組員審查發現）

- Story／範圍：期中文件 B 使用案例圖修訂版 4.0（PR #84）
- 工具：Claude Code（Opus 5.5）
- 怎麼用：請 AI 讀 PR #84 的最新留言並整理組員的建議與決定
- AI 產出：整理兩位組員的回覆；在 PR 留言同意修正並請組長在套用的 PR 處理
- 人做了什麼：決定修訂版不改，交給組長在套用原檔的 PR 一併修正；編號方式等組員表態
- 驗證：組員黃鉅燊查程式 `registration/service.py` 的 `close_registration`，確認只有校園賽會截止補位
- 問題與修正：
  - AI 審查時依 FR-19「提前抽籤會先截止補位」把 4.0 畫成「抽籤 «include» 截止補位」，沒有考慮自訂賽事沒有截止補位（FR-16、FR-39），«include» 表示每次都發生，所以是錯的；說明文字的「包含截止補位」也不精確
  - 組長王閎立在 PR 提出疑問，黃鉅燊查程式確認；第一輪審查時黃鉅燊也誤判為正確，到第二次才更正
  - 修正方式：改為「截止補位 «extend» 抽籤」（條件：校園賽），說明文字補「自訂賽事沒有截止補位」，由組長在套用的 PR 修改
- 成熟度：L3（AI 產出的判斷經兩位組員交叉審查才找出錯誤）
- 證據：PR #84 的留言

### 2026-11-13｜需求／一致性修正｜最新版 A～D 對照範例與跨文件不一致（issue #88）

- Story／範圍：期中文件 A～D（`main` 的 `9763202`，B 1.9、C 1.7 版）；issue #88
- 工具：Claude Code（Opus 5.5）
- 怎麼用：請 AI 讀最新版 A～D，再比對一次老師範例（去年第 2 組期末版）的差異與不足；接著請 AI 查程式，確認文件不一致是不是使用案例圖或程式造成的，最後開 issue 列出問題
- AI 產出：
  - 跟範例的 6 項差距（E～G 未完成、甘特圖沒有預期與實際對照、整體使用案例圖框內沒有使用案例、C 少系統示意圖、D 少全模組總覽圖、B 少流程摘要與流程對類別說明）
  - 4 處跨文件不一致，各附檔案行號與程式對照；找出原因是 #85 只改 B、C，#87 只改 B，A、D 自 #82 後沒有再對照
  - issue #88 的內容，以及通知三位組員的留言
- 人做了什麼：決定只列差異、不改檔案；決定開 issue 而不是 PR；決定 @ 組員通知
- 驗證：
  - 輪空規則對照 `competition/disqualification.py`：取消資格沒有隊伍頂替時以 `disqualified` 判對手獲勝、對手未定時回 409，不會產生輪空，確認 B 1.9 正確、C 第 250 行是舊規則
  - 申訴次數、送出報名判定、取消資格頂替對照 `disputes/models.py` 等，D 與程式一致
  - 用 `git show --stat` 確認 #85、#87 各改了哪些文件
- 問題與修正：
  - AI 第一次回覆在列差異之外，又提到另一個 session 的 PR #86 並主動問要不要修正，我只要差異清單，要求刪掉；AI 一開始沒弄懂要刪什麼，改用選項問我才確認
  - AI 第一次列不一致時沒有查程式，是我問「會不會程式碼對不起來」才去查，結果 B 與程式一致、錯的是 C 與 A
  - AI 開 issue 時沒有指派或 @ 任何人，我問「issue 會提醒大家嗎」，AI 才查到 repo 沒有人 Watch、組員收不到通知，補留言 @ 三位組員
  - CLAUDE.md 規定做完要記 AI 使用紀錄，AI 沒有主動記，是我問了才補這一筆
- 成熟度：L3（AI 對照範例、文件與程式找出問題，人決定處理方式；未經多代理審查）
- 證據：issue #88 與其留言

### 2026-11-13｜需求／一致性修正｜A～D（PR #89 版）對照程式的全面審查

- Story／範圍：期中文件 A～D（PR #89 的 `6231509`）；PR #89 的留言
- 工具：Claude Code（Opus 5.5），5 個唯讀子代理平行審查
- 怎麼用：請 AI 確認 A～D 與程式是否都對得上；AI 分派 5 個代理，分別審 A、B 業務規則、B 資料表與圖、C、D，各自對照程式回報有證據的問題，主代理再抽查中度問題
- AI 產出：
  - 6 個中度、十多個低度問題，各附文件行號與程式位置
  - 確認一致的範圍：22 張資料表、16 個列舉、名額分配、對戰表、申訴、取消資格頂替、API、技術版本、D 的函式與實體
  - PR #89 的留言，請組長確認這些問題要在 #89 一起改還是期末再改
- 人做了什麼：決定先在 PR #89 留言詢問，不直接改文件；指正留言的發出時機與措辭
- 驗證：
  - 主代理親自抽查 5 個中度問題（`progression.py`、`competition/service.py`、`tournaments/service.py`、`notifications/service.py`、`next-match-queries.ts`），都屬實
  - 排除 1 個代理誤報：「優先期代表隊退出時沒給同校次高」，這條規則在 D 第九節列為 Story 3.8 期中後
- 問題與修正：
  - 審查發現 AI 在 #88 寫的「取消資格不會產生輪空」不完整：準決賽以取消資格定勝負時沒有敗隊，季軍賽會輪空。PR #89 照這句修改，所以 B、C 也跟著寫錯。原因是 AI 當時只看了 `disqualification.py`，沒看 `progression.py`
  - AI 沒先給我看就直接在 PR #89 發出留言，我發現後指正
  - AI 在留言裡用「Demo 時看得到」當理由，根據的是 A 的 M4，但期中不一定有 Demo；我指正後，小標題改成「與程式不一致、建議期中前處理的」
- 成熟度：L3（多個代理平行審查、主代理抽查，人決定處理方式；沒有測試或 CI 自動驗證，所以不到 L4）
- 證據：PR #89 的留言、issue #88

### 2026-11-21｜設計／細部設計｜Story 2.3 分輪設定 BO 數的 spec

- Story／範圍：2.3（期末，分支 `story/2-3-round-bo`）
- 工具：Claude Code（Opus 5.5）＋ bmad-build
- 怎麼用：請 AI 開始做 2.3；AI 依 epic-2 context、epics.md 原版驗收條件、PRD FR-7／FR-8、2.2 的 spec，調查 `bo_for_round`、competition 的呼叫點與 S26 表單後寫 spec
- AI 產出：`spec-2-3-round-bo.md`（I/O Matrix 8 列、7 個 Tasks、4 條驗收條件）；提出 2 個要人決定的問題
- 人做了什麼：
  - 決定本 PR 一併修改 D 的 competition 呼叫點（PR 說明列出、請 D 審查）
  - 決定建立時每輪間隔下限照 FR-7 用預設 BO，BO 較大的輪次由排程自動順延
  - spec 約 3,000 tokens（建議上限 1,600），決定不拆；核准 Checkpoint 1
- 驗證：AI 用 git 判斷 epic-2 context 沒有過期；spec 對照 READY FOR DEVELOPMENT 標準自查
- 問題與修正：AI 調查時發現原 AC 沒寫到、但會造成錯誤的兩件事：季軍賽與決賽的 `round_no` 相同，而且 tournaments 不知道實際對戰表的輪數。所以「依距決賽的輪數對應、季軍賽沿用四強」一定要改到 D 的模組，AI 把它列成問題讓人決定，沒有自己假設
- 成熟度：L3（AI 依既有規格調查並寫 spec，人做兩個決策並核准）
- 證據：`_bmad-output/implementation-artifacts/spec-2-3-round-bo.md` 的 Decisions；commit：未記錄（尚未 commit）

### 2026-11-21｜程式／程式生成｜Story 2.3 分輪設定 BO 數的實作

- Story／範圍：2.3（分支 `story/2-3-round-bo`）
- 工具：Claude Code（Opus 5.5）＋ bmad-build，實作交給只拿 spec 的子代理
- 怎麼用：子代理只依 spec 實作；主代理讀完整 diff 逐項核對 Tasks 與驗收條件，並自己重跑 I/O Matrix 的測試
- AI 產出：
  - 後端：新資料表 `round_setting` 與遷移 `a7d3e9b2c6f4`；純函式 `total_rounds`、`rounds_from_final`、`resolve_round_bo`；`bo_for_round` 新簽名；`TournamentRead.round_bo`
  - competition（D 的模組）：4 個呼叫點改傳總輪數與是否為季軍賽，新增私有函式 `_bracket_rounds`
  - 前端：S26「分輪 BO」區塊、S27 顯示分輪 BO、`round-bo.ts`；重新產生 API client
  - contracts 兩份更新；全部 25 個檔案、+1235／−35 行（含審查後的修補）
- 人做了什麼：在 Checkpoint 1 核准 spec；改到 D 的模組是人的決定
- 驗證：主代理在容器跑 2.3 的兩個測試檔，23 個測試全過，I/O Matrix 8 列都有覆蓋
- 問題與修正：
  - AI 沒照 spec 的 Code Map 沿用 `BoField`：照做的話，巢狀錯誤會被前端寫進預設 BO 欄位，所以改在清單層檢查並記在 Implementation Notes（偏離 Code Map，但符合凍結區的要求）
  - 第一版「分輪 BO」區塊的展開狀態寫成「`open` 或有錯誤」，伺服器錯誤展開後一改選單就會收起、有錯誤時按收合沒反應；審查發現後修正（見下一筆）
  - 子代理手動測試時，在本機開發資料庫建了一筆「分輪 BO 測試盃」，並在容器裡替示範主辦方簽 token 登入瀏覽器；這筆資料需要人自行刪除
- 成熟度：L4（spec → 子代理實作 → 主代理核對 diff 與測試，人只在 checkpoint 決策）
- 證據：`spec-2-3-round-bo.md` 的 Implementation Notes；commit：未記錄（尚未 commit）

### 2026-11-21｜測試／程式審查與測試個案｜Story 2.3 的三層審查與修補

- Story／範圍：2.3（分支 `story/2-3-round-bo`）
- 工具：Claude Code（Opus 5.5）＋ bmad-build 的審查步驟（Blind Hunter、Edge Case Hunter、Verification Gap 三個子代理平行審查）
- 怎麼用：三個審查者只拿 diff（Edge Case Hunter 另可讀 spec），主代理逐條對照程式驗證、分類，再把要修的交回實作子代理
- AI 產出：24 筆發現；判定 7 項 patch、13 項不處理（6 項不成立、7 項一般使用者遇不到）；沒有 intent_gap、bad_spec，也沒有新增 deferred-work
- 人做了什麼：無（這一步依流程由 AI 判定，理由記在 spec 的 Review Triage Log 供人檢查）
- 驗證：
  - 修補後主代理重跑完整驗證：後端 `scripts/test.sh` 2511 passed、覆蓋率 97%；`scripts/lint.sh` 通過
  - 前端 `bun run build`、`typecheck`、`biome check`（304 檔）、`test:unit`（73 檔、1046 passed）都通過
- 問題與修正：
  - 審查發現 AI 改了 D 模組裡的邏輯卻沒有測試守住：抽籤排程依分輪 BO 順延、改場次時間的範圍、季軍賽沿用四強的勝局門檻。把程式改回舊行為，原有測試都不會失敗。補了 3 個後端測試
  - 審查發現 AI 把既有測試改成對名額 16 的賽事傳 `rounds=7`（實際最多 4 輪），已改正
  - 前端展開狀態的 bug（見上一筆）由 Edge Case Hunter 與 Blind Hunter 同時發現，已修正並補斷言
  - 新補的測試沒有反過來驗證（沒有把程式改壞確認會失敗）
  - 主代理整理 diff 時用 `git add -N .`，不小心把兩個無關的未追蹤檔也標記進去，隨即用 `git reset` 還原
  - 主代理第一次寫這份紀錄時用 Python，但這台電腦的 Python 無法執行，指令沒有報錯，紀錄也沒寫進去；檢查檔案才發現，改用編輯工具重寫
- 成熟度：L4（三個審查者平行審查，主代理驗證分類並交回修補，完整測試自動驗證）
- 證據：`spec-2-3-round-bo.md` 的 Review Triage Log；commit：未記錄（尚未 commit）
### 2026-11-21｜設計／細部設計｜Story 2.6 取消賽事的 spec

- Story／範圍：2.6（期末，分支 `story/2-6-cancel-tournament`）
- 工具：Claude Code（Opus 5.5）＋ bmad-build，另派 1 個唯讀子代理調查 7 個面向（tournaments、事件與通知、worker、registration／competition、前端、測試、Alembic head）
- 怎麼用：請 AI 開始做 2.6；AI 依 epics.md 原版驗收條件、PRD FR-10、deferred-work 與子代理的調查寫 spec
- AI 產出：`spec-2-6-cancel-tournament.md`（I/O Matrix 8 列、7 個 Tasks）；提出 2 個要人決定的問題
- 人做了什麼：
  - 決定不改 D、A 既有的 worker 工作，改以測試證明三個工作都略過已取消賽事（偏離 AC 字面「同一個函式」）
  - 決定通知規則照 epics.md 留給 A 的 3.9
  - spec 約 2,800 tokens，決定不拆；核准 Checkpoint 1
- 驗證：AI 用 git 判斷 epic-2 context 沒有過期；確認 S1 徽章、S2 banner、狀態轉換表已存在，縮小範圍
- 問題與修正：AI 發現文件互相矛盾：`notifications/rules.py` 註解寫「2.6 自己登錄」，epics.md 與 CONTRIBUTING 7.2 卻把取消通知放在 3.9；AI 列成問題讓人決定，沒有自己選一邊
- 成熟度：L3（AI 依既有規格調查並寫 spec，人做決策並核准）
- 證據：`_bmad-output/implementation-artifacts/spec-2-6-cancel-tournament.md` 的 Decisions；commit：未記錄（尚未 commit）

### 2026-11-22｜程式／程式生成｜Story 2.6 取消賽事的實作

- Story／範圍：2.6（分支 `story/2-6-cancel-tournament`）
- 工具：Claude Code（Opus 5.5）＋ bmad-build，實作交給只拿 spec 的子代理
- 怎麼用：子代理依 spec 實作；主代理讀完整 diff 核對 Tasks 與驗收條件，用一次性容器重跑 I/O Matrix 的測試（21 passed）
- AI 產出：
  - 後端：事件 `TournamentCancelled`、`cancel_tournament`、`POST /organizer/tournaments/{id}/cancel`；沒有 schema 變更
  - 前端：S27「取消賽事」按鈕與確認對話框、`useCancelTournament`；`ConfirmDialog` 新增選填的關閉鈕文字（審查後）
  - 測試：取消 API 15 個、worker 略過已取消 3 個、S27 前端 11 個以上；contracts 更新
- 人做了什麼：核准 spec；同意把本機開發資料庫降回 1.6 的版本以便手動檢查
- 驗證：主代理在瀏覽器（375 px）走過取消流程：對話框沒有橫向捲軸、取消後 S27 沒有動作、S2 顯示「此賽事已取消」
- 問題與修正：
  - 子代理第一次全套測試有 1 個失敗：新測試檔沒有登錄到 `traceability.yaml`，補上後通過
  - 本機開發資料庫停在另一個分支（2.3）的遷移版本，backend 起不來；子代理沒有自己動資料庫，回報後由人決定處理方式
- 成熟度：L4（spec → 子代理實作 → 主代理核對 diff、測試與瀏覽器，人只在 checkpoint 決策）
- 證據：`spec-2-6-cancel-tournament.md` 的 Implementation Notes；commit：未記錄（尚未 commit）

### 2026-11-22｜測試／程式審查與測試個案｜Story 2.6 的三層審查與修補

- Story／範圍：2.6（分支 `story/2-6-cancel-tournament`）
- 工具：Claude Code（Opus 5.5）＋ bmad-build 的審查步驟（Blind Hunter、Edge Case Hunter、Verification Gap 三個子代理平行審查）
- 怎麼用：三個審查者只拿 diff（Edge Case Hunter 另可讀 spec），主代理對照程式驗證、分類；2 筆屬 intent_gap 交給人決定，其餘修補交回實作子代理
- AI 產出：15 筆發現；2 筆 intent_gap、3 筆 patch、1 筆延後（deferred-work）、9 筆不處理；另新增 1 筆 deferred-work 給 3.9
- 人做了什麼：
  - 決定接受「3.9 前取消的賽事通知會遺失」，不改程式，交給 3.9 第 2 部分決定是否補發
  - 決定確認對話框的關閉鈕改為「保留賽事」
- 驗證：修補後主代理重跑完整驗證：後端 `scripts/test.sh` 2550 passed、lint 通過；前端 build、typecheck、biome、`test:unit`（74 檔、1072 passed）通過
- 問題與修正：
  - 審查發現 spec 的決定有個沒想到的後果：notifications 對沒有規則的事件只記 log 就標為已處理，所以 3.9 上線前取消的賽事永遠不會發通知，但確認對話框寫「會收到通知」。主代理對照 `notifications/service.py` 確認屬實後交給人決定
  - 審查發現對話框的關閉鈕「取消」和「取消賽事」並列容易混淆，也不符合「動詞＋名詞」規則
  - 審查發現取消後讓公開查詢失效的程式沒有測試守住，補了測試；「哪些狀態不能取消」重複定義，改由狀態轉換表判斷
- 成熟度：L4（三個審查者平行審查，主代理驗證分類，人決定 intent_gap，完整測試自動驗證）
- 證據：`spec-2-6-cancel-tournament.md` 的 Review Triage Log、Spec Change Log；commit：未記錄（尚未 commit）

### 2026-11-23｜設計／細部設計｜Story 6.3 申訴逾期提醒與受影響場次暫停的 spec

- Story／範圍：6.3（期末，分支 `story/6-3-appeal-overdue`，從 main `beb855f` 開出）
- 工具：Claude Code（Opus 5.5）＋ bmad-build
- 怎麼用：請 AI 開始做 6.3；AI 依 epics.md 原版驗收條件、epic-6 context 與現有程式（`_handling_deadline`、5.1／5.2／5.5 已有的暫停行為）寫 spec
- AI 產出：`spec-6-3-appeal-overdue.md`（I/O Matrix 10 列、10 個 Tasks）；提出 2 個要人決定的問題
- 人做了什麼：
  - 決定在 D 的 `PublicMatchDetail` 新增 `awaiting_appeal`，由 competition 計算，PR 說明列出並請 D 審查
  - spec 約 3,500 tokens，超過建議長度仍決定不拆；核准 Checkpoint 1
- 驗證：AI 確認 `Appeal.reminded_at` 欄位在既有遷移已建立，本 Story 不需要遷移；確認報到與棄權計時的暫停後端已實作，只補測試
- 問題與修正：AI 發現 S4 沒有資料能判斷「在等前一場申訴」，前端只能看到 `teams_pending`，無法和一般的「對手未定」區分；AI 列出兩種做法讓人選，沒有自己改 D 的 API
- 成熟度：L3（AI 依既有規格與程式調查並寫 spec，人做決策並核准）
- 證據：`_bmad-output/implementation-artifacts/spec-6-3-appeal-overdue.md` 的 Decisions；commit：未記錄（尚未 commit）

### 2026-11-23｜程式／程式生成｜Story 6.3 的實作

- Story／範圍：6.3（分支 `story/6-3-appeal-overdue`）
- 工具：Claude Code（Opus 5.5）＋ bmad-build，實作交給只拿 spec 的子代理
- 怎麼用：子代理依 spec 實作；主代理讀 diff、逐列核對 I/O Matrix 都有測試，再單獨跑完整驗證，最後在瀏覽器手動檢查
- AI 產出：
  - 後端：事件 `AppealReminded`、worker 工作 `remind_due_appeals`（排在 `dispatch_outbox` 前）、`remind_due_appeal`（先鎖賽事、鎖內重新檢查、同一交易寫 `reminded_at`）、S32 `AppealGroup.deadline`、notifications 收件規則（A 的模組，只新增）、`PublicMatchDetail.awaiting_appeal`（D 的模組）；沒有 schema 變更
  - 前端：S4 暫停 banner、徽章「棄權計時暫停」、「計時暫停」；S27、S32 處理期限倒數（剩超過 1 小時灰色、最後 1 小時紅色、過期顯示「已超過處理期限」且不重抓）
  - 測試：提醒 21 個、暫停 7 個以上、worker 3 個、前端倒數與 S4 暫停／恢復等
- 人做了什麼：核准 spec；同意把開發資料庫退回 main 的遷移版本以便手動檢查
- 驗證：
  - 完整驗證（單獨執行）：後端 2843 passed、覆蓋率 97%、lint 通過；前端 typecheck、biome、build 通過，`test:unit` 81 檔 1222 passed
  - 瀏覽器：worker 實際寫入 `reminded_at` 並送出站內通知；S4 暫停提示、S27／S32 紅色與灰色倒數都正確；375 px 的 S4、S32 沒有橫向捲軸
- 問題與修正：
  - 前端全套第一次有 2 個既有的 `match-route` 測試在冷啟動時 5 秒逾時；主代理單獨重跑與重跑全套都通過，判斷不是程式錯誤，記在 spec
  - 手動檢查時 worker 派送通知失敗：開發資料庫雖然標示在最新遷移版本，實際少了 `notification` 與 `disbanded_team_member` 兩張表（之前 2.3 遷移改接在 3.11 之後，alembic 誤以為已套用）。主代理用 `alembic check` 確認差異，補建兩張表後通知正常送出
- 成熟度：L4（spec → 子代理實作 → 主代理核對 diff、測試與瀏覽器，人只在 checkpoint 決策）
- 證據：`spec-6-3-appeal-overdue.md` 的 Implementation Notes；commit：未記錄（尚未 commit）

### 2026-11-23｜測試／程式審查與測試個案｜Story 6.3 的三層審查與修補

- Story／範圍：6.3（分支 `story/6-3-appeal-overdue`）
- 工具：Claude Code（Opus 5.5）＋ bmad-build 的審查步驟（Blind Hunter、Edge Case Hunter、Verification Gap 三個子代理平行審查）
- 怎麼用：Blind Hunter 只拿 diff，另兩位可讀 spec 與程式；主代理對照程式驗證後分類，1 筆 intent_gap 交給人決定，其餘修補交回實作子代理
- AI 產出：約 30 筆發現（含重複）；1 筆 intent_gap、10 項 patch、3 筆延後（deferred-work）、4 筆不處理
- 人做了什麼：決定提醒通知改為標題「申訴待處理」、內文「……的申訴已接近或超過處理期限，請盡快處理。」
- 驗證：修補後重跑完整驗證全部通過（數字見上一筆）；子代理確認新加的「鎖內重讀」測試在拿掉修正時會失敗
- 問題與修正：
  - 實作子代理寫的通知標題「申訴快到處理期限」跟行為不符：決賽、季軍賽在期限當下才提醒，已經逾期才提出的申訴也會立刻提醒；Edge Case Hunter 與 Blind Hunter 指出後交給人決定文字
  - AI 寫的「鎖內重新讀場次」實際沒有重讀：`get_match` 用 `session.get`，拿到的是加鎖前讀進 identity map 的舊物件，主辦方剛改期仍會照舊時間提醒；兩位審查者獨立發現。加上 `session.expire_all()` 後補測試，子代理另外發現原本的測試是因為弱參照碰巧通過，改成持有強參照才真正測到
  - 處理期限把已取消的季軍賽算進去，季軍賽排在決賽前時會太早提醒；這是 6.2 留下的算法，修正後 S27 一起受益
  - Verification Gap 指出 8 處測試太弱（鎖內分支、不 commit、`awaiting_appeal` 負向情境、S32 決賽期限等），以及 S27 測試依賴真實時鐘才通過
- 成熟度：L4（三個審查者平行審查，主代理驗證分類，人決定 intent_gap，完整測試自動驗證）
- 證據：`spec-6-3-appeal-overdue.md` 的 Review Triage Log；commit：未記錄（尚未 commit）
### 2026-11-23｜設計／細部設計｜Story 2.5 抽籤前修改賽事的 spec

- Story／範圍：2.5（期末，分支 `story/2-5-edit-tournament`，從 2.3 的分支開出，因為要修改分輪 BO）
- 工具：Claude Code（Opus 5.5）＋ bmad-build，另派 1 個唯讀子代理調查 8 個面向
- 怎麼用：請 AI 開始做 2.5；AI 依 epics.md 原版驗收條件、FR-9、子代理調查寫 spec
- AI 產出：`spec-2-5-edit-tournament.md`（I/O Matrix 12 列、6 個 Tasks）；提出 2 個要人決定的問題
- 人做了什麼：
  - 決定「提高名額」另設區塊（經 3.7 的 API，單一交易），不與「儲存設定」一起送
  - 決定開放報名後開賽時間不能改（照 FR-9）
  - 核准「不做賽事模式的修改」（自訂模式屬 3.10）；spec 約 3,500 tokens 決定不拆
- 驗證：AI 從狀態轉換表（已允許「報名截止 → 開放報名」）與 4.2 的程式註解確認「報名截止後延長會重新開放」是既定設計，沒有拿來問人
- 問題與修正：無
- 成熟度：L3（AI 依既有規格調查並寫 spec，人做決策並核准）
- 證據：`_bmad-output/implementation-artifacts/spec-2-5-edit-tournament.md` 的 Decisions；commit：未記錄（尚未 commit）

### 2026-11-23｜程式／程式生成｜Story 2.5 抽籤前修改賽事的實作

- Story／範圍：2.5（分支 `story/2-5-edit-tournament`）
- 工具：Claude Code（Opus 5.5）＋ bmad-build，實作交給只拿 spec 的子代理
- 怎麼用：子代理依 spec 實作；主代理讀 diff、單獨跑 I/O Matrix 測試（70 passed），並在瀏覽器 375 px 手動檢查 S28
- AI 產出：
  - 後端：`TournamentUpdate`、`update_tournament`、`PATCH /organizer/tournaments/{id}`（依狀態限制欄位、換遊戲重建快照、報名截止後延長轉回開放報名、只記變動欄位的 `tournament.updated`）；沒有 schema 變更
  - 前端：S28 賽事設定頁、側欄「設定」、獨立的「提高名額」區塊；從 S26 抽出共用欄位元件
  - 測試：後端 `test_update_tournament.py`、前端 `tournament-settings.test.tsx`
- 人做了什麼：核准 spec
- 驗證：手動檢查開放報名與賽程已公布兩種狀態的 S28，延長報名截止後以 API 確認值與操作紀錄
- 問題與修正：
  - 主代理同時在另一個 worktree 跑 2.3 的後端全套測試，與子代理的測試共用 `_test` 資料庫互相干擾，兩邊都出現與本 Story 無關的失敗（2.3 有 11 個、2.5 有 2 個）；單獨重跑後全過。之後規定測試一律排隊執行
  - 主代理手動檢查時用瀏覽器工具直接填 `datetime-local` 欄位，沒有觸發 React 的事件，表單沒有送出；改成以原生 setter 加 input 事件後才送出
- 成熟度：L4（spec → 子代理實作 → 主代理核對 diff、測試與瀏覽器，人只在 checkpoint 決策）
- 證據：`spec-2-5-edit-tournament.md` 的 Implementation Notes；commit：未記錄（尚未 commit）

### 2026-11-23｜測試／程式審查與測試個案｜Story 2.5 的三層審查與修補

- Story／範圍：2.5（分支 `story/2-5-edit-tournament`）
- 工具：Claude Code（Opus 5.5）＋ bmad-build 的審查步驟（Blind Hunter、Edge Case Hunter、Verification Gap 三個子代理平行審查）
- 怎麼用：三個審查者只拿 diff，主代理對照程式驗證、分類，修補交回實作子代理
- AI 產出：22 筆發現加主代理 1 筆；8 筆 patch、1 筆延後（deferred-work）、9 筆不處理
- 人做了什麼：無（這一輪沒有需要人決定的問題）
- 驗證：修補後主代理單獨跑完整驗證：後端 `scripts/test.sh` 2854 passed、覆蓋率 97%、lint 通過；前端 build、typecheck、biome、`test:unit`（81 檔、1208 passed）通過
- 問題與修正：
  - 審查發現 AI 讓報名截止可以「等於」開賽時間，偏離人定的「開賽時間之前」；而且等於時賽事會在開賽時截止、自動抽籤只挑尚未開賽的賽事，會永遠卡在報名截止。主代理對照 `list_closed_before_start_ids` 確認後改為嚴格早於
  - 審查發現 S28 背景重抓會清掉沒儲存的修改，改為只在儲存、提高名額成功或狀態改變時重建表單
  - 審查發現整份替換分輪 BO、尚未開放時只改人數與 BO、切換遊戲等路徑沒有測試守住，補了測試
  - 主代理自己記下的「沒有變更時儲存沒反應」是誤判：程式會送出空的 PATCH 並顯示 Toast，只是當時請求清單已被截斷、Toast 已消失
- 成熟度：L4（三個審查者平行審查，主代理驗證分類並交回修補，完整測試自動驗證）
- 證據：`spec-2-5-edit-tournament.md` 的 Review Triage Log；commit：未記錄（尚未 commit）

### 2026-11-25｜測試／程式審查｜審查 #122（3.10 第 2 部分）對 tournaments 與 S28 的改動

- Story／範圍：3.10 第 2 部分（C 的 PR #122，已由 A、D 核准合併），只看動到 B 負責的 tournaments 模組與 S28
- 工具：Claude Code（Opus 5.5）
- 怎麼用：PR 說明點名請 B 審查，但在 B 審查前已合併；請 AI 事後逐段讀 `git show 563db53` 中 tournaments 的 service、models、router，以及 `TournamentSettingsPage.tsx`、`CreateTournamentForm.tsx` 的差異，並對照測試清單
- AI 產出：審查結論（沒有需要修的問題）與改動摘要：建立與修改賽事加入模式、切換時產生或清除報名連結 token、開放報名後模式鎖定、新增報名連結的主辦方與公開 API；2.5 的狀態規則、放寬限制與重新開放邏輯沒有被改
- 人做了什麼：決定要 AI 審查這個已合併的 PR，並決定記錄
- 驗證：只讀程式碼與測試名稱，沒有執行；確認 token 不在 `TournamentRead`、公開 API 與操作紀錄中（2.5 的 `tournament.updated` 比對 `TournamentRead`，所以不會記到 token）；確認後端 `test_registration_link.py` 與前端 `custom-mode-invite.test.tsx` 有切換模式的測試
- 問題與修正：AI 指出 #122 不是「只新增」，改了 B 既有的 `update_tournament`、`_upcoming_row_changes` 等函式；PR 說明寫是使用者核准的例外，但合併時 B 還沒審查。另記兩個不需修改的邊界：自訂賽事只送優先期會被靜默忽略；自訂切回校園賽且明確送優先期 0 會成為優先期 0 的校園賽（合法值）
- 成熟度：L2（AI 讀 diff 整理結論，人決定範圍；沒有執行測試）
- 證據：PR #122、commit `563db53`；commit：未記錄（尚未 commit）

### 2026-12-10｜測試／測試報告｜F 測試報告擴寫〈肆、效能或壓力測試〉

- Story／範圍：期末文件 F《專案測試報告》第肆章（分支 `docs/f-load-test-detail`）
- 工具：Claude Code（Opus 5.5）
- 怎麼用：B 問為什麼 F 只有 23 頁、範本（G2）有 80 頁；請 AI 逐頁比對兩份 PDF，再依 `scripts/load/README.md` 2026-11-25 的實測結果擴寫壓力測試章節
- AI 產出：頁數差距分析（範本 37 張截圖、28 個手動個案、12 級壓測各一頁圖＋一頁表；F 沒有圖）；改寫的第肆章新增測試 API 表、觀眾輪詢與登入尖峰逐級表、150 人三次重跑表、混合情境各 API p95、卡死後的恢復時間序列與對照實驗、數字解讀；版本紀錄 1.3；重新產生 F 的 PDF 與 Word（23 頁 → 29 頁）
- 人做了什麼：決定先做壓力測試；聽完記憶體與機器差異的說明後決定不重跑、改用既有數據擴寫
- 驗證：用腳本把新章節的每個數字對照 README 與原 F，只找出一個不在來源裡的數字並修正；確認〈陸〉引用的〈肆、四〉仍指向瓶頸分析；用 `build.mjs --dir docs/final --only F` 重新排版後逐頁抽文字檢查
- 問題與修正：(1) AI 一開始直接在這台電腦重跑壓測，沒有先檢查環境；第一級就失敗，看 log 才發現 `run.sh` 的 `python` 指到 Windows Store 的佔位程式，而且主機可用記憶體只剩約 325 MB，跑出來的數字不能用，於是停下並說明，最後由 B 決定不重跑。(2) AI 在恢復時間的說明自行加上「800 ÷ 1.3 ≈ 600 秒」，實際約 615 秒；由數字對照腳本抓出，改回 README 原本「800 人約 9 分鐘」的寫法。(3) 對話中途 AI 改用英文回覆，B 指正後改回中文
- 成熟度：L3（AI 依既有的量測紀錄產出章節，人做範圍與重跑與否的決策，數字用腳本核對）
- 證據：`docs/final/F-專案測試報告.md` 版本 1.3、`scripts/load/README.md`；commit：未記錄（尚未 commit）

### 2026-12-10｜測試／測試個案產生｜F〈壹、一〉改範本格式並新增 17 個畫面操作個案與自動截圖

- Story／範圍：期末文件 F《專案測試報告》〈壹、一〉（分支 `docs/f-test-cases-shots`）
- 工具：Claude Code（Opus 5.5）＋ Playwright
- 怎麼用：B 決定補齊範本缺的手動個案與截圖、全部由 B 一人負責、截圖用明亮版、個案加在各模組後面並改成範本格式；請 AI 起草個案、寫截圖腳本、改排版腳本並改寫 F
- AI 產出：17 個畫面操作個案（合計 30 個）；截圖腳本 `frontend/tests/shots/`（沿用 E2E 輔助函式，一次跑完約 3 分鐘，產生 38 張截圖）；`build.mjs`／`docx-writer.js` 支援 `shots/` 截圖、圖說編號並與圖同頁、「預期畫面」與個案表格不拆頁、表格內長程式碼換行；13 個既有個案改成範本格式；F 29 頁 → 56 頁
- 人做了什麼：決定分工、截圖風格（明亮版）、個案放置方式與表格格式；審查個案草稿；看完 PDF 後要求排版再改善
- 驗證：截圖腳本在每一步檢查預期畫面，全部通過才產生截圖；38 張截圖逐張檢視；`--shots` 輸出 PDF 每頁圖片檢查排版；Word 檔 39 張圖、無缺圖標記；biome 與 `tsc` 通過
- 問題與修正：(1) 個案草稿把送出報名後的狀態寫成「待審核」，對照 E2E 輔助函式後改為實際的「已送出・待分配」。(2) 第一次跑截圖時，AI 沿用 E2E 自建遊戲的段位名稱，與示範資料《英雄聯盟》的段位表不同，API 回 422，改用示範資料的段位表。(3) 管理員申請清單在核准後才截，畫面是空的；送出報名後的截圖捲到下方看不到狀態；都是 AI 逐張檢視截圖時發現並修正腳本。(4) 失敗的那次留下一場測試賽事出現在列表截圖裡，改成腳本開始前把前幾次的測試賽事改為已取消。(5) 排版時截圖先以錯誤的相對路徑載入，`build.mjs` 印出 38 筆找不到檔案；長測試程式路徑超出表格右緣；都由建置輸出與頁面圖片發現後修正。(6) 第一版排版截圖高 10 公分，頁面大量留白、圖說與圖分頁，是 B 看完 PDF 要求改善才處理；AI 加的「圖說併入圖框」第一次沒有作用，因為正規表示式寫在 `build.mjs` 的樣板字串裡，`\d` 少跳脫一次，從頁面圖片看到圖說仍是一般段落才發現
- 成熟度：L3（AI 依既有 E2E 規格與畫面產出個案與截圖，人做範圍與格式決策；截圖由腳本自動驗證）
- 證據：`frontend/tests/shots/f-report.shots.ts`、`docs/final/shots/F/`、F 版本 1.4；commit：未記錄（尚未 commit）

### 2026-12-10｜測試／測試報告｜F〈肆〉依既有壓測數據重繪圖表

- Story／範圍：期末文件 F〈肆、效能或壓力測試〉（PR #137）
- 工具：Claude Code（Opus 5.5）＋ matplotlib
- 怎麼用：OG-Matcha 確認 11/25 的 Locust 原始報表已刪除，建議〈肆〉不放圖；B 認為範本每級都有圖，決定改用 README 的數字自己畫圖，請 AI 畫圖並放進 F
- AI 產出：`docs/final/charts/load_charts.py`，5 張圖（觀眾輪詢延遲與 CPU、登入尖峰延遲、800 人恢復過程、對照實驗），放在 F 圖 39～43；〈肆、一〉註明原始報表未保留；F 56 頁 → 58 頁
- 人做了什麼：決定不重跑、改用既有數據畫圖，並回覆組員
- 驗證：圖中的數字全部逐一抄自 F〈肆〉的表格，沒有推算；逐張檢視圖片與排入 PDF 後的頁面
- 問題與修正：(1) CPU 圖的圖例蓋住「單一核心 100%」的標籤，對照實驗圖左側的兩行標籤擠在一起，AI 檢視輸出圖片後發現並修正。(2) 對照實驗的「原樣」RPS 原始數據是範圍 1.4～1.5，AI 第一版標成單一值 1.5，自己檢查時改成標註範圍
- 成熟度：L3（數據由人提供來源，AI 繪圖，人決定做法）
- 證據：`docs/final/charts/load_charts.py`、`docs/final/shots/F-charts/`、F 版本 1.5

### 2026-12-10｜測試／測試報告｜F〈壹、二〉結果截圖與〈貳〉逐項整合測試

- Story／範圍：期末文件 F〈壹、二〉〈貳〉（PR #137）
- 工具：Claude Code（Opus 5.5）
- 怎麼用：B 對照範本後決定先補截圖與整合測試表（影片暫不做）；請 AI 重跑測試取得結果截圖、依泳道圖寫逐項整合測試
- AI 產出：重跑後端單元（851）、前端單元（1,278）與 12 個整合測試（15 個案例），全部通過；`docs/final/charts/terminal_shots.py` 把實際輸出排成終端機畫面（3 張）；F 沿用 B 的兩張泳道圖（期中後的三個步驟改成現在的函式）；11 項逐項整合測試 IT-SW-01～11，每項的步驟與預期結果對照測試程式的斷言撰寫；F 58 頁 → 70 頁
- 人做了什麼：決定補哪些、不做影片；指定用範本的格式
- 驗證：截圖內容是指令的實際輸出，省略的行數在圖上標明；IT 表逐一讀過對應測試的程式碼；逐頁檢查 PDF；Word 檔 49 張圖、無缺圖
- 問題與修正：(1) 終端機截圖第一版寬 1,180 px，縮到 A4 後字約 5 pt，改為依最長一行決定寬度。(2) 圖說併入圖框的規則原本只套用在截圖，泳道圖的圖說仍是一般段落，看頁面圖片時發現，改成套用到所有圖。(3) AI 重新編圖號時，把版本紀錄 1.5 那一列的「圖 39～43」也一起改掉，等於改寫歷史紀錄，檢查版本紀錄時發現並改回。(4) 逐項整合測試的步驟表跨頁、「測試結果」單獨落在頁首，加上不拆頁規則後改善，〈壹、一〉仍有 2 處未處理
- 成熟度：L3（AI 執行測試並依程式碼撰寫，人決定範圍）
- 證據：`docs/final/charts/terminal_shots.py`、`docs/final/shots/F-charts/result-*.png`、`docs/final/figures/`、F 版本 1.6
### 2026-12-10｜測試／程式審查｜審查 #134（S1 賽事列表兩兩並排、開發工具預設隱藏）

- Story／範圍：S1 版面調整（A 的 PR #134，head `ab78829`），動到 B 負責的 `TournamentList.tsx`（Story 2.4），PR 說明點名請 B 審查
- 工具：Claude Code（Opus 5.5）＋內建瀏覽器
- 怎麼用：請 AI 讀 PR 說明與設定相關的 diff，在本機以 detached 方式切到 PR 分支、重建 frontend 容器，用內建瀏覽器在 1440 px 與 375 px 截圖首頁，看完切回 `main` 重建
- AI 產出：兩種寬度的截圖與檢查結果（1440 px 四個單場分組兩兩並排、卡片等高；375 px 單欄、`scrollWidth` 沒有超出視窗；未設定 `VITE_SHOW_DEVTOOLS` 時開發工具按鈕不出現），以及 GitHub 上的核准審查意見
- 人做了什麼：看截圖後決定核准，並指示 AI 送出核准意見
- 驗證：實際建置並在瀏覽器操作；補驗了 PR 說明寫「尚未重新實測」的 375 px；CI 為綠燈。沒有執行測試；示範資料每組只有 1 場，沒有看到「3 場分組最後一張只佔左半邊」的取捨
- 問題與修正：審查前先看 `main` 的畫面時，AI 直接截了正在跑的 frontend 容器，當成目前的版面回報；後來比對容器映像建置時間（12/9 14:32）與本機未 commit 檔案的修改時間相同，才發現容器包含前一天用 ChatGPT 做、已丟棄的改動，於是切到最新 `main` 重建後重截。之後切 PR 分支時就先重建容器再截圖
- 成熟度：L3（AI 依 PR 說明的測法在實際環境驗證並產出審查意見，人看結果決定核准）
- 證據：PR #134 的 APPROVED 審查；commit：未記錄（尚未 commit）

### 2026-12-10｜程式／refactor｜排版程式的 F 專用規則改為只對 F 生效

- Story／範圍：`docs/midterm/_build/build.mjs`、`docx-writer.js`（A 在 #132 寫的排版程式）；依 D 審查 #137 的建議
- 工具：Claude Code（Opus 5.5）
- 怎麼用：D 指出 #137 新增的排版規則（表格內程式碼換行、只有粗體的段落與下一段同頁、表格不拆頁、圖說併入圖框、「測試結果」與前段同頁）會影響所有文件；B 決定開新分支改成只對 F 生效
- AI 產出：`docs/final/meta.json` 的 F 加上 `"layout": "test-report"`；這些規則改成只在有此設定的文件套用；截圖相關規則只對用到 `shots/` 的文件有作用，維持不變
- 人做了什麼：決定採納 D 的建議、開新分支處理
- 驗證：重新產生期末 E、F、G 與期中 A～D 共 7 份文件，逐頁比對 PDF 文字與 main 上的版本，頁數與每頁文字全部相同；重新產生的檔案沒有提交
- 問題與修正：#137 時 AI 把新規則直接寫成全域 CSS 與 Word 規則，只重新產生 F 檢查，沒有比對其他文件，所以沒發現 E 的表格路徑會從字中間斷開、期中 B、D 的分頁會改變；是 D 審查時重新產生 E、G 比對才發現
- 成熟度：L3（依審查意見修改，以全部文件逐頁比對驗證）
- 證據：PR 說明；commit：未記錄（尚未 commit）

### 2026-12-11｜專案管理與流程／文件｜A～D 對照範本並更新為期末版

- Story／範圍：`docs/midterm/` 的 A～D（期中後 15 個 Story：1.6、2.3、2.5、2.6、2.8、3.7～3.11、4.2、4.5、4.7、5.7、6.3）
- 工具：Claude Code（Opus 5.5）＋子代理
- 怎麼用：先請 AI 把去年範本（114 學年第 2 組）A～G 的 PDF 與我們的 PDF 抽成文字，比對目錄、封面與頁尾；再請 AI 把 A～D 更新為期末版，AI 派四個子代理各改一份，依程式、`sprint-status.yaml`、spec 與 git log 改寫，完成後由主 session 交叉檢查並重新排版
- AI 產出：範本比對結果（七份章節都對得上，列出差異）；A 1.6、B 1.16、C 1.13、D 1.12 四份更新（約 750 行新增、300 行刪除），B 的 8 個使用案例圖與泳道圖原始碼；`meta.json` 改為期末；重新產生 4 份 PDF 與 Word
- 人做了什麼：決定先更新內容再改封面；看完 PDF 後決定 A 的角色表不動、只改說明，不加 E～G 的負責人；決定把待決事項交給組員在 PR 上討論
- 驗證：排版程式沒有畫圖錯誤；用 grep 確認 B、C、D 沒有使用 D 列出的 7 個舊預定函式名稱，剩下的「期中」字樣都是在描述歷史；資料表 27 張、API 95 個端點、worker 10 個工作由子代理對照程式計數；逐張看 B 改過的使用案例圖與泳道圖。沒有逐頁人工核對全部內文
- 問題與修正：(1) AI 比對範本後，只建議把 A～D 的封面與檔名改成期末，沒有先檢查內文；B 問「A～D 內容是期末版的嗎」，AI 才查到四份文件最後更新在 11/19、「期中」共出現 93 次，改為先更新內容。(2) 子代理把多個函式名稱寫在同一行，使用案例圖 3.2.1 與泳道圖的 `disband_team()`、`update_player_profile()` 從字中間斷行，看 PNG 時發現，改成一行一個函式。(3) 改 `meta.json` 時用 Python 字串替換，沒有比對到卻沒有報錯，AI 回頭檢查檔案時才發現，改用編輯工具。(4) 子代理在報告中列出 6 項與 PRD、架構或範本不一致的地方（FR-37 未實作、AD-10 例外、FR-17 遞補順序等），沒有自行決定，交由組員確認
- 成熟度：L4（多個子代理分工改寫，主 session 交叉檢查與排版驗證，人在 checkpoint 決策）
### 2026-12-11｜測試／測試報告｜F 畫面操作截圖改用固定名稱重截

- Story／範圍：`docs/final/F-專案測試報告.md`〈壹、一〉的 38 張截圖（1.6 → 1.7）、`frontend/tests/shots/f-report.shots.ts`、`frontend/tests/e2e/support/bulk.ts`（A 的檔案，只新增函式）
- 工具：Claude Code（Opus 5.5）＋ Playwright
- 怎麼用：B 發現 F 截圖裡的賽事與隊名帶有「juxl」「tyjuxl」這類字尾，請 AI 查原因；AI 查出是截圖腳本沿用 e2e 的 `uniqueSuffix()`，B 決定改掉並重截
- AI 產出：截圖腳本改用固定、好讀的名稱（賽事「FLOW 期末展示盃」、隊伍「學校＋電競隊」、隊員「第 N 隊選手 M」，網域避開示範資料的 example.com）；`bulk.ts` 新增 `createNamedRegisteredTeams`，既有函式不動；`playwright.config.ts` 改寫執行方式為獨立 compose 專案 `flow-shots`（全新資料庫，跑完 `down -v`）；重截 38 張、重新產生 F
- 人做了什麼：決定改名稱並重截
- 驗證：截圖腳本在全新資料庫跑了兩次，都是 1 passed（約 3 分鐘），腳本會檢查每一步的預期結果；biome 通過；逐張看了 7 張截圖，名稱都沒有亂數字尾
- 問題與修正：第一次重截後看截圖，發現主辦方註冊的學校是國立政治大學（沿用 e2e 的 `ORGANIZER_SCHOOL`），社團卻叫「中央電競社」，前後對不上；AI 寫第一版時沒注意到，改成國立中央大學後重截，F 的 TC_1.0-4 測試資料一併修正
- 成熟度：L3（AI 找出原因並依人的決定修改，以實跑截圖腳本驗證）
### 2026-12-11｜測試／測試報告｜G〈參、系統測試〉補整合測試與端對端測試案例

- Story／範圍：`docs/final/G-AI應用文件.md`（1.1 → 1.2）
- 工具：Claude Code（Opus 5.5）
- 怎麼用：B 發現範本 G 的〈系統測試〉有獨立的整合測試與 E2E 案例、我們的 G 沒有，請 AI 從四位組員的 AI 使用紀錄挑案例補上
- AI 產出：用 grep 找出 25 筆標題含整合、端對端、e2e 等字的紀錄，挑出 C 2026-11-02 Story 3.1 接上真實賽事（新案例 13）與 D 2026-11-25 補 FR-23、FR-25 的 e2e（新案例 15）；參的小節改為 8 節，原案例 13～18 改為 14、16～20，伍的 7 處引用同步更新；重新產生 G 的 PDF（26 頁）與 Word
- 人做了什麼：決定要補這兩類案例、補在 G 而不是 F
- 驗證：案例內容逐項對照原紀錄；`expireForfeitDeadlines` 的作用讀 `frontend/tests/e2e/support/db.ts` 確認；用 grep 列出所有「案例 N」引用逐一核對；PDF 目錄的參、系統測試順序正確
- 問題與修正：AI 先前說明範本差異時，只寫「我們的 G 沒有獨立的整合測試和端對端測試案例」，沒有講清楚 F 與 G 的分工；B 以為指的是 F，AI 才補充說明 F 寫測試本身、G 寫 AI 怎麼協助寫測試
- 成熟度：L3（AI 依既有紀錄與 G 的格式產出，人決定範圍）
- 證據：PR 說明；commit：未記錄（尚未 commit）

### 2026-12-11｜專案管理與流程／文件｜依 D 的審查修正 #139（A～D 期末版）

- Story／範圍：`docs/midterm/B-*.md`、`C-*.md`、`D-*.md` 與重新產生的 PDF、Word；#139 與 main 的合併
- 工具：Claude Code（Opus 5.5）
- 怎麼用：B 請 AI 處理 #139；AI 先合併 main 解開衝突，再逐條對照程式檢查 D 的審查意見後修改
- AI 產出：修正 D 指出的 5 處與 2 處小地方：B 的 AUTO_DRAW_SKIP 說明、循序圖二的加鎖順序與 `submit_result()` 回傳型別；C 的退賽遞補通知（文字與循序圖補上 `MatchOpponentsDecided`）與退賽 API 權限；D 的 `unassign_referee_if_member()` 呼叫來源、CompetitionService 類別圖的 `disqualify()`、退賽說明與循序圖；三份文件的版本紀錄
- 人做了什麼：D 審查並指出問題；B 決定處理
- 驗證：逐條對照程式（`retirement.py:215-236`、`service.py:1631-1643` 與 1795、`router.py:340-358`、`notifications/rules.py` 的收件人），7 處都與 D 說的一致；重新產生 B、C、D，用 pdftotext 確認 PDF 中已有 `ScoreEntryState`、`MatchOpponentsDecided`，`MatchRead` 已不在 B
- 問題與修正：這些錯是 AI 先前把 A～D 更新為期末版時留下或沒發現的，例如把 `BracketBackfilled` 寫成只在兩隊確定時發出、說 `unassign_referee_if_member()` 只有一個呼叫者，由 D 對照程式審查時發現。另外，AI 先前說 `.gitattributes` 的 `merge=union` 能避免紀錄檔衝突，但 GitHub 合併時不看這個設定，#139 因此顯示衝突，改在本機合併 main 解開
- 成熟度：L3（AI 依人的審查意見修改，逐條對照程式驗證）
- 證據：#139 的 commit 與審查回覆

### 2026-12-12｜需求／文件｜B 的 FR-17 註明同校遞補與 PRD 不同

- Story／範圍：`docs/midterm/B-軟體需求分析文件.md` FR-17（1.16 → 1.17）與重新產生的 PDF、Word
- 工具：Claude Code（Opus 5.5）
- 怎麼用：#139 的待決定事項中，D 建議 FR-17 照程式寫並註明與 PRD 不同；A 一直沒有回覆，B 決定照 D 的建議補上
- AI 產出：在 FR-17 候補順位的「優先期代表隊已退出」那一點後，補上與 PRD「不計入順位」不同的說明、原因（Story 3.8 讓順位與實際遞補一致），以及同校優先只適用於先搶期；版本紀錄新增 1.17
- 人做了什麼：B 決定採用 D 的建議
- 驗證：對照 PRD `prd.md:353` 的原文與 `spec-3-8-review-and-reject-registration.md` 的 Decisions（第 35、188 行）確認差異與原因；重新產生 B 後用 pdftotext 確認 PDF 有新句子
- 問題與修正：無；AI 先前列待決定事項時漏了 M6 與期末簡報，也把 AD-10 寫得太籠統，重讀 PR 說明後已向 B 更正
- 成熟度：L2（AI 依人的決定修改文件，對照原始規格驗證）
- 證據：本次 PR

### 2026-12-13｜專案管理與流程／文件｜A 的 M6 註明 UAT 不列入整體驗收

- Story／範圍：`docs/midterm/A-軟體專案管理規劃文件.md` 里程碑 M6 與甘特圖說明（1.6 → 1.7）與重新產生的 PDF、Word
- 工具：Claude Code（Opus 5.5）
- 怎麼用：#139 的待決定事項第 5 項（M6 要不要包含 UAT），A 一直沒有回覆；B 先請 AI 確認去年範本有沒有做 UAT，再決定 M6 加註 UAT 不列入
- AI 產出：用 pdftotext 查範本 A、E、F，確認範本 F 只有單元、整合、End-to-End、壓力測試四章，沒有 UAT，E 只在環境表提到「驗收測試」；M6 狀態補上「整體驗收以自動化測試為準，UAT 不列入」與腳本演練、正式試用未進行，甘特圖說明補上「不含正式 UAT」；版本紀錄新增 1.7
- 人做了什麼：B 決定 M6 加註、不在 12/16 前趕做 UAT
- 驗證：對照 F〈伍〉的現況（11/25 演練、正式試用未進行）確認兩份文件一致；重新產生 A 後用 pdftotext 確認 PDF 有新句子（第一次用含括號的字串搜尋得到 0，是表格儲存格換行造成，去掉換行後找到）
- 問題與修正：無
- 成熟度：L2（AI 查證範本並依人的決定修改文件）
- 證據：本次 PR

### 2026-12-14｜專案管理與流程／文件｜期末 A～G 全文件檢查與修正

- Story／範圍：`docs/midterm/A～D`、`docs/final/E～G` 的 Markdown 與重新產生的 PDF、Word；B 的三張圖（`B-usecase-1`、`B-usecase-6`、`B-swimlane-2`）；`scripts/load/README.md`
- 工具：Claude Code（Opus 5.5）、四個檢查子代理
- 怎麼用：B 請 AI 檢查所有文件有沒有問題；AI 派四個子代理分別檢查 A＋E、B、C＋D、F＋G，對照程式、git 紀錄與其他文件，主代理再抽查高嚴重度的項目後彙整；B 決定全部修正並開 PR 給組員審核
- AI 產出：修正約 20 項高嚴重度與十幾項中低嚴重度的問題，例如：E 誤寫直播連結不做；A、F 與壓力測試 README 把併發整合測試的 20 條連線寫成 32 條；A、E、F 對 UAT 的說法不一致；B 的報名狀態圖與送出循序圖沒有「先轉待分配」與自訂賽事的 `decide_custom()`；C 把 `lock_tournament()`、`lock_match()` 列在 Repository、worker 寫成一筆失敗不影響其他筆；D 的退賽條件寫成「第一場待開打」；F 的 NFR-2 沒有驗收數字、延後項目嚴重度 13／43 無法從 `deferred-work.md` 重現；G 寫 CI 跑全部測試。七份文件各加一版版本紀錄（A 1.8、B 1.18、C 1.14、D 1.13、E 1.2、F 1.8、G 1.3）
- 人做了什麼：B 要求檢查、決定直播連結照實作寫、決定全部修正並經 PR 由組員審核
- 驗證：
  - 高嚴重度的項目逐一讀程式確認，例如 `test_first_come_concurrency.py` 的 `WORKERS = 20`、`tournaments/models.py` 的 `livestream_url`、`worker/__init__.py` 的 `_run_item()`、`registration/service.py` 送出時先轉 `pending`、`traceability.yaml` 涵蓋 FR-1～41。
  - G 的 L1、L2 22 筆逐筆列出，確認都在 11/03～11/09。
  - `deferred-work.md` 標「中」6 筆、「低」23 筆。
  - 重新產生 A～G 的 PDF 與 Word，用 pdftotext 確認新句子在 PDF 中；三張改過的圖看過 PNG；七份 Markdown 都是 LF。
- 問題與修正：
  - 這些錯多數是 AI 先前產出或更新文件時留下的，例如 #139 把 F 的版本寫成 1.6、`32 條連線` 照抄 README，由這次子代理對照程式與 git 發現。
  - 子代理的結論不全採用：E、F 的測試功能編號（TC_5.0、TC_6.0）與 B 功能群不同，查證後是 F 依後端模組編號，改為在 F 補對照說明而不是改編號；A 的「測試」負責人只有 commit 作者可對照，無法證實，沒有改。
  - AI 開分支時先 `git merge --ff-only` 才 `git fetch`，新分支少了剛合併的 #144，看 `git log` 發現後重新 fetch 修正。
  - 用 pdftotext 搜中文第一次得到 0，原因是換行與空白，去掉後才找到。
- 成熟度：L4（多個子代理檢查、主代理逐項查證，再修正並重新產生文件）
- 證據：本次 PR

### 2026-12-14｜專案管理與流程／文件｜依 A 的審查更正 #145 的延後項目嚴重度

- Story／範圍：`docs/final/F-專案測試報告.md`〈陸、二〉與 1.8 版紀錄、重新產生的 F 的 PDF 與 Word；#145 與 main 的合併
- 工具：Claude Code（Opus 5.5）
- 怎麼用：A 審查 #145 時指出 F〈陸、二〉的嚴重度統計改錯了；B 請 AI 照意見修正
- AI 產出：〈陸、二〉改回 13 筆中、43 筆低，並寫出計算方式（依各筆 `summary:` 的中文與英文標記，13 筆中有 6 筆附前提、3 筆是壓力測試的瓶頸；1 筆標低但註明改錯時為 medium，計入低）；1.8 版紀錄同步改寫；合併 main（#146）
- 人做了什麼：A 審查並指出錯誤；B 決定照意見修正
- 驗證：用 Python 讀 `deferred-work.md` 的 57 行 `summary:`（56 筆，其中 1 筆有兩行），以中文與英文標記比對：提到中或 medium 的 14 行，扣掉標低、只在遷移檔改錯時為 medium 的 1 筆，得 13 筆，其中附「未證實」「未驗證」「若成立」「若為真」前提的 6 筆，與 A 的數字一致；重新產生 F 後用 pdftotext 確認新句子在 PDF 中
- 問題與修正：上一筆紀錄寫「延後項目嚴重度 13／43 無法從 `deferred-work.md` 重現」是錯的。檢查子代理只數了中文的「（中）」「（低）」，漏了英文的 `(medium)`、`(low)` 與「若成立為 medium」等附前提的寫法；AI 沒有重數就採用並改了 F，由 A 審查時對照原始檔發現
- 成熟度：L3（AI 依人的審查意見修改，重新計算驗證）
- 證據：#145 的審查留言與修正 commit

### 2026-12-14｜專案管理與流程／文件｜A～G 封面加上中央大學校徽

- Story／範圍：`docs/midterm/_build/build.mjs`、`docx-writer.js`、新增 `_build/ncu-emblem.png`、`docs/midterm/README.md`；重新產生 A～G 的 PDF 與 Word
- 工具：Claude Code（Opus 5.5）、Claude 內建瀏覽器
- 怎麼用：B 要求封面加校徽、從中大官網下載；AI 在官網「中大品牌識別」頁找到官方校徽並讀商標使用管理辦法，B 同意後下載，再改排版程式
- AI 產出：校徽裁掉白邊、縮為 600 px 寬；PDF 與 Word 的封面在校名上方置中放 3.2 cm 寬的校徽，並縮小封面各段間距讓封面維持一頁；README 補上圖檔來源與使用依據
- 人做了什麼：B 決定加校徽、從官網下載，日期與簡報先不改
- 驗證：A～G 七份 PDF 的頁數與改前相同，第 2 頁都是目錄，封面都有 1 張圖；A 的 PDF 封面轉成圖檢查版面；A 的 Word 用 Word 轉 PDF 後檢查封面仍是一頁、第 2 頁是目錄
- 問題與修正：官網第一個猜的網址回 403，改從首頁「認識中大」找到品牌識別頁；官網提醒使用校徽要依商標管理辦法申請，AI 讀了辦法第八條（教學研究等非商業使用無需申請）後才請 B 決定，沒有直接下載
- 成熟度：L3（AI 依人的決定修改排版程式，產出後逐份檢查）
- 證據：本次 PR

### 2026-12-14｜專案管理與流程／文件｜G 補組員代號對照、封面日期改為 12/14

- Story／範圍：`docs/final/G-AI應用文件.md`（1.3 → 1.4）、`docs/midterm/A-軟體專案管理規劃文件.md`（1.8 → 1.9）、`docs/midterm/meta.json`、`docs/final/meta.json`；重新產生 A～G 的 PDF 與 Word（#148）
- 工具：Claude Code（Opus 5.5）
- 怎麼用：B 問文件中組員是否都以人名呈現；AI 逐份統計 A～G 中人名與代號的用法，B 決定在 G 補上代號對照，並把封面日期先改為當天
- AI 產出：統計結果（人名只在 A 的分工表、G 的紀錄檔名與封面出現；以 A～D 指人的主要是 G，B 只有版本紀錄一處；C、D、E、F 沒有提到組員）；G 文件說明新增「A 王閎立（組長）、B 蘇采羚、C 邱芯彤、D 黃鉅燊」與案例標題字母的說明；A 成果物表與 M7 的 G 版本同步為 1.4；兩份 `meta.json` 的日期改為 2026 年 12 月 14 日
- 人做了什麼：B 決定補對照、日期先壓當天
- 驗證：七份 PDF 封面都是 12 月 14 日、沒有 11 月 28 日，第 2 頁都是目錄；G 的 PDF 有新增的對照句
- 問題與修正：G 改版後 A 記載的「G 1.3」會變成過時，AI 一併更新 A 並把 A 的本版說明改為 1.9，避免再出現上次檢查發現的版本不同步
- 成熟度：L2（AI 統計並依人的決定修改文件）
- 證據：#148

### 2026-12-15｜專案管理與流程／文件｜A 的成果物補上 Demo 影片連結與產品宣傳片

- Story／範圍：`docs/midterm/A-軟體專案管理規劃文件.md`（1.9）；重新產生 A 的 PDF 與 Word（#148）
- 工具：Claude Code（Opus 5.5）、Claude 內建瀏覽器
- 怎麼用：B 給了配音完成的 Demo 影片 YouTube 連結，問要不要放進文件；AI 用 YouTube oEmbed 確認影片標題，找出 A 裡寫「製作中」的三處，B 決定不寫人名、只寫已完成加連結，並把 D 的宣傳片也列進去
- AI 產出：成果物表的 Demo 影片改為已完成並附連結、新增「產品宣傳片：90 秒橫式主片與 30 秒直式版，已完成」；M7 交付內容與狀態、甘特圖同步（影片完成、期末簡報仍進行中）
- 人做了什麼：B 決定不寫人名、宣傳片也列入
- 驗證：A 的 PDF 仍為 20 頁，含可點的 YouTube 連結與宣傳片文字，原本「由黃鉅燊錄製」已移除；Word 檔也有連結與宣傳片文字
- 問題與修正：A 原寫 Demo 影片「由黃鉅燊錄製」，與 A 自己的紀錄（王閎立 12/13 錄製）及 B 的配音不符，AI 先指出矛盾讓 B 決定；宣傳片在 repo 與 D 的紀錄中都只有 D 本機的檔案路徑，沒有公開連結，所以 AI 沒有編連結，只寫已完成
- 成熟度：L2（AI 查證並依人的決定修改文件）
- 證據：#148

### 2026-12-15｜專案管理與流程／文件｜A 的產品宣傳片補上 YouTube 連結

- Story／範圍：`docs/midterm/A-軟體專案管理規劃文件.md`（1.9）；重新產生 A 的 PDF 與 Word（#148）
- 工具：Claude Code（Opus 5.5）、Claude 內建瀏覽器
- 怎麼用：B 給了兩支宣傳片的 YouTube 連結；AI 用 YouTube oEmbed 查標題與長寬，確認哪支是 90 秒橫式、哪支是 30 秒直式後才寫入
- AI 產出：成果物「產品宣傳片」附上 90 秒橫式主片與 30 秒直式版兩個連結，版本紀錄同步
- 人做了什麼：B 提供連結
- 驗證：A 的 PDF 仍為 20 頁，Demo 與兩支宣傳片共 3 個 YouTube 連結都可點；Word 檔也有 3 個連結
- 問題與修正：上一筆沒有公開連結時，AI 只寫已完成、沒有編連結；這次 B 給的兩個網址沒標明哪支是哪支，AI 以 oEmbed 的標題（90s／30s）與長寬（200×113 橫式、113×200 直式）對應，沒有用猜的
- 成熟度：L2（AI 查證並依人提供的資料修改文件）
- 證據：#148

### 2026-12-15｜專案管理與流程／文件｜修正 PDF 表格跑版（長路徑超出頁面、標題列落單）

- Story／範圍：`docs/midterm/_build/build.mjs`、`docx-writer.js`、`docs/midterm/C-軟體設計文件.md`；重新產生 A～G 的 PDF 與 Word
- 工具：Claude Code（Opus 5.5）
- 怎麼用：B 截圖兩處跑版：C 的「API 設計慣例」表格右邊超出頁面；B 的「名詞定義」表格標題列單獨留在頁尾、內容跑到下一頁。AI 找原因後修排版
- AI 產出：PDF 的表格標題列設為不在其後分頁、表格內的程式碼可在任意字元換行；Word 的表格標題列設「與下段同頁」；C 的兩個巢狀路徑範例改為各占一行
- 人做了什麼：B 發現跑版並截圖
- 驗證：以 PyMuPDF 檢查七份 PDF 沒有文字超出頁面（C 的該列原本到 x=597，頁寬 595；修正後全文件最右 533）；B 的名詞定義表改為整個從下一頁開始、標題列在上；另寫程式掃描「頁面最後是灰底標題列」的頁，B、D 共 10 頁疑似，逐頁看過都是圖中的灰色方框，非落單標題列
- 問題與修正：C 的超長路徑是 AI 在 #145 把 API 巢狀路徑範例改寫時造成的，當時只用 pdftotext 確認文字有進 PDF，沒有檢查版面；AI 起初以為截圖是 Word 檔（頁尾共 84 頁與 PDF 89 頁不同），用 Word 轉檔重現很慢，後來發現頁尾頁數不含封面與目錄、截圖其實是 PDF，改直接檢查 PDF
- 成熟度：L3（AI 定位原因、修排版程式並以程式逐份檢查）
- 證據：本次 PR
