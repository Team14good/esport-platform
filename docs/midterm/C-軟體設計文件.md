# 版本紀錄

| 版本 | 日期 | 修改內容 |
| --- | --- | --- |
| 1.0 | 2026-10-16 | 初版 |
| 1.1 | 2026-10-19 | 依審閱意見修訂：統一用語，新增「尚未開放」狀態與學校清單，補充輪空、棄權期限、名額同分與取消資格規則 |
| 1.2 | 2026-10-20 | 依一致性審查補充加鎖範圍、重新比賽與改派裁判；移除壓力測試與 Locust；新增版本紀錄與參考文獻 |
| 1.3 | 2026-10-28 | 依 Epic 1 實作補充登入憑證機制（7 天有效、不做 refresh token、重設密碼使舊憑證失效、401 的前端處理） |
| 1.4 | 2026-11-11 | 依期中實作（已完成的 35 個 Story）更新模組資料、worker 工作、權限檢查、事件與通知現況、循序圖與主要 API，並標示期中後才實作的項目 |
| 1.5 | 2026-11-12 | 貳、三的模組依賴圖改為只畫相鄰層，並在文字說明上層可呼叫下方任一模組（與 AD-3 一致） |
| 1.6 | 2026-11-12 | 貳、一的部署圖調整連線順序，消除 worker 與 backend 連線的交叉 |
| 1.7 | 2026-11-12 | 未登入的使用者依《軟體需求分析文件》1.8 版改稱「訪客」（壹、三使用者定位與貳、一部署圖） |
| 1.8 | 2026-11-13 | 對照《軟體需求分析文件》1.9 版同步輪空規則（issue #88）：參、二的晉級填位不再把取消資格列為輪空來源，補上準決賽敗隊頂替後的季軍賽輪空，並標示退賽後無人遞補為期中後 |
| 1.9 | 2026-11-15 | 依 PR #89 審查對照程式修正：參、二的輪空來源補上「準決賽以取消資格或輪空定勝負時，季軍賽少了敗隊」；參、一與循序圖改為晉級時依 id 鎖住整個對戰表的場次；AD-14 與參、六、肆、三補上 S12 我的下一場每 60 秒重抓 |
| 1.10 | 2026-11-18 | 系統架構圖標出各服務的程式位置（compose.yml、frontend/src、backend/app/main.py、worker/jobs.py、alembic、core/storage.py、notifications/email.py）；模組依賴圖標出 backend/app/modules/ 下的目錄與事件寫入的 core/events.py |
| 1.11 | 2026-11-18 | 分層架構圖、送出報名與申訴期滿自動確認的循序圖、事件與通知流程圖標出程式檔與函式（router.py、service.py、repository.py、worker/jobs.py、core/*.py） |
| 1.12 | 2026-11-19 | 依 PR #92 審查：申訴期滿自動確認的加鎖順序改為與程式一致（先鎖賽事、再鎖本場，確認時 `advance()` 才鎖整個對戰表）；送出報名循序圖的判定改為先轉已送出・待分配、先搶期才判定；commit 改標 `worker/__init__.py` 的 `_run_item()` |
| 1.13 | 2026-12-11 | 依期末實作同步（50 個 Story 全部完成）：描述期中現況與「期中後」的寫法改為期末現況；更新模組資料（RoundSetting、DisbandedTeamMember、AutoDrawSkip、ResultScreenshot、Notification）、worker 的 10 個工作、事件與通知現況（24 種事件登錄收件規則）、權限例外（tournaments 的 8 個主辦方端點）、狀態機、主要 API（95 個端點）、前端路由（34 個頁面）、示範資料與技術版本（依鎖定檔）；新增參、二的自動抽籤、延長報名與申訴逾期提醒，參、七抽籤後退賽與遞補，參、八結算截圖，陸的壓力測試觀察；依審查修正：退賽遞補的通知補上兩隊確定時的 `MatchOpponentsDecided`（文字與循序圖），退賽 API 的權限改為 `GET` 隊員、`POST` 隊長 |
| 1.14 | 2026-12-14 | 依期末全文件檢查對照程式修正：Repository 的加鎖查詢只留 `lock_bracket_matches()`，`lock_tournament()`、`lock_match()` 改列在 Service（與 D 一致）；worker 的可靠性設計改為一筆失敗時該工作本輪其餘筆數延到下一輪；API 路徑慣例改用實際存在的巢狀範例，拿掉「不超過兩層」 |
| 1.15 | 2026-12-15 | 壓力測試對架構的驗證第 3 點：記錄執行緒池卡死已在 `core/db.py` 修正（PR #150）與重測結果 |

# 壹、系統簡介

## 一、專案動機與目的

校際與社群電競盃賽的主辦方，現在要靠 Google 表單、Excel、FB 公告、Discord 與 email 申訴書才能辦完一場比賽：報名資格要人工計算、對戰表要人工抽、結果靠裁判手記、申訴靠寄信，出了問題也很難追查。本系統把報名、名額分配、抽籤、報到、比分登錄、申訴與檢舉收進同一個網頁系統，讓規則由系統一致地執行，每一步都留下紀錄。

本文件說明系統的整體架構、分層與模組劃分、關鍵機制的設計方式，以及部署與技術選型。各項設計決策以 AD 編號（AD-1～AD-21）標示，本文件在說明各機制時一併註明，完整清單與每條決策的規則摘要列在附錄，讓「需求 → 設計決策 → 實作規則」可以互相追溯。需求編號（FR、NFR）與狀態定義見《軟體需求分析文件》。

本文件描述系統的完整設計，內容依 2026-12-11 的程式碼整理。7 個 Epic、50 個 Story 已全部完成：第一批 35 個 Story 於 2026-11-10 完成，其餘 15 個 Story（通知中心、分輪 BO、修改與取消賽事、操作紀錄查閱、撤回與退回報名、公開正取名單、自訂模式、隊員異動、自動抽籤、抽籤後退賽、隊伍搜尋、結算截圖、申訴逾期提醒）在期中報告後完成。審查時發現、但決定延後處理的小問題記在 `_bmad-output/implementation-artifacts/deferred-work.md`，文中提到時一併註明「延後」。

## 二、系統特色

1. **搶名額不超收**：所有會改變正取、候補或名單的操作，都先鎖住該賽事的資料列再判斷，多人同時報名也不會超收。
2. **規則自動且準時執行**：報名開始、優先期結束、報名截止、報名截止後自動抽籤、賽事開始、逾時判棄權、申訴期滿與申訴逾期提醒都由背景工作程序在期限到達後 1 分鐘內自動處理，不需要主辦方守在電腦前。
3. **遊戲差異全部是設定**：人數、BO 數、每局預估時間、段位對照與比分型態由平台管理員設定，程式中沒有任何依遊戲名稱的分支。
4. **結果可追查**：比分、申訴、取消資格等每一次變更都在同一個交易中寫入操作紀錄，且紀錄不能修改或刪除。
5. **觀賽即時、不需登入**：觀眾在手機上就能看到每 5 秒更新的視覺化對戰樹。

## 三、使用者定位

本系統的使用者包含平台管理員、主辦方、裁判、隊長、選手與訪客六種身分。平台管理員與主辦方使用管理後台；裁判使用場次的比分登錄面板；隊長與選手使用隊伍、報名與場次頁；訪客使用公開頁面，以及註冊與重設密碼頁。系統依身分提供不同的介面與權限，而權限一律在伺服器端檢查，前端隱藏按鈕只是介面上的輔助。

# 貳、系統架構

## 一、系統架構圖

本系統採前後端分離的架構，以 docker compose 啟動五個服務：前端、後端 API、背景工作程序（worker）、資料庫與測試用收信伺服器。瀏覽器載入 React 單頁應用後，所有資料存取都透過後端的 REST API；worker 與後端共用同一份程式碼，負責定時規則與通知寄送。

```mermaid
flowchart LR
  user["使用者瀏覽器<br/>平台管理員・主辦方・裁判<br/>隊長・選手・訪客"]
  subgraph compose["docker compose（compose.yml）"]
    fe["frontend<br/>frontend/src<br/>React 19 + Vite"]
    be["backend<br/>backend/app/main.py<br/>FastAPI REST /api/v1"]
    wk["worker<br/>backend/app/worker/jobs.py<br/>定時規則・通知寄送"]
    db[("db<br/>PostgreSQL 18<br/>遷移：backend/app/alembic")]
    up[("uploads<br/>截圖檔案<br/>core/storage.py")]
    mp["mailpit<br/>測試信箱"]
  end
  user -->|載入頁面| fe
  user -->|"REST／每 5 秒輪詢對戰樹"| be
  be --> up
  be --> db
  wk --> db
  wk -->|"SMTP（notifications/email.py）"| mp
```

| 服務 | 職責 | 對應需求 |
| --- | --- | --- |
| frontend | 所有頁面與對戰樹視覺化；只透過自動產生的 API client 呼叫後端 | FR-34～36、NFR-7 |
| backend | 處理所有使用者操作、權限檢查與業務規則 | FR-1～41、NFR-5 |
| worker | 預設每 20 秒（可設定 15～30 秒）處理到期工作（報名開始、優先期結束、報名截止、自動抽籤、賽事開始、判棄權、申訴期滿、申訴逾期提醒），再把 outbox 事件轉成站內通知並寄送 Email | NFR-4、FR-37 |
| db | 唯一的資料來源；以列鎖保證併發一致，以 trigger 保護操作紀錄 | NFR-1、NFR-3 |
| mailpit | 示範與測試用的收信伺服器，不對外寄信 | FR-37 |

圖中的 uploads 不是服務，而是由 backend 讀寫的 docker volume，存放段位截圖、結算截圖，以及申訴與檢舉的附件（FR-12、FR-28、FR-30、FR-32）。compose.yml 另有一個只在 `--profile e2e` 時啟動的 e2e 服務（Playwright 端對端測試），平常的 `docker compose up` 不會啟動，圖中不畫。

各層的技術與職責如下：

1. **前端層**：以 React 建構單頁應用，採元件化設計。頁面放在 `src/routes/`（TanStack Router 檔案路由），各功能的元件與 hooks 放在 `src/features/<模組>/`，名稱與後端模組一致。前端只使用由 OpenAPI 文件自動產生的 API client，不手寫請求；需要即時更新的畫面以 TanStack Query 輪詢。
2. **後端應用層**：以 Python 與 FastAPI 建構，採模組化單體，依功能切成 6 個業務模組，每個模組內部分為 Router、Service、Repository 三層。後端負責驗證登入（JWT）與所有權限檢查。
3. **背景工作層**：worker 是同一份後端程式碼的另一個進入點，定期查詢資料庫中已到期的工作與未處理的事件，因此 API 程序中不需要任何排程器。
4. **資料層**：PostgreSQL 是唯一的資料來源，以 SQLModel 定義資料表、Alembic 管理遷移；上傳的檔案存在 docker volume，資料庫只存檔案鍵值。

## 二、分層架構

後端每個模組內部都分成三層，再加上各模組共用的核心元件（core）。請求由 Router 或 worker 進入，交給 Service 執行業務規則，Service 透過 Repository 存取本模組的資料表。

```mermaid
flowchart TB
  subgraph entry["進入點"]
    r["Router 層<br/>modules/&lt;模組&gt;/router.py<br/>HTTP 輸入輸出・帳號層級權限・開啟／提交交易"]
    w["Worker 工作<br/>worker/jobs.py<br/>到期項目・outbox 事件"]
  end
  s["Service 層<br/>modules/&lt;模組&gt;/service.py<br/>業務規則・資源層級權限・狀態轉換<br/>寫操作紀錄・發事件"]
  p["Repository 層<br/>modules/&lt;模組&gt;/repository.py<br/>本模組資料表查詢・加鎖"]
  c["Core 共用核心<br/>core/audit.py・events.py・authz.py<br/>clock.py・storage.py・errors.py"]
  d[("PostgreSQL")]
  r --> s
  w --> s
  s --> p
  s --> c
  p --> d
  c --> d
```

### （一）Router 層（控制層）

1. **角色與定位**
   - 負責 HTTP 請求的接收與回應，是使用者操作進入系統的入口。
   - 不處理業務邏輯，只負責把驗證過的資料交給 Service。
2. **負責項目**
   - 解析請求，以 Pydantic schema 驗證輸入格式。
   - 檢查帳號層級的權限：已登入、Email 已驗證、平台管理員、主辦方（以 FastAPI 的 `Depends` 實作）。
   - 開啟資料庫交易，呼叫 Service；成功後提交交易，失敗時回滾。
   - 把業務錯誤轉成統一格式的錯誤回應。
3. **不應包含**
   - 業務判斷，例如名額是否已滿。
   - 直接查詢資料表。

### （二）Service 層（業務邏輯層）

1. **角色與定位**
   - 系統業務規則的核心，例如名額分配、抽籤、晉級、申訴處理。
2. **負責項目**
   - 檢查資源層級的權限：是否為該賽事的主辦方、被指派的裁判、該隊的隊長。
   - 呼叫該模組唯一的狀態轉換函式改變狀態（AD-11）。
   - 需要併發控制時，先透過 Repository 鎖住資料列再判斷（AD-6）。
   - 在同一個交易中寫入操作紀錄（AD-9）與事件（AD-8）。
   - 需要其他模組的資料或動作時，只呼叫該模組 Service 的公開函式，取得的是 Pydantic schema（AD-2）。
3. **不應包含**
   - 提交或回滾交易（由進入點負責，AD-5）。
   - 讀寫其他模組的資料表。
4. **業務錯誤範例**（其餘錯誤代碼於實作各 Story 時定義）
   - `EMAIL_ALREADY_REGISTERED`：Email 已被註冊。
   - `EMAIL_NOT_VERIFIED`：Email 尚未驗證，不能報名或申請成為主辦方。
   - `APPLICATION_PENDING`：已有一筆待審核的主辦方申請。
   - `ALREADY_IN_TOURNAMENT`：同一帳號在同一賽事已加入其他隊伍。
   - `ORGANIZER_CANNOT_JOIN`：主辦方不能在自己主辦的賽事建立或加入隊伍。
   - `TOURNAMENT_INVITE_REQUIRED`：自訂賽事未持有效的報名連結（Story 3.10）。
   - `TOURNAMENT_SETTINGS_LOCKED`：抽籤後只能修改直播連結與場次時間（Story 2.5）。
   - `ROSTER_LOCKED`：名單已鎖定，不能加入隊伍、修改參賽資料，或移除隊員、轉讓隊長、退出、解散（Story 3.11）。
   - `MATCH_TEAMS_PENDING`：場次的隊伍尚未確定，還不能報到。
   - `TOURNAMENT_START_PASSED`：開賽時間已過，不能抽籤。
   - `TEAM_NOT_RETIRABLE`：已有隊伍報到，或輪空隊伍的對手未定又沒有候補，不能退賽（Story 4.5）。
   - `RESULT_NOT_SUBMITTED`：場次沒有送出系列結果（例如判棄權），不能上傳結算截圖（Story 5.7）。
   - `DISQUALIFY_OPPONENT_PENDING`：對手尚未確定又沒有候補，還不能取消資格。

### （三）Repository 層（資料存取層）

1. **角色與定位**
   - 集中處理本模組資料表的查詢與寫入，提供 Service 呼叫的資料存取函式。
2. **負責項目**
   - 本模組資料表的新增、查詢、更新。
   - 加鎖查詢：`lock_bracket_matches()`（依 id 遞增鎖住整個對戰表的場次）以 `SELECT … FOR UPDATE` 實作。鎖單筆賽事與場次的 `lock_tournament()`（`tournaments/service.py`）、`lock_match()`（`competition/service.py`）是 Service 的公開函式，供其他模組在同一交易內加鎖。
3. **注意事項**
   - 不做業務判斷，也不碰其他模組的資料表（AD-1）。
   - 加鎖函式只寫在擁有該資料的模組；其他模組要加鎖時，呼叫該模組 Service 提供的函式。

### （四）Core 共用核心

Core 提供各模組共用、與業務無關的基礎功能，且不得 import 任何業務模組：

| 元件 | 用途 |
| --- | --- |
| audit | 在同一交易中寫入操作紀錄（操作者、所屬賽事、動作、對象、變更前後內容），並提供依賽事查詢紀錄 |
| events | 把事件寫入 outbox 資料表，與業務資料同一交易 |
| authz | 資源層級權限的共用檢查函式，例如 `ensure_tournament_owner(tournament, account_id)`、`ensure_captain(team, account_id)` |
| clock | 取得目前時間的唯一入口，測試時可替換以模擬「30 分鐘後」 |
| storage | 上傳檔案的儲存與讀取，並驗證格式與大小 |
| errors | 業務錯誤的統一格式 |

### （五）Worker 背景工作程序

1. **角色與定位**
   - 與 Router 地位相同的另一個進入點：負責開啟交易、呼叫 Service。
2. **負責項目**
   - 每 15～30 秒（預設 20 秒，`WORKER_POLL_SECONDS`）依 `worker/jobs.py` 的 `JOBS` 清單依序執行十個工作（見下表）。
   - 順序是刻意安排的：自動抽籤排在報名截止之後，同一輪剛截止的賽事這一輪就抽籤；申訴逾期提醒排在分派 outbox 之前，同一輪發出的提醒事件這一輪就分派。每個工作每輪最多處理 100 筆（`DEFAULT_MAX_ITEMS`），避免單一工作佔住整輪。
3. **可靠性設計**
   - 每處理一筆到期項目或一則事件就是一個獨立的交易，一筆失敗只回滾該筆，已提交的不受影響；失敗後該工作本輪其餘筆數延到下一輪（`worker/__init__.py` 的 `_run_item()` 回傳 `False`），其他工作照常執行。同一筆持續失敗會擋住該工作，因此自動抽籤、判棄權與申訴期滿自動確認另以 savepoint 逐場隔離（見參、二），其餘情況列為延後項目。
   - 處理前先加鎖並重新檢查狀態，因此重複執行沒有副作用（冪等）。
   - 場次層級的工作（判棄權、申訴期滿、申訴逾期提醒、賽事開始）先檢查賽事狀態，已取消或已結束的賽事一律略過；自動抽籤只挑「報名截止」且開賽時間未到的賽事，已取消的賽事不會成為候選。

worker 每一輪依序執行的十個工作如下：

| 順序 | 工作 | 呼叫的 Service 函式 | 內容 |
| --- | --- | --- | --- |
| 1 | `open_registrations` | tournaments `open_due_registration()` | 報名開始：尚未開放 → 開放報名 |
| 2 | `allocate_priority_windows` | registration `allocate_due_priority_window()` | 校園賽優先期結束：分配正取與候補（Story 3.4） |
| 3 | `close_registrations` | registration `close_due_registration()` | 報名截止：轉為報名截止，校園賽先做截止補位（Story 3.6） |
| 4 | `auto_draw_closed` | competition `auto_draw_due()` | 報名截止後自動抽籤；正取不足 2 隊時通知主辦方（Story 4.2） |
| 5 | `start_due_tournaments` | competition `start_due_tournament()` | 最早場次開放報到時：賽程已公布 → 進行中 |
| 6 | `judge_forfeits` | competition `forfeit_job`（經 `ForfeitPorts`） | 逾時判棄權（Story 5.2） |
| 7 | `confirm_expired_appeals` | competition `auto_confirm_expired()` | 申訴期滿自動確認並晉級（Story 5.5） |
| 8 | `remind_due_appeals` | disputes `remind_due_appeal()` | 申訴逾期提醒主辦方，每筆只提醒一次（Story 6.3） |
| 9 | `dispatch_outbox` | notifications `dispatch_event()` | 取一則未處理事件，建立站內通知與待寄 Email |
| 10 | `send_pending_email` | notifications `send_next_email()` | 寄出一封待寄的 Email |

## 三、模組劃分與依賴

後端依功能群切成 6 個業務模組。每個實體只屬於一個模組，只有該模組能讀寫它（AD-1）。五個核心模組依下圖由上而下排成固定的呼叫順序：上方的模組可以直接呼叫下方任何一個模組（例如 disputes 可以直接呼叫 registration），反方向一律禁止，因此不會形成循環依賴（AD-3）。圖中只畫相鄰兩層之間的箭頭，跨層的呼叫不另外畫線。

```mermaid
flowchart TB
  subgraph biz["backend/app/modules/"]
    direction TB
    disputes["disputes/<br/>申訴與檢舉"] --> competition["competition/<br/>抽籤、對戰表與場次"]
    competition --> registration["registration/<br/>隊伍與報名"]
    registration --> tournaments["tournaments/<br/>賽事與遊戲設定"]
    tournaments --> identity["identity/<br/>帳號與身分"]
  end
  biz -. "發出事件（core/events.py publish()）" .-> notifications["notifications/<br/>通知"]
  notifications -- 查詢收件人 --> biz
```

圖中的虛線不是函式呼叫：五個核心模組（包含 identity 的驗證信、重設密碼信）只把事件寫入 outbox，由 worker 交給 notifications 處理。notifications 處理事件時，再以實線呼叫各模組 Service 的查詢函式決定收件人。因為沒有任何模組會直接呼叫 notifications，直接呼叫的依賴仍然沒有循環。

| 模組 | 擁有的資料 | 對應功能群（見《軟體需求分析文件》貳、二） | 主要 FR |
| --- | --- | --- | --- |
| identity | Account、School、AccountToken、OrganizerApplication | 1.0 帳號與身分（1.5 除外）、2.1 的學校清單 | FR-1～3、FR-5、FR-6（學校清單）、FR-40 |
| tournaments | GameTitle、RankTier、Tournament、RoundSetting、RefereeInvitation、TournamentReferee | 2.0 賽事建立與遊戲設定、1.5 的裁判邀請 | FR-4、FR-6～10、FR-39 |
| registration | Team、TeamMember、Registration、DisbandedTeamMember、PriorityWindowSettlement | 3.0 隊伍與報名、2.5 的提高名額 | FR-9（提高名額）、FR-11～18、FR-41 |
| competition | Bracket、AutoDrawSkip、Match、MatchGame、CheckIn、ResultScreenshot | 4.0 抽籤與對戰表、5.0 場次進行、1.5 的指派裁判 | FR-4（指派）、FR-19～29 |
| disputes | Appeal、Report | 6.0 申訴與檢舉 | FR-30～33 |
| notifications | Notification、EmailDelivery | 7.4、7.5 通知 | FR-37、FR-38 |
| core | AuditLog、OutboxEvent | 2.7 的操作紀錄、各模組共用 | NFR-3 |

- 所有模組都可使用 core；沒有任何模組直接呼叫 notifications，它只透過事件接收工作。
- 公開觀賽頁（FR-34～36）向各擁有模組的 Service 取資料，不另外建立模組。
- 期中報告後才實作的資料表都歸在使用它的模組：RoundSetting（Story 2.3）以「距決賽的輪數」存每輪 BO（決賽為 0），沒有設定的輪次用賽事快照的 BO；ResultScreenshot（Story 5.7）比原設計多 `team_id`、`uploaded_by` 兩欄（判斷截圖是否公開與操作紀錄需要，見參、八）；Notification（Story 1.6）比原設計多一句說明 `body`，供 Email 內文使用。另有兩張是原設計沒有、實作時新增的表：DisbandedTeamMember（Story 3.11）在解散時保存原隊員的帳號與角色，原隊員的 TeamMember 列則刪除，才能加入同賽事的其他隊伍；AutoDrawSkip（Story 4.2）以（賽事, 報名截止時間）為唯一鍵，記下「這次報名截止已判定正取不足」，主辦方只收到一次通知。
- 抽籤後的退賽遞補與取消資格頂替，一律由 competition 主導：先在鎖內判斷對戰表要怎麼處理（任何拒絕都在這一步發生），再呼叫 registration 更新報名狀態並取得候補，最後寫入對戰表，全部在同一個交易內（AD-4）。退賽與取消資格共用 `competition/retirement.py` 的遞補流程，見參、七。
- 提高名額會讓候補遞補，而 tournaments 不能呼叫 registration，因此由 registration 主導（`POST /tournaments/{id}/capacity`）：先鎖賽事列，再呼叫 tournaments 修改名額，最後依遞補規則遞補。主辦方在 S28 賽事設定頁修改其他欄位時走 tournaments 的 `PATCH`，提高名額另設按鈕走 registration，兩者各是一個交易（Story 2.5）。
- 取消賽事只由 tournaments 把狀態轉為已取消並發出 `TournamentCancelled`，不改報名與場次；其他模組在各自的操作與 worker 工作中檢查賽事狀態，已取消就拒絕或略過（Story 2.6）。
- identity 位於呼叫方向的最底層，但身分切換器要知道帳號有沒有裁判身分，因此 identity 開放註冊點，由應用程式啟動時把 tournaments 的查詢函式注入，呼叫方向不變。
- competition 對 registration 的呼叫集中在 `registration_port.py`；判棄權工作以注入的 `ForfeitPorts` 取得需要的函式，單元測試可以替換。

# 參、關鍵機制設計

## 一、搶報名不超收

**對應需求**：NFR-1、FR-9、FR-11、FR-13～FR-17、FR-41｜**設計決策**：AD-6、AD-12、AD-20

同一賽事所有會改變正取、候補或名單的操作，都必須先以 `SELECT … FOR UPDATE` 鎖住該賽事的資料列，再讀取並判斷，因此這些操作會依序執行，不可能同時讀到「還有 1 個名額」。這些操作包括：送出報名、撤回、退賽、退回、提高名額、優先期結算、截止補位、抽籤、遞補、頂替，以及名單異動（建立隊伍、加入隊伍、填寫參賽資料、移除隊員、轉讓隊長、退出隊伍、解散隊伍）。名單異動也要加鎖，是為了避免多人同時加入時超過人數上限，或同一帳號同時加入同賽事的兩支隊伍；資料表再以（tournament_id, account_id）唯一鍵作為最後一道防線。名額規則依賽事模式（校園賽、自訂）切換，所有與學校或名額相關的判斷都集中在 `AllocationPolicy`（`registration/allocation.py`），其他程式不得自行依模式分支。自訂模式（Story 3.10）由 `allocation.py` 提供不檢查學校、送出當下立即判定（`decide_custom()`）、候補依送出時間排序且沒有每校上限等規則，`service.py` 只呼叫這些函式；自訂賽事另以賽事報名連結（token）限制誰能建立隊伍，連結只在建隊時檢查，重設後已建立的隊伍不受影響。

送出報名時，系統把學校、平均段位積分與送出時間寫入報名資料（快照），之後所有名額分配與候補排序只用這三個欄位，避免有人即時重算、有人用舊值而產生不一致。同分時依送出時間、再依報名 id 排序，結果固定。

```mermaid
sequenceDiagram
  actor Cap as 隊長
  participant R as Router<br/>registration/router.py
  participant S as Service<br/>registration/service.py
  participant T as tournaments<br/>tournaments/service.py
  participant AP as 名額分配規則<br/>registration/allocation.py
  participant DB as PostgreSQL
  Cap->>R: POST /teams/{team_id}/submission
  R->>R: VerifiedAccount<br/>檢查已登入與 Email 驗證
  R->>S: submit_registration()
  S->>T: lock_tournament()
  T->>DB: SELECT …<br/>FOR UPDATE
  S->>S: authz.ensure_captain()、player_profile.submit_blockers()<br/>鎖住後才確認隊長、名單完整、同校
  S->>DB: mark_status()<br/>先轉為已送出・待分配（含三個快照欄位）<br/>audit.record() 寫入 AuditLog
  S->>AP: submit_allocation()<br/>依賽事模式決定分配方式
  alt 校園賽且已過優先期（先搶期）
    S->>S: settle_priority_window()
    S->>AP: decide_first_come() 判定正取／候補
    S->>DB: mark_status()、events.publish()<br/>更新狀態並寫入 OutboxEvent
  else 自訂賽事
    S->>AP: decide_custom()<br/>名額有剩正取，否則候補
    S->>DB: mark_status()、events.publish()<br/>更新狀態並寫入 OutboxEvent
  else 校園賽優先期內
    S->>S: 維持已送出・待分配<br/>由 worker 結算
  end
  S-->>R: TeamDetail
  R->>DB: session.commit()（釋放鎖）
  R-->>Cap: 200 目前的報名狀態
```

場次也採相同做法：報到、登錄比分、送出系列結果、更正、判棄權、提出申訴、自動確認、晉級填位，都先鎖住該場次的資料列。同一個交易同時需要兩種鎖時，順序固定為「先賽事，再依 id 遞增鎖場次」，避免兩條流程以相反順序加鎖而造成死結。會連鎖到下一場或賽事狀態的流程（申訴期滿自動確認、處理申訴）不能先鎖本場、再去鎖下一場或賽事：它們先鎖賽事列，再以 `lock_match()` 鎖本場並重新檢查；確認時 `advance()` 才依 id 遞增一次鎖住整個對戰表的場次（`lock_bracket_matches()`），下一場與季軍賽都在其中，連鎖的輪空確認也不必另外加鎖。

## 二、定時規則與自動晉級

**對應需求**：NFR-4、FR-7、FR-14、FR-16、FR-19、FR-21、FR-25、FR-29、FR-31｜**設計決策**：AD-5、AD-7、AD-13

所有期限都以欄位存在資料表中（例如場次的 `appeal_deadline`、`forfeit_deadline`），不存在記憶體裡。獨立的 worker 每 15～30 秒查詢已到期但尚未處理的資料，處理前先加鎖並重新檢查狀態，因此即使 worker 重啟或重複執行也不會出錯。後端只透過 `core.clock.now()` 取得目前時間，測試時可以替換時鐘，直接驗證「30 分鐘後」的行為。

棄權期限只在場次兩隊都確定時才設定：抽籤時為所有兩隊都已確定的場次設定（第一輪，以及兩支輪空隊伍在第二輪相遇的場次），之後由晉級填位、遞補或頂替讓兩隊確定的那一刻設定，值為「預定開始時間與兩隊確定時間較晚者＋棄權時限」，主辦方修改時間時一併重算。隊伍還沒確定的場次 `forfeit_deadline` 為空，worker 的查詢條件（期限已到）不會選到它。因此「前一場申訴未處理時暫停棄權計時」不需要另外的狀態或暫停旗標：受影響的只有等待該結果的場次，申訴處理完成、勝隊填入時才開始起算；同一輪的其他場次照常進行。

晉級填位時，若某一方的位置確定不會有隊伍，該場直接以輪空確認，並繼續往下一輪推進。這包括：前一場雙方棄權、抽籤後退賽而沒有候補遞補（Story 4.5，該場以 `walkover` 確認、對手晉級），以及季軍賽少了準決賽敗隊（準決賽以取消資格或輪空定勝負，或敗隊頂替進決賽）。取消資格時，沒有隊伍頂替就判對手獲勝，被取消資格的隊伍不進季軍賽；對手尚未確定時拒絕取消資格（`DISQUALIFY_OPPONENT_PENDING`）。賽事本身的時間觸發也由同一個 worker 處理：報名開始時間到時由「尚未開放」轉為「開放報名」，最早場次開放報到時由「賽程已公布」轉為「進行中」。

下圖以申訴期滿自動確認為例，說明 worker 的到期處理與通知寄送：

```mermaid
sequenceDiagram
  participant W as worker<br/>worker/jobs.py
  participant DB as PostgreSQL
  participant C as competition<br/>competition/service.py
  participant N as notifications<br/>notifications/service.py
  loop 每 15～30 秒
    W->>C: confirm_expired_appeals()<br/>→ auto_confirm_expired()（每筆獨立交易）
    C->>DB: 查詢申訴期已過且未處理的場次<br/>lock_tournament()、lock_match()<br/>鎖住後重新檢查狀態與期限
    C->>C: confirm_match()（savepoint 內）<br/>transition_match() → 已確認<br/>結果不自洽的場次跳過
    C->>C: advance()<br/>lock_bracket_matches() 鎖整個對戰表<br/>勝隊填入下一場
    C->>C: 下一場兩隊確定時<br/>start_forfeit_clock()
    C->>DB: audit.record()（system）<br/>events.publish()
    W->>DB: 提交交易<br/>（worker/__init__.py 的 _run_item()）
  end
  W->>DB: dispatch_outbox()<br/>讀取未處理的 OutboxEvent
  W->>N: dispatch_event()
  N->>DB: 依收件規則建立 Notification 與 EmailDelivery<br/>（事件 id＋收件人去重）
  W->>N: send_pending_email() → send_next_email()
  N->>N: 寄出 Email（notifications/email.py）<br/>失敗則記錄並重試
```

**分輪 BO（Story 2.3）**：每輪的 BO 從 RoundSetting 讀取，沒有設定的輪次用賽事快照的 BO，季軍賽沿用 4 強的設定。季軍賽與決賽的輪次編號相同，所以 competition 計算每輪開始時間、單場 BO 與改時間的最小間隔時，多傳總輪數與「是否為季軍賽」。建立賽事時每輪間隔的下限照 FR-7 以預設 BO 計算；某一輪 BO 較大時，由抽籤排程（`plan_round_starts`）自動順延下一輪。

**報名截止自動抽籤（Story 4.2）**：worker 的 `auto_draw_closed` 對「報名截止」且開賽時間未到的賽事呼叫 competition 的 `auto_draw_due()`。手動抽籤（Story 4.1）與自動抽籤共用同一段抽籤流程（排序、產生對戰表、排時間、設定棄權期限、轉為賽程已公布、操作紀錄、`BracketDrawn` 事件），只差在檢查與操作者：自動抽籤的操作者記為系統。設計上的三個重點：

1. **正取不足 2 隊不抽籤、只通知一次**：賽事維持報名截止，同一交易寫入 AutoDrawSkip 並發出 `AutoDrawSkipped` 事件通知主辦方。AutoDrawSkip 以（賽事, 報名截止時間）為唯一鍵，之後的週期不再重複通知；主辦方之後提高名額讓正取補足 2 隊時，worker 在鎖內重新計算正取數，照常自動抽籤。
2. **延長報名會重新嘗試**：報名截止的賽事若主辦方把截止時間延到現在之後（Story 2.5），經 `transition_tournament()` 轉回開放報名；因為唯一鍵含報名截止時間，再次截止時會重新判定，不必改自動抽籤的程式。
3. **一場出錯不卡住其他賽事**：每個候選賽事在自己的 savepoint 內處理（含「已判定不足且仍不足」的預先排除），拋出例外（包括 SQL 錯誤）只回滾並略過那一場，下一場照常抽籤。

**申訴逾期提醒與受影響場次暫停（Story 6.3）**：申訴的處理期限是下一場（含季軍賽）最早的預定開始時間；決賽、季軍賽沒有下一場，處理期限為申訴提出後 1 小時。worker 的 `remind_due_appeals` 在處理期限前 1 小時（決賽、季軍賽在處理期限當下）提醒主辦方：先鎖賽事、再鎖申訴，鎖內重新確認仍未結案、仍未提醒、賽事不是已結束或已取消，通過才在同一交易寫入 `reminded_at` 並發出 `AppealReminded`（見參、三）。受影響場次的「暫停」沿用前述設計，不另加狀態：等待申訴結果的下一場少一隊，`forfeit_deadline` 為空、不開放報到也不判棄權；公開單場 API 另回傳 `awaiting_appeal`（空著的一方，其來源場次為申訴中），前端據此在 S4 顯示「前一場申訴處理中，報到與棄權計時暫停」。

## 三、事件與通知

**對應需求**：FR-37、FR-38｜**設計決策**：AD-3、AD-8、AD-21

通知採「交易式 outbox」設計：Service 不直接寄信，而是透過 `core.events.publish()` 把事件寫入 OutboxEvent 資料表，與業務資料在同一個交易中提交。worker 讀取 outbox，交給 notifications 依 FR-37 的通知對象表決定收件人，建立站內通知並寄送 Email。

```mermaid
flowchart LR
  svc["各模組 Service<br/>core/events.py publish()"] -->|"同一交易寫入"| ob[("OutboxEvent<br/>core/events.py")]
  wk["worker<br/>worker/jobs.py dispatch_outbox()"] -->|讀取未處理事件| ob
  wk --> ns["notifications/service.py<br/>dispatch_event()<br/>依 rules.py 的收件規則決定收件人"]
  ns --> nt[("Notification 站內通知<br/>notifications/models.py")]
  ns --> ed[("EmailDelivery 寄送紀錄<br/>notifications/models.py")]
  ed -->|"SMTP<br/>send_next_email()"| mp["mailpit"]
```

這個設計解決了三個問題：

1. **資料改了但通知沒發**：事件與資料同一交易，資料提交成功，事件一定存在；交易回滾時事件也不存在。
2. **重複通知**：站內通知與寄送紀錄以（事件 id、收件人）為唯一鍵，同一事件重複處理不會重複通知。
3. **寄信失敗拖垮主流程**：Email 失敗只記錄並重試，不回滾任何業務資料。

（事件 id、收件人）只能擋住「同一事件處理兩次」。由 worker 定時檢查而發出的提醒（例如申訴逾期提醒），每次輪詢都可能產生新的事件，因此另在資料列上記錄已提醒的時間（Appeal 的 `reminded_at`）：worker 只挑尚未提醒的申訴，發出事件的同一個交易寫入 `reminded_at`，每筆申訴只提醒一次。

事件名稱一律用過去式（例如 `MatchResultConfirmed` 表示場次已確認，`MatchResultSubmitted` 表示裁判已送出系列結果），內容只帶實體 id 與事件特有的資料。驗證信與重設密碼信（`VerificationEmailRequested`、`PasswordResetRequested`）同樣經 outbox 寄出，但只寄 Email，不建立站內通知。

**收件規則的登錄（Story 1.6）**：事件本身不帶收件人。notifications 的 `registry.py` 提供「事件類型 → 收件規則」的登錄機制，`rules.py` 為每種要通知的事件登錄一個 resolver：它只經各模組 `service.py` 的公開函式查出收件人，為每位收件人產生一份草稿（標題、說明、站內連結，可以因人而異，例如檢舉處理完成時檢舉方與被檢舉方導向各自的隊伍頁）。`dispatch_event()` 依草稿為每位收件人建立一筆 Notification 與一筆 EmailDelivery，Email 以同一份範本（`templates/email.html`）組信。新增一種通知只要在 `rules.py` 登錄，不必修改發出事件的模組。

**期末現況**：程式中共定義 29 種事件，處理方式分三類：

| 類別 | 事件 | 處理方式 |
| --- | --- | --- |
| 只寄 Email | `VerificationEmailRequested`、`PasswordResetRequested` | 只建立 EmailDelivery，不建立站內通知（AD-21）；worker 分派時優先取這兩種，一般事件分派失敗時也不會卡住註冊與重設密碼 |
| 站內通知＋Email（24 種） | 帳號：`OrganizerApplicationSubmitted`、`OrganizerApplicationApproved`、`OrganizerApplicationRejected`<br/>賽事：`TournamentCancelled`<br/>報名與隊伍：`RegistrationAllocated`、`RegistrationBackfilled`、`RegistrationRejected`、`TeamMemberRemoved`、`CaptainTransferred`、`TeamDisbanded`<br/>抽籤與場次：`BracketDrawn`、`AutoDrawSkipped`、`BracketBackfilled`、`OpponentRetired`、`MatchRescheduled`、`MatchOpponentsDecided`、`MatchForfeited`、`RefereeAssigned`、`RefereeUnassigned`<br/>申訴與檢舉：`AppealFiled`、`AppealResolved`、`AppealReminded`、`ReportFiled`、`ReportResolved` | 依 `rules.py` 的收件規則建立站內通知並寄 Email |
| 不通知 | `MatchResultSubmitted`、`MatchResultConfirmed`、`TeamCheckedIn` | 沒有登錄收件規則，worker 記錄後標為已處理 |

resolver 查不到實體（例如對戰表已不存在）或事件內容格式錯誤時，記錄後略過該事件，免得重試也不會成功的事件卡住後面的事件；其他例外（程式錯誤、資料庫暫時失敗）則回滾，下一輪重試。Email 寄送失敗時依 1、2、4、8 分鐘重試，第 5 次失敗後標為失敗。前端以鈴鐺每 30 秒輪詢未讀數（AD-14），通知頁 S14 每頁 20 則，點擊後標為已讀並導向連結；別人的通知回 404，不透露通知 id 是否存在。

**延後項目**（記在 deferred-work）：一般事件之間沒有重試上限，某則事件的 resolver 一直拋非預期例外時，之後的一般通知會被延後；`RefereeUnassigned` 沒有區分「晉級衝突自動收回」與「主辦方收回」，目前只通知被取消的裁判，FR-37「晉級衝突時另通知主辦方」尚未實作。

## 四、權限控管

**對應需求**：FR-4、FR-5、FR-11、NFR-5｜**設計決策**：AD-10、AD-19

權限分兩層，都在伺服器端檢查：

| 層級 | 檢查內容 | 實作位置 |
| --- | --- | --- |
| 帳號層級 | 已登入、Email 已驗證、平台管理員、主辦方 | Router，以 `Depends` 實作 |
| 資源層級 | 是否為該賽事的主辦方、被指派的裁判、該隊的隊長或隊員 | Service 方法開頭，呼叫 `core.authz` 的共用函式 |

資源層級的檢查寫在 Service 而非 Router，是因為 worker 與其他模組也會呼叫 Service，寫在 Router 會被繞過。`core.authz` 的函式只接收呼叫端已載入的實體，或從其他模組 Service 取得的 schema，自己不查資料庫。場次直接以 `referee_account_id` 存放被指派裁判的帳號 id，competition 的 Service 比對這個欄位與登入帳號，不必再查 tournaments 的 TournamentReferee；指派時由 competition 呼叫 `is_referee()` 確認該帳號是此賽事的裁判，並呼叫 registration 確認該帳號不是兩隊的隊員。場次未指派裁判時，由主辦方代登，competition 先向 tournaments 取得賽事的 schema，再交給 `ensure_tournament_owner()` 檢查。隊長身分由 registration 判斷：competition（報到）與 disputes（申訴、檢舉）向 registration 取得隊伍或隊長資訊，再比對登入帳號，不合時回 403 `CAPTAIN_REQUIRED`。主辦方不能接受自己賽事的裁判邀請；場次沒有裁判時由主辦方代登。

**例外**：tournaments 有 8 個主辦方端點在 Router 載入或鎖住賽事後直接呼叫 `ensure_tournament_owner()`，再交給 Service：

| 類型 | 端點 |
| --- | --- |
| 唯讀（5 個） | `GET /organizer/tournaments/{id}`、`GET .../referee-invitation`、`GET .../referees`、`GET .../registration-link`、`GET .../audit-log` |
| 寫入（3 個） | `PATCH /organizer/tournaments/{id}`（修改賽事，Story 2.5）、`POST .../cancel`（取消賽事，Story 2.6）、`POST .../registration-link`（重設自訂賽事的報名連結，Story 3.10） |

期中只有前三個唯讀端點如此。期中後新增的三個寫入端點沿用同樣寫法：Router 先以 `lock_tournament()`（取消賽事為 `get_tournament()`，鎖在 Service 內）取得賽事、檢查主辦方身分，再呼叫 Service 的 `update_tournament()`、`cancel_tournament()`、`reset_invite_link()`。這幾個 Service 函式目前只有這些 Router 呼叫，worker 與其他模組沒有呼叫它們，所以檢查不會被繞過；但這與 AD-10「寫入操作在 Service 檢查」的字面不同，日後若有其他進入點呼叫這些函式，必須在呼叫端補上同樣的檢查。其他模組的寫入操作（例如提高名額、退回報名、抽籤）仍在 Service 檢查。

未登入也能呼叫的寫入 API 只有 identity 的 `PUBLIC_WRITE_ROUTES` 所列的 7 個（註冊、驗證 Email、重寄驗證信、登入、寄送重設密碼信、檢查重設連結、重設密碼），其他寫入端點一律至少要求登入，測試會逐一檢查。

身分衝突也在資源層級檢查：registration 建立或加入隊伍時，向 tournaments 確認該帳號不是此賽事的主辦方；晉級填位後若指派的裁判成了其中一隊的隊員，competition 取消該場的指派並發出 `RefereeUnassigned` 事件（目前只通知被取消的裁判，另通知主辦方改派列為延後項目，見參、三）。

不需登入的公開 API 只能回傳名稱以 `Public` 開頭的 schema（例如 `PublicBracket`），這類 schema 不包含 Email、學校與段位截圖，從結構上避免個資外洩。

## 五、狀態機與操作紀錄

**對應需求**：NFR-3、《軟體需求分析文件》參、四的狀態圖｜**設計決策**：AD-9、AD-11

1. **狀態機**：賽事、報名、場次三種有狀態的實體，各自在擁有模組的 Service 中只有一個轉換函式，依照狀態轉換表檢查合法性，不合法時拋出業務錯誤；其他程式不得直接指派狀態欄位。狀態以 Python `StrEnum` 定義，值為英文。場次的「暫停」不是一個狀態，而是待開打且 `forfeit_deadline` 為空（見參、二）。三個轉換表在期中就依《軟體需求分析文件》的狀態圖完整定義，期中後沒有修改；期中後完成的 Story 只是新增了觸發其中幾條轉換的操作（見下表最後一欄）。
2. **操作紀錄**：報名、名額分配、抽籤（含自動抽籤與正取不足略過）、比分登錄與送出、結算截圖上傳、申訴、檢舉、取消資格、時間修改，以及期中後的修改與取消賽事、重設報名連結、撤回與退回報名、隊員異動與解散、退賽，都由 Service 在同一個交易中呼叫 `core.audit.record(操作者, 所屬賽事, 動作, 對象, 變更前, 變更後)`。每筆紀錄都帶所屬賽事（帳號類的操作為空）。主辦方在 S34 操作紀錄頁（Story 2.8）查閱自己賽事的紀錄：tournaments 確認主辦方身分後，以 `core.audit.list_for_tournament()` 依賽事篩選，不需要跨模組查詢各實體表；頁面由新到舊、每頁 20 筆，唯讀，不提供篩選與匯出。worker 自動執行的操作，操作者記為 system（資料庫中 `actor_id` 為空）。程式中不對 AuditLog 發出 UPDATE 或 DELETE，資料庫 trigger 也會拒絕這兩種操作。

| 實體 | 轉換函式 | 狀態（值） | 期中後新增的觸發操作 |
| --- | --- | --- | --- |
| 賽事 | tournaments `transition_tournament()` | 尚未開放 `upcoming`、開放報名 `open`、報名截止 `closed`、賽程已公布 `published`、進行中 `ongoing`、已結束 `finished`、已取消 `cancelled` | 取消賽事：尚未結束的賽事轉為已取消（Story 2.6）；延長報名截止：報名截止轉回開放報名（Story 2.5）；自動抽籤：報名截止轉為賽程已公布（Story 4.2） |
| 報名 | registration `mark_status()` | 組隊中 `forming`、已送出・待分配 `pending`、正取 `accepted`、候補 `waitlisted`、退回 `rejected`、撤回 `withdrawn`、已參賽 `drawn`、退賽 `retired`、取消資格 `disqualified` | 撤回與解散（Story 3.7、3.11）、退回與退回後重新組隊（Story 3.8）、抽籤後退賽與候補遞補為已參賽（Story 4.5） |
| 場次 | competition `transition_match()` | 待開打 `scheduled`、進行中 `live`、申訴期 `appeal_window`、申訴中 `appealed`、已確認 `confirmed`、已取消 `voided` | 退賽無人遞補：待開打直接以 `walkover` 確認（Story 4.5） |

## 六、其他設計決策

| 機制 | 做法 | 設計決策 |
| --- | --- | --- |
| 交易邊界 | 一個使用案例一個交易；由 Router 或 worker 提交，Service 與 Repository 不提交 | AD-5 |
| 跨模組資料 | 跨模組只回傳 Pydantic schema（例如 `RegistrationRead`），不回傳 ORM 物件 | AD-2 |
| 遊戲可設定 | 建立賽事時把遊戲設定複製進賽事；程式不依遊戲名稱分支 | AD-12、AD-18 |
| 時間 | 資料庫以 timestamptz 存 UTC，API 回傳 ISO 8601，前端顯示台北時間 | AD-13 |
| 即時更新 | 不做 WebSocket，只有四種輪詢：對戰樹與場次頁每 5 秒、未讀通知數每 30 秒、倒數到期後當頁每 5 秒（最多 2 分鐘）、我的下一場（S12）每 60 秒 | AD-14 |
| 檔案 | 存在 docker volume，經 API 依權限下載；限 5 MB 以內的 JPG 或 PNG | AD-15 |
| 一次性 token | 驗證信與重設密碼 token 只存雜湊、用一次即失效，重新產生時作廢舊的 | AD-21 |
| 登入憑證 | JWT access token 7 天有效，不做 refresh token；帳號帶 `credentials_version`、token 帶 `ver`，兩者不同即回 401，重設密碼時加 1 使其他裝置登出；前端收到 401 時清除登入狀態並導回登入頁（帶 `redirect`） | Story 1.4、1.5 |
| 測試資料庫 | 整合與端對端測試都使用真的 PostgreSQL，不以 SQLite 代替 | AD-16 |

## 七、抽籤後退賽與遞補

**對應需求**：FR-17、FR-18、FR-22、FR-33｜**設計決策**：AD-4、AD-6、AD-7、AD-20

抽籤前與抽籤後的隊伍異動由不同模組負責（AD-4）：抽籤前的撤回（Story 3.7）、退回（Story 3.8）、提高名額與取消資格，只改報名狀態，由 registration 在鎖住賽事後依當下階段的遞補規則交給候補；抽籤後的退賽（Story 4.5）與取消資格（Story 6.5）會改動對戰表，由 competition 的 `retirement.py` 主導。

```mermaid
sequenceDiagram
  actor Cap as 隊長
  participant C as competition<br/>competition/retirement.py
  participant R as registration<br/>經 competition/registration_port.py
  participant DB as PostgreSQL
  Cap->>C: POST /teams/{team_id}/retirement<br/>retire_team()
  C->>DB: lock_tournament()<br/>lock_bracket_matches()
  C->>C: 鎖內確認：沒有已確認場次、<br/>唯一未結束的場次待開打、沒有人報到
  C->>R: retire_registration()<br/>已參賽 → 退賽
  C->>R: backfill_drawn_from_waitlist()<br/>取候補第 1 位
  alt 有候補
    C->>DB: 遞補隊接手同一個位置<br/>報名轉為已參賽
    C->>DB: events.publish(BracketBackfilled)<br/>通知遞補隊全員
    opt 兩隊都確定
      C->>C: start_forfeit_clock()
      C->>DB: events.publish(MatchOpponentsDecided)<br/>通知兩隊隊長
    end
  else 沒有候補
    C->>DB: 該場以 walkover 確認<br/>advance() 對手晉級
    C->>DB: events.publish(OpponentRetired)
  end
  C->>DB: audit.record()
```

1. **加鎖與檢查**：先鎖賽事、再依 id 遞增鎖住對戰表全部場次（AD-6），在鎖內確認隊伍沒有已確認的場次、唯一未結束的場次是待開打，且雙方都還沒報到；任何拒絕都在寫入前發生，回 409 `TEAM_NOT_RETIRABLE`。
2. **先釋出名額、再取候補**：registration 先把退賽隊轉為退賽，讓該校的名額先釋出，再取候補第 1 位。校園賽的順位依平均段位積分、送出時間、報名 id，每校正取與已參賽合計不超過 2 隊；自訂賽事取最早送出的候補，不限每校隊數（AD-20）。
3. **遞補**：有候補時由遞補隊接手同一個位置，報名直接轉為已參賽，並通知遞補隊全員（`BracketBackfilled`）；兩隊都確定時另外重設棄權期限（AD-7），並以 `MatchOpponentsDecided` 通知兩隊隊長對手與時間。沒有候補時該場以 `walkover` 確認、對手晉級，並以 `OpponentRetired` 通知對手隊長。輪空隊伍的對手還沒確定又沒有候補時拒絕退賽：移出後那一方永遠不會有隊伍，晉級規則沒有「這一方不會有隊伍」的標記，要等對手確定。
4. **與取消資格共用**：主辦方查證檢舉屬實而取消資格時，若隊伍符合同樣的條件（沒有已確認場次、唯一未結束的場次待開打），改走同一套遞補，並刪除被取消隊伍的報到；沒有候補時維持以 `disqualified` 判對手獲勝。第一場已開打或已贏過的隊伍，仍由 `disqualification.py` 判對手獲勝、不遞補。

## 八、結算截圖與檔案儲存

**對應需求**：FR-28｜**設計決策**：AD-5、AD-15

所有上傳檔案（段位截圖、結算截圖、申訴與檢舉附件）都經 `core/storage.py` 存取：`save_image()` 同時檢查宣告的 MIME 與檔頭的 magic bytes，只收 JPG、PNG；大小邊讀邊算，超過 5 MB 立刻停止；內容先寫到暫存檔，驗證通過才改名成正式鍵值（例如 `<uuid hex>.png`），任何失敗都刪掉暫存檔。資料庫只存鍵值，檔案一律經 API 依權限下載。

結算截圖（Story 5.7）的設計重點：

1. **何時能上傳**：系列結果送出後，勝隊隊長就能上傳與更換，沒有截止時間；判棄權、輪空、取消資格判負的場次沒有送出系列結果，回 409 `RESULT_NOT_SUBMITTED`。一場最多一張，更換時覆寫同一列。
2. **何時公開**：截圖只在「上傳的隊伍是目前的勝隊，且上傳時間不早於這次送出結果的時間」時公開。申訴更正讓勝隊換人後，原勝隊的截圖不再顯示，新勝隊可以重新上傳。所以資料表比原設計多存上傳當下的 `team_id` 與上傳者 `uploaded_by`。
3. **檔案與交易一致**：檔案系統不在資料庫交易內，所以由 Router 在提交後處理檔案：提交失敗時刪除剛存的新檔；提交成功後才刪除被更換的舊檔，不會出現「資料庫指向已刪除的檔案」。
4. **只是佐證**：截圖不改場次狀態、期限與晉級，確認與晉級流程也不讀這張表。

# 肆、介面設計

## 一、API 設計慣例

| 項目 | 慣例 |
| --- | --- |
| 路徑 | `/api/v1/<複數資源>`，使用 kebab-case；子資源以巢狀路徑表示，例如：<br>`/organizer/tournaments/{tournament_id}/registrations`<br>`/tournaments/{tournament_id}/matches/{match_id}/games/{game_no}` |
| 識別碼 | 所有資源的 id 為 UUID |
| 時間 | ISO 8601 格式並帶時區 |
| 業務錯誤 | 回傳 4xx，內容為 `{"detail": {"code": "UPPER_SNAKE", "message": "繁中訊息"}}` |
| 格式錯誤 | 沿用 FastAPI 預設的 422 |
| 公開資料 | 不需登入的 API 只回傳 `Public*` schema |
| 文件 | 由 FastAPI 自動產生 OpenAPI 文件，前端據此產生 API client |

## 二、主要 API 資源

下表依 2026-12-11 的程式碼整理（各模組 `router.py` 與 `api/routes/utils.py`，路徑省略前綴 `/api/v1`），共 95 個端點：identity 18、tournaments 21、registration 17、competition 21、disputes 14、notifications 3、健康檢查 1。每個端點的完整參數見自動產生的 OpenAPI 文件。

| 資源 | 端點 | 所屬模組 | 權限 |
| --- | --- | --- | --- |
| 帳號與登入 | `POST /accounts`、`POST /email-verifications`、`POST /verification-emails`、`POST /password-reset-emails`、`POST /password-reset-checks`、`POST /password-resets`、`POST /access-tokens`、`GET`／`PATCH /accounts/me`、`GET /accounts/me/identities` | identity | 公開／登入 |
| 學校清單 | `GET /schools`、`POST /admin/schools`、`PATCH /admin/schools/{id}` | identity | 公開／平台管理員 |
| 主辦方申請 | `POST /organizer-applications`、`GET /accounts/me/organizer-application`、`GET /admin/organizer-applications`、`POST /admin/organizer-applications/{id}/approval`、`.../rejection` | identity | 已驗證帳號／平台管理員 |
| 遊戲 | `GET /games`、`GET`／`POST /admin/games`、`GET`／`PUT /admin/games/{id}` | tournaments | 主辦方／平台管理員 |
| 賽事 | `GET /tournaments`、`GET /tournaments/{id}`、`GET`／`POST /organizer/tournaments`、`GET`／`PATCH /organizer/tournaments/{id}`、`POST /organizer/tournaments/{id}/cancel` | tournaments | 公開／主辦方 |
| 自訂賽事報名連結 | `GET /tournaments/{id}/registration-link-status`、`GET`／`POST /organizer/tournaments/{id}/registration-link` | tournaments | 公開／主辦方 |
| 操作紀錄 | `GET /organizer/tournaments/{id}/audit-log` | tournaments | 主辦方 |
| 裁判邀請 | `GET`／`POST /organizer/tournaments/{id}/referee-invitation`、`GET /organizer/tournaments/{id}/referees`、`GET /referee-invites/{token}`、`POST /referee-invites/{token}/accept` | tournaments | 主辦方／公開／帳號 |
| 隊伍與報名 | `POST /tournaments/{id}/teams`、`GET /teams/{id}`、`GET /team-invites/{token}`、`POST /team-invites/{token}/members`、`PUT /teams/{id}/members/me/profile`、`POST /teams/{id}/submission`、`POST /teams/{id}/withdrawal`、`GET /accounts/me/teams` | registration | 隊長／選手 |
| 隊員異動 | `POST /teams/{id}/members/{account_id}/removal`、`POST /teams/{id}/captain-transfer`、`POST /teams/{id}/departure`、`POST /teams/{id}/disbandment` | registration | 隊長／隊員 |
| 正取名單 | `GET /tournaments/{id}/accepted-teams` | registration | 公開 |
| 報名管理 | `GET /organizer/tournaments/{id}/registrations`、`GET .../registrations/{rid}/members/{account_id}/rank-screenshot`、`POST .../registrations/{rid}/rejection`、`POST /tournaments/{id}/capacity` | registration | 主辦方 |
| 抽籤與對戰表 | `POST /tournaments/{id}/draw`、`GET /organizer/tournaments/{id}/draw-status`、`GET /tournaments/{id}/bracket` | competition | 主辦方／公開 |
| 場次管理 | `GET /tournaments/{id}/manage/matches`、`PATCH /tournaments/{id}/matches/{mid}/schedule`、`PUT`／`DELETE /tournaments/{id}/matches/{mid}/referee` | competition | 主辦方 |
| 場次進行 | `GET /tournaments/{id}/matches/{mid}`、`GET`／`POST .../check-in`、`GET .../score-entry`、`PUT`／`DELETE .../games/{game_no}`、`POST .../submit`、`GET /me/next-matches`、`GET /me/referee/matches` | competition | 公開／隊長／裁判 |
| 結算截圖 | `PUT`／`GET /tournaments/{id}/matches/{mid}/result-screenshot`、`GET .../result-screenshot-state` | competition | 勝隊隊長／公開／登入 |
| 抽籤後退賽 | `GET`／`POST /teams/{id}/retirement` | competition | 隊員（`GET`）／隊長（`POST`） |
| 申訴 | `GET .../appeal-state`、`POST .../appeals`、`GET .../appeal-result`、`GET /organizer/tournaments/{id}/appeals`、`POST /organizer/tournaments/{id}/matches/{mid}/appeal-resolution`、`GET .../replay-window`、`GET /organizer/appeals/{id}/attachment` | disputes | 隊長／主辦方／公開 |
| 檢舉 | `GET /tournaments/{id}/reportable-teams`、`POST /tournaments/{id}/reports`、`GET /organizer/tournaments/{id}/reports`、`POST /organizer/reports/{id}/resolution`、`GET /organizer/reports/{id}/attachment`、`GET /teams/{id}/disqualification` | disputes | 隊長／主辦方 |
| 待處理清單 | `GET /organizer/tournaments/{id}/open-disputes` | disputes | 主辦方 |
| 通知 | `GET /notifications`、`GET /notifications/unread-count`、`POST /notifications/{id}/read` | notifications | 登入 |
| 健康檢查 | `GET /utils/health-check` | api | 公開 |

分輪 BO 沒有獨立的端點：建立與修改賽事時隨賽事設定一起送出（`POST`／`PATCH /organizer/tournaments`），由 tournaments 寫入 RoundSetting。

## 三、前端架構

1. **頁面結構**：公開頁（賽事列表、賽事頁、對戰樹、場次頁）、帳號頁（註冊、登入、身分切換）、隊伍與報名頁、裁判的比分登錄面板、主辦方後台與平台管理後台，規劃共約 38 個畫面。`frontend/src/routes/` 目前有 34 個頁面路由與 2 個後台版面路由（`admin/route.tsx`、`organizer/tournaments/$tournamentId/route.tsx`），另加根版面 `__root.tsx`；期中時為 29 個頁面路由，期中後新增 5 個：通知頁 S14（`notifications.tsx`）、正取隊伍分頁（`tournaments/$tournamentId/teams.tsx`），以及主辦方後台的賽事設定 S28、報名清單 S29、操作紀錄 S34（`settings.tsx`、`registrations.tsx`、`audit-log.tsx`）。期中後完成的其他功能放在既有路由內，以對話框、面板或區塊實作，例如通知鈴鐺的 Popover、對戰樹的隊伍搜尋（Story 4.7）、場次頁的結算截圖區塊（Story 5.7）、隊伍頁的退賽與隊員異動選單。
2. **程式結構**：`src/routes/` 放頁面，`src/features/<模組>/` 放元件與 hooks；`features/` 下的 identity、tournaments、registration、competition、disputes、notifications 六個資料夾與後端模組一一對應。
3. **資料存取**：只透過 `@hey-api/openapi-ts` 依 OpenAPI 文件產生的 client 呼叫後端，後端介面變更時重新產生即可發現不相容之處。
4. **即時更新**：以 TanStack Query 輪詢，只有前述四種輪詢頻率，各頁不另訂頻率。
5. **響應式設計**：以 Tailwind CSS 與 shadcn/ui 建構，所有頁面在 375 px 寬的手機上可操作；對戰樹在手機上可左右捲動。

# 伍、部署與技術選型

## 一、部署與環境

1. 唯一的執行環境是本機 docker compose，一個指令就能啟動 db、backend、worker、frontend、mailpit 五個服務，並自動載入示範資料：2 款遊戲、學校清單、一場 32 隊已抽籤的校園賽，以及一場名額 8、開放報名中的自訂模式賽事（Story 3.10，不預先建立隊伍，由評審從賽事報名連結自行建隊）。示範資料透過各模組的 Service 建立，確保設定快照與操作紀錄齊全，重複啟動也不會重複建立（AD-17）。
2. 設定一律從 `.env` 讀取，`.env.example` 放進版本控制；worker 的輪詢間隔 `WORKER_POLL_SECONDS` 預設 20 秒，只接受 15～30 秒。
3. 測試環境同樣使用 compose 中的 PostgreSQL 18，併發整合測試也在這個資料庫上執行。端對端測試以 compose 的 e2e 服務執行（`docker compose --profile e2e run --rm e2e`）。
4. 壓力測試（期中後補做）使用 `scripts/load/` 的腳本與 compose 覆寫檔 `compose.load.yml`，只在量測時疊加，不改變平常的部署設定；結果見《專案測試報告》肆。
5. 第一版不做雲端部署、HTTPS、正式寄信與錯誤監控。

## 二、技術選型

各項技術的官方文件列於參考文獻。

| 層 | 技術 | 版本 | 選用理由 |
| --- | --- | --- | --- |
| 前端 | React、TypeScript、Vite | 19.3.0、6.0.3、8.3.1 | 元件化開發、型別檢查、快速建置 |
| 前端路由與資料 | TanStack Router、TanStack Query | 1.170.39、5.104.0 | 檔案路由、內建輪詢與快取 |
| 前端樣式 | Tailwind CSS、shadcn/ui | 4.3.3、隨範本 | 快速建構響應式介面 |
| API client 產生 | @hey-api/openapi-ts | 0.97.3 | 依 OpenAPI 文件產生前端呼叫後端的程式 |
| 前端套件管理 | Bun | 1.4（docker image `oven/bun:1.4`） | 前端套件一律以 Bun 安裝，以 `bun.lock` 固定版本 |
| 後端 | Python、FastAPI | 3.14、0.141.1 | 自動產生 OpenAPI 文件、以型別驗證輸入 |
| ORM 與遷移 | SQLModel、Alembic | 0.0.47、1.20.0 | 資料表與 schema 共用定義、版本化遷移 |
| 資料庫 | PostgreSQL | 18 | 支援列鎖、trigger、JSONB |
| 測試 | pytest、Playwright | 9.1.1、1.63.0 | 單元與整合測試、端對端測試 |
| 壓力測試 | Locust | 2.43.3 | 以 Python 描述使用者行為並逐階加壓；以 `uv run --with locust==2.43.3` 執行，不加進專案依賴 |
| 起始範本 | fastapi/full-stack-fastapi-template | 2026-10 | 官方維護，內建登入、測試與 docker 設定 |

表中的版本取自 2026-12-11 的版本鎖定檔（後端 `uv.lock`、前端 `bun.lock`）與 Dockerfile；Python 版本由 `.python-version` 與 `backend/pyproject.toml`（`>=3.14,<4.0`）固定，PostgreSQL 為 compose 的 `postgres:18` image；「隨範本」表示沿用起始範本的設定。鎖定檔與程式一起放進版本控制，所有組員與 docker image 安裝的版本完全相同。升級套件時更新鎖定檔並重新跑完測試。

# 陸、軟體設計架構與設計理由

本系統採用「模組化單體」加上「模組內三層」的架構。選擇這個架構的理由，以及我們放棄的替代方案如下：

| 設計決策 | 理由 | 放棄的替代方案 |
| --- | --- | --- |
| 模組化單體，而非微服務 | 一個學期、小型團隊、單機部署，微服務的部署與跨服務交易成本遠大於好處；模組邊界（AD-1～3）仍保留日後拆分的可能 | 微服務 |
| 模組內三層 | 每一層只有一種職責，業務規則集中在 Service，可以獨立做單元測試；Repository 隔離資料存取，便於整合測試 | 在 Router 中直接寫業務邏輯 |
| 資料庫列鎖控制併發 | 名額與比分的正確性是本系統最重要的需求；列鎖讓判斷與寫入在同一個鎖內完成，邏輯簡單且可用真資料庫驗證（參考文獻 4） | 樂觀鎖重試、應用層佇列 |
| worker 輪詢資料庫處理期限 | 期限存在資料表中，重啟不遺失；處理前重新檢查狀態，重複執行也安全 | 在 API 程序內放排程器 |
| 交易式 outbox 處理通知 | 保證「資料改了通知就一定會發、而且只發一次」，Email 失敗不影響主流程（參考文獻 5） | Service 直接寄信 |
| 前端輪詢，不做 WebSocket | 觀賽只需 10 秒內更新，輪詢已足夠，實作與測試都較單純 | WebSocket、Server-Sent Events |

分層與模組化能有效降低模組之間的耦合：修改某個功能（例如名額規則）只會影響該模組，不會意外影響對戰表或申訴。業務邏輯與資料存取的明確分離，也讓單元測試與整合測試可以分別驗證各層的行為，提升開發效率與系統品質。

**期中後的壓力測試對架構的驗證**（數字見《專案測試報告》肆）：

1. **列鎖的正確性與負載無關**：200 支隊伍同時搶 32 個名額、32 位隊長同時報到，即使伺服器過載回 500，事後核對資料庫都沒有超收、沒有重複報到。這印證「先鎖賽事或場次列、鎖內判斷」的設計：正確性來自資料庫的鎖與唯一鍵，不依賴機器快慢。
2. **瓶頸不在模組邊界或鎖**：同時請求過多時，碰資料庫的 API 會排隊 30 秒後回 500，停止負載約 9 分鐘才恢復；以 `py-spy` 與對照實驗判斷，原因是 FastAPI 同步端點的執行緒池（40 條）被「等待資料庫連線」的請求占滿，持有連線的請求無法收尾歸還連線，而不是資料庫鎖或 CPU。其餘兩個瓶頸是公開對戰表與登入的密碼雜湊（argon2）都是 CPU 密集。
3. **修正只動 `core/db.py`，不改架構**：第 2 點的卡死已於 2026-12-15 修正（PR #150）。取得 session 之前先在事件迴圈上排隊拿「資料庫名額」，名額數等於連線池大小，等待的請求不占執行緒；排隊超過 30 秒回 503。重測時 200 隊同時報名全部處理完成、沒有 500（《專案測試報告》肆、五）。公開對戰表與登入雜湊的 CPU 成本記入 deferred-work，評估方向（公開對戰表減少查詢與序列化成本、以 ETag／304 做條件式回應）同樣在 Router 層處理，不需要改變模組化單體、列鎖與 worker 輪詢的設計。

# 附錄：設計決策（AD）一覽

下表列出本文件與《物件設計文件》引用的 21 條設計決策。每條決策都是開發時必須遵守的約束，用來避免各組員各自實作時做出不一致的選擇。

| 編號 | 決策 | 規則摘要 | 說明位置 |
| --- | --- | --- | --- |
| AD-1 | 模組清單與資料擁有權 | 每個實體只屬於一個模組，只有該模組的 Repository 能讀寫它；新增實體須歸入既有模組，新增模組須先修改設計 | 貳、三 |
| AD-2 | 跨模組只經 Service 公開介面 | 需要別的模組的資料或動作時，只呼叫該模組 Service 的公開函式，回傳 Pydantic schema 而非 ORM 物件；可以 import 別模組 `models.py` 裡的列舉、schema 與事件型別，不能 import 資料表類別；資料表可以有跨模組外鍵，但查詢只能由擁有模組發出 | 貳、二（二）、參、六 |
| AD-3 | 依賴方向與事件溝通 | 呼叫方向固定為 disputes → competition → registration → tournaments → identity，前面的模組可以呼叫後面任一模組，反方向禁止；通知只能發事件，沒有模組可以呼叫 notifications，notifications 處理事件時可查詢各模組；core 不 import 任何模組 | 貳、三 |
| AD-4 | 抽籤後的隊伍異動由 competition 主導 | 抽籤前退賽由 registration 處理；抽籤後的退賽與取消資格由 competition 先改對戰表，再呼叫 registration 取得候補並更新報名狀態 | 貳、三、參、七 |
| AD-5 | 一個使用案例一個交易 | 交易由 Router 或 worker 開啟並提交；Service 與 Repository 不 commit、不 rollback；操作紀錄與事件寫在同一個交易 | 參、六 |
| AD-6 | 鎖列並固定加鎖順序 | 會改變正取、候補或名單的操作先鎖賽事列；Match 的寫入先鎖場次列，鎖住後才檢查狀態；同時需要時先鎖賽事、再依 id 遞增鎖場次；會連鎖到下一場或賽事狀態的流程一開始就先鎖賽事列 | 參、一 |
| AD-7 | 定時規則由 worker 輪詢並冪等執行 | 到期時間存在資料表；worker 每 15～30 秒處理到期項目，處理前加鎖並重新檢查狀態；API 程序不放排程器；已取消或已結束賽事的場次工作一律略過；期末共 10 個工作（含報名截止自動抽籤、申訴逾期提醒） | 貳、二（五）、參、二 |
| AD-8 | 交易式 outbox | 事件與業務資料同交易寫入 OutboxEvent；以（事件 id、收件人）去重；Email 失敗只重試、不回滾；收件人由 notifications 依 FR-37 決定 | 參、三 |
| AD-9 | 操作紀錄同交易寫入、只增不改 | NFR-3 列出的每種變更都在同一交易寫入 AuditLog（含所屬賽事）；worker 的操作者記為 system；trigger 拒絕 UPDATE 與 DELETE | 參、五 |
| AD-10 | 權限分兩層、皆在伺服器端 | 帳號層級在 Router 以 Depends 檢查；資源層級在 Service 開頭呼叫 core.authz，authz 只接收已載入的實體或 schema，不查資料庫；例外是 tournaments 的 8 個主辦方端點（5 個唯讀、3 個寫入）在 Router 呼叫 `ensure_tournament_owner()` | 參、四 |
| AD-11 | 狀態只能經唯一的轉換函式修改 | 賽事、報名、場次各有一個轉換函式，依《軟體需求分析文件》的狀態圖檢查合法性；狀態以 StrEnum 定義，值為英文 | 參、五 |
| AD-12 | 快照 | 建立賽事時複製遊戲設定；送出報名時寫入學校、平均段位積分與送出時間，名額分配與候補排序只用快照 | 參、一 |
| AD-13 | 時間：UTC 儲存、可替換時鐘 | 資料庫以 timestamptz 存 UTC，API 回傳 ISO 8601，前端顯示台北時間；後端只經 core.clock.now() 取得時間 | 參、二、參、六 |
| AD-14 | 只用四種輪詢 | 對戰樹與場次頁每 5 秒、未讀數每 30 秒、倒數到期後每 5 秒（最多 2 分鐘）、我的下一場（S12）每 60 秒；後端不提供推播，各頁不另訂頻率 | 參、六、肆、三 |
| AD-15 | 截圖檔案儲存與存取 | 存 docker volume，資料庫只存鍵值；一律經 API 依權限下載；限 5 MB 以內的 JPG／PNG | 參、六、參、八 |
| AD-16 | 測試使用真 PostgreSQL | 整合與端對端測試都連線 PostgreSQL 18，不以 SQLite 或模擬層代替 | 參、六 |
| AD-17 | 執行環境只有本機 docker compose | 固定 db、backend、worker、frontend、mailpit 五個服務，一鍵啟動並載入示範資料；示範資料經 Service 建立 | 伍、一 |
| AD-18 | 遊戲差異只能來自設定 | 程式不依遊戲名稱或 id 分支；人數、BO、勝局門檻、段位換算與比分型態一律讀賽事上的快照 | 參、六 |
| AD-19 | 公開資料只經 Public schema | 不需登入的 API 只回傳 Public* schema，不含 Email、學校與段位截圖鍵值 | 參、四 |
| AD-20 | 名額規則只在 AllocationPolicy 分支 | 賽事模式開放報名後不可更改；同校檢查、正取判定、候補排序、遞補對象與每校上限都經 AllocationPolicy，其他程式不得依模式分支 | 參、一、參、七 |
| AD-21 | 一次性 token 由 identity 管理 | 驗證與重設密碼 token 只存雜湊、用一次即失效、重新產生時作廢舊的；寄信只經 outbox，只寄 Email 不建立站內通知 | 參、六 |

# 參考文獻

1. FastAPI 官方文件。https://fastapi.tiangolo.com/
2. FastAPI. *Full Stack FastAPI Template*. GitHub. https://github.com/fastapi/full-stack-fastapi-template
3. SQLModel 官方文件。https://sqlmodel.tiangolo.com/
4. PostgreSQL Global Development Group. *PostgreSQL 18 Documentation: Explicit Locking*. https://www.postgresql.org/docs/18/explicit-locking.html
5. Richardson, C. *Pattern: Transactional outbox*. microservices.io. https://microservices.io/patterns/data/transactional-outbox.html
6. TanStack Query 官方文件。https://tanstack.com/query/latest/docs/framework/react/overview
7. Docker Compose 官方文件。https://docs.docker.com/compose/
8. Playwright 官方文件。https://playwright.dev/
9. 本組（2026）。架構骨幹（ARCHITECTURE-SPINE.md）與 C／D 設計打底稿。專案資料夾 `_bmad-output/planning-artifacts/architecture/`。
