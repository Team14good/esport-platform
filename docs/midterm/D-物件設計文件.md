# 版本紀錄

| 版本 | 日期 | 修改內容 |
| --- | --- | --- |
| 1.0 | 2026-10-16 | 初版 |
| 1.1 | 2026-10-19 | 依審閱意見修訂：統一用語，新增「尚未開放」狀態與學校清單，補充輪空、棄權期限、名額同分與取消資格規則 |
| 1.2 | 2026-10-20 | 依一致性審查補充類別方法（退出與解散隊伍、改派裁判、重新比賽）與列舉英文值，並拆分過大的類別圖；新增版本紀錄與參考文獻 |
| 1.3 | 2026-10-23 | 配合截止補位改由所有候補依平均段位積分補位，AllocationPolicy 的 `fill_second_teams()` 改名為 `fill_from_waitlist()` |
| 1.4 | 2026-10-28 | 依 Epic 1 實作補上 Account.credentials_version、EmailDelivery.next_attempt_at、AuditLog.seq，以及 ApplicationStatus、DeliveryStatus 的英文值 |
| 1.5 | 2026-11-11 | 依期中實作（已完成的 35 個 Story）更新各模組類別圖、類別職責、模組協作與列舉；期中後才實作的類別與方法集中列於貳、九 |
| 1.6 | 2026-11-13 | 對照《軟體需求分析文件》1.8、1.9 版（issue #88）：申訴次數（同一隊對同一場只能有一筆未結案申訴）、送出報名的判定、取消資格頂替與輪空規則，均與本文件及程式一致，內容未修改 |
| 1.7 | 2026-11-15 | 依 PR #89 審查：貳、三 `bo_for_round()` 與 `create_tournament()` 的每輪間隔改為以賽事的 BO 數說明（主辦方建立時可修改，預設為遊戲的 BO） |
| 1.8 | 2026-11-18 | 報名模組類別圖的每個類別標出所在檔案 registration/models.py |
| 1.9 | 2026-11-18 | 軟體架構圖標出各層的程式位置；各模組類別圖的每個類別標出所在檔案；取消資格循序圖標出 API 路徑、Router 與函式 |
| 1.10 | 2026-11-19 | 取消資格循序圖註明 `disqualify()` 由 `service.py` 轉發至 `disqualification.py`（依 code review）；逐張對照後，`Registration.avg_rank_score` 與 `PriorityWindowSettlement.priority_school_ids` 的型別改為與程式一致 |
| 1.11 | 2026-11-19 | 依 PR #92 審查：佔位類別補上所在檔案；屬性型別後的「?」標示可為空的欄位（依程式的型別註記）；加鎖說明補上 `advance()` 鎖整個對戰表 |
| 1.12 | 2026-12-11 | 依期末實作同步（50 個 Story 全部完成）：原貳、九列出的 15 個 Story 併入各模組，刪除貳、九。新增實體 RoundSetting、DisbandedTeamMember、ResultScreenshot、AutoDrawSkip、Notification 與 Tournament、Registration 的新欄位；補上修改與取消賽事、分輪 BO、操作紀錄查詢、報名連結、撤回與退回報名、提高名額、隊員異動與解散、公開正取名單、自動抽籤、抽籤後退賽遞補、結算截圖、申訴逾期提醒與通知中心的公開函式；notifications 新增收件規則登錄（registry、rules）類別圖；貳、八補上新的跨模組呼叫與退賽遞補循序圖，worker 改為十個工作；列舉新增 AllocationMode、SubmitAllocation 與 AllocationPhase 的 custom；改寫原本「期中」「目前」的描述；依審查修正：`unassign_referee_if_member()` 補上 `retirement.py` 呼叫，CompetitionService 類別圖補上 `disqualify()`，退賽說明與循序圖補上 `MatchOpponentsDecided` |
| 1.13 | 2026-12-14 | 依期末全文件檢查對照程式修正：退賽與取消資格交給 retirement.py 的條件由「第一場待開打」改為「唯一未結束的場次待開打」（與 B 的 FR-17、C 參、七一致）；取消資格循序圖改為賽事已結束或已取消時只記錄屬實、不呼叫 `disqualify()`；跨模組呼叫表補上 tournaments、competition、notifications 對 identity 的呼叫與 competition 對 registration 的查詢；RegistrationPort 類別圖補上兩個查詢函式；AuditLog 的 `seq` 拿掉「?」並修正圖例說明 |

# 壹、系統簡介

## 一、系統簡介與特色

本系統是校際與社群電競盃賽的一站式管理平台，整合主辦方申請、遊戲設定、賽事建立、組隊報名、三階段名額分配、抽籤與單淘汰對戰表、報到與逐局比分、申訴與檢舉、觀賽與通知等功能。系統以模組化架構設計，透過資料庫列鎖、單一狀態轉換函式與交易式 outbox 等機制，避免名額超收、比分互相覆蓋與通知遺漏；所有影響結果的操作都留下不可修改的紀錄，讓主辦方在爭議發生時有據可查。

本文件說明後端各模組的類別設計、類別職責與模組之間的協作方式。類別圖中只列出決定職責的主要欄位與方法，完整的資料欄位與唯一鍵請見《軟體需求分析文件》的資料表說明；文中的設計決策編號（AD-1～AD-21）的規則摘要見《軟體設計文件》附錄。本文件的類別圖已依 2026-12-11 的程式碼更新（50 個 Story 全部完成），只畫實際存在的類別與公開函式。

## 二、軟體架構圖

```mermaid
flowchart TB
  fe["前端客戶端層<br/>frontend/src・React 單頁應用<br/>自動產生的 API client（src/client）"]
  gw["API 與權限邊界<br/>backend/app/main.py・/api/v1<br/>identity/deps.py 帳號層級權限"]
  subgraph app["後端應用層（backend/app/modules/）"]
    direction LR
    id["identity/<br/>帳號與身分"] ~~~ tn["tournaments/<br/>賽事與遊戲設定"] ~~~ rg["registration/<br/>隊伍與報名"]
    cp["competition/<br/>抽籤、對戰表與場次"] ~~~ dp["disputes/<br/>申訴與檢舉"] ~~~ nt["notifications/<br/>通知"]
  end
  wk["背景工作程序 worker<br/>backend/app/worker/jobs.py<br/>定時規則・outbox 事件"]
  core["Core 共用核心<br/>backend/app/core/<br/>audit・events・authz・clock・storage・errors"]
  db[("資料儲存層<br/>PostgreSQL 18<br/>alembic 遷移・uploads volume")]
  fe --> gw --> app
  wk --> app
  app --> core
  app --> db
  core --> db
```

### （一）前端客戶端層

前端以 React 單頁應用呈現，可在手機與電腦上使用。前端只負責介面呈現與操作互動，不包含任何業務規則；所有資料存取都透過依 OpenAPI 文件自動產生的 API client，需要即時更新的畫面以固定頻率輪詢。

### （二）API 與權限邊界

所有請求都經由 `/api/v1` 進入後端。Router 在這一層驗證登入身分，並檢查帳號層級的權限（已登入、Email 已驗證、平台管理員、主辦方）；不需登入的公開 API 只回傳 `Public*` schema，避免個資外洩。

### （三）後端應用層

後端採模組化單體，依功能切成 6 個業務模組。每個模組內部分成三層：

1. **Router 層**：API 路由、輸入驗證、帳號層級權限，並開啟與提交交易。
2. **Service 層**：業務規則、資源層級權限、狀態轉換、寫入操作紀錄與發出事件；跨模組時只呼叫其他模組 Service 的公開函式。
3. **Repository 層**：本模組資料表的查詢、寫入與加鎖，提供 Service 一致的資料存取介面。

### （四）背景工作與通知

worker 是後端程式碼的另一個進入點，定期處理到期工作（報名開始、優先期結束、報名截止、自動抽籤、賽事開始、判棄權、申訴期滿、申訴逾期提醒），並讀取 outbox 事件交給通知模組建立站內通知與 Email，使通知寄送不會阻塞使用者的操作。

### （五）資料儲存層

PostgreSQL 是唯一的資料來源，以列鎖保證併發一致、以 trigger 保護操作紀錄；上傳的檔案（段位截圖、申訴與檢舉附件、結算截圖）存在 docker volume，資料庫只存檔案鍵值。

# 貳、物件設計

各模組的類別依角色分為四類：**實體**（對應資料表的 SQLModel 類別）、**控制**（Router）、**服務**（Service，承載業務規則）、**資料存取**（Repository）。另有少數**規則**模組，是不碰資料庫的純函式，方便單元測試；共用核心還有一個**例外**類別 BusinessError，用來表示業務錯誤；通知模組另有收件規則使用的**資料傳輸物件** NotificationDraft 與例外 RecipientsNotFound。Router 與 Repository 的結構在各模組都相同，因此只在帳號與身分模組呈現，其他模組的類別圖中省略。類別較多的模組分成多張圖：identity、tournaments、registration 的第一張是實體與其關聯，第二張是服務與規則；competition 的第一張是實體，第二張是服務與申訴、取消資格、退賽遞補、結算截圖，第三張是判棄權工作、對 registration 的轉接與規則；notifications 的第一張是實體與寄信，第二張是收件規則的登錄；共用核心的第一張是兩張資料表與寫入它們的服務，第二張是其餘彼此沒有關聯的共用工具。

程式中的 Service、Repository 與規則都是 Python 模組裡的函式，不是 class。類別圖以一個「類別」代表一個模組檔（例如 `CompetitionService` 代表 `competition/service.py`），並省略每個函式都有的第一個參數 `session`；也省略上傳檔案的 `content_type`、`file_name` 與 `for_update` 等附帶參數；屬性型別後的「?」表示欄位可為空（NULL）；參數過多的規則函式以 `...` 表示；對照方式見各節的職責表。

## 一、共用核心 core

共用核心提供各模組共用、與業務無關的基礎功能，不得 import 任何業務模組。它擁有操作紀錄（AuditLog）與事件（OutboxEvent）兩張資料表。

```mermaid
classDiagram
  direction LR
  class AuditLog {
    <<core/audit.py>>
    +UUID id
    +int seq
    +UUID? actor_id
    +UUID? tournament_id
    +str action
    +str entity_type
    +UUID entity_id
    +json? before
    +json? after
    +datetime at
  }
  class OutboxEvent {
    <<core/events.py>>
    +UUID id
    +str type
    +json payload
    +datetime created_at
    +datetime? processed_at
  }
  class Audit {
    <<core/audit.py>>
    +record(actor_id, tournament_id, action, entity_type, entity_id, before, after)
    +list_for_tournament(tournament_id) list
  }
  class Events {
    <<core/events.py>>
    +publish(event) OutboxEvent
    +get(event_id) OutboxEvent
    +next_unprocessed() OutboxEvent
    +next_unprocessed_matching(types) OutboxEvent
    +mark_processed(event)
    +drop_payload_keys(event, keys)
  }
  Audit ..> AuditLog : 寫入
  Events ..> OutboxEvent : 寫入
```

```mermaid
classDiagram
  direction LR
  class Clock {
    <<core/clock.py>>
    +now() datetime
    +freeze(at)
    +advance(delta)
    +reset()
  }
  class Authz {
    <<core/authz.py>>
    +ensure_tournament_owner(tournament, account_id)
    +ensure_captain(team, account_id, message)
    +is_tournament_referee(referee_tournament_ids, tournament_id) bool
    +ensure_tournament_referee(referee_tournament_ids, tournament_id)
  }
  class Storage {
    <<core/storage.py>>
    +save_image(stream, content_type) str
    +open_file(key) stream
    +delete_file(key)
  }
  class BusinessError {
    <<core/errors.py>>
    +str code
    +str message
  }
```

| 類別 | 類型 | 職責 |
| --- | --- | --- |
| AuditLog | 實體 | 一筆操作紀錄：操作者、所屬賽事、動作、對象與變更前後內容；只能新增 |
| OutboxEvent | 實體 | 一則待處理的事件，與業務資料同一交易寫入 |
| Audit | 服務 | `core/audit.py`：`record()` 讓各 Service 在同一交易中寫入操作紀錄；`list_for_tournament()` 依賽事查詢紀錄 |
| Events | 服務 | `core/events.py`：`publish()` 把事件寫入 outbox；`next_unprocessed()`、`mark_processed()` 供 worker 依序處理，`next_unprocessed_matching()` 讓 worker 先取指定類型的事件；`drop_payload_keys()` 在信件寄出後移除 payload 中的 token 明文 |
| Clock | 服務 | `core/clock.py`：取得目前時間的唯一入口；測試時以 `freeze()`、`advance()`、`reset()` 控制時間 |
| Authz | 服務 | `core/authz.py`：資源層級權限的共用檢查；只接收呼叫端已載入的實體或跨模組取得的 schema（以 Protocol 描述需要的欄位），自己不查資料庫 |
| Storage | 服務 | `core/storage.py`：上傳檔案（段位截圖、申訴與檢舉附件、結算截圖）的儲存、讀取與刪除，驗證格式與大小 |
| BusinessError | 例外 | 業務錯誤，帶英文代碼與繁中訊息，由 Router 轉成 4xx 回應 |

**設計重點**

1. `record()` 的 `tournament_id` 由呼叫端傳入：賽事內的操作帶該賽事的 id，帳號類的操作（註冊、主辦方申請等）傳空值，worker 自動執行時 `actor_id` 為空。主辦方查閱操作紀錄（S34）只經 `list_for_tournament()` 讀取，由 tournaments 的 `list_audit_log()` 反轉為由新到舊後分頁（AD-1、AD-9）。
2. Authz 的函式都只比對傳入物件的欄位。`ensure_tournament_owner()` 比對主辦方 id，`ensure_captain()` 比對隊員角色。場次的裁判身分不經 Authz：場次直接存裁判的帳號 id，competition 的 Service 比對 `match.referee_account_id` 與登入帳號；場次沒有指派裁判時，由該賽事主辦方代登（AD-10）。
3. worker 分派事件時先以 `next_unprocessed_matching()` 取驗證信與重設密碼信的事件，再取其他事件；某則一般事件持續分派失敗時，註冊與重設密碼的信仍能寄出。

## 二、帳號與身分模組 identity

**職責**：註冊、登入、Email 驗證與重寄驗證信、忘記與重設密碼、主辦方申請與審核、學校清單，並提供帳號查詢給其他模組。

```mermaid
classDiagram
  class Account {
    <<identity/models.py>>
    +UUID id
    +str email
    +str hashed_password
    +bool email_verified
    +str display_name
    +UUID? school_id
    +bool is_platform_admin
    +bool is_organizer
    +int credentials_version
  }
  class School {
    <<identity/models.py>>
    +UUID id
    +str name
  }
  class AccountToken {
    <<identity/models.py>>
    +UUID id
    +UUID account_id
    +TokenPurpose purpose
    +str token_hash
    +datetime expires_at
    +datetime? used_at
  }
  class OrganizerApplication {
    <<identity/models.py>>
    +UUID id
    +UUID account_id
    +str club_name
    +UUID school_id
    +ApplicationStatus status
    +str? reject_reason
  }
  School "1" --> "*" Account
  School "1" --> "*" OrganizerApplication
  Account "1" --> "*" OrganizerApplication
  AccountToken "*" <-- "1" Account
```

```mermaid
classDiagram
  class IdentityRouter {
    <<identity/router.py>>
    +register()
    +login()
    +verify_email()
    +reset_password()
    +read_current_account()
    +submit_organizer_application()
    +approve_organizer_application()
    +list_schools()
  }
  class IdentityService {
    <<identity/service.py>>
    +register(email, password, display_name, school_id, redirect)
    +verify_email(token)
    +resend_verification(email, redirect)
    +request_password_reset(email)
    +check_reset_token(token)
    +reset_password(token, new_password)
    +authenticate(email, password) AccessToken
    +get_current_account(token) AccountRead
    +update_profile(account_id, changes) AccountRead
    +list_identities(account) list
    +register_referee_lookup(lookup)
    +submit_organizer_application(account_id, club_name, school_id)
    +get_my_organizer_application(account_id)
    +list_organizer_applications(status, page)
    +approve_organizer_application(admin_id, application_id)
    +reject_organizer_application(admin_id, application_id, reason)
    +list_schools() list
    +create_school(actor_id, name)
    +rename_school(actor_id, school_id, name)
    +get_account_contact(account_id) AccountContact
    +get_account_school_ids(account_ids) dict
    +get_display_names(account_ids) dict
    +list_platform_admin_ids() list
    +get_organizer_applicant_id(application_id) UUID
  }
  class IdentityRepository {
    <<identity/repository.py>>
    +get_account_by_email(email)
    +get_pending_application(account_id)
    +add_account(account)
    +add_token(token)
  }
  IdentityRouter --> IdentityService
  IdentityService --> IdentityRepository
```

| 類別 | 類型 | 職責 |
| --- | --- | --- |
| Account | 實體 | 帳號資料；平台管理員與主辦方是帳號上的旗標 |
| School | 實體 | 學校清單中的一間學校；同校檢查一律比對 `school_id` |
| AccountToken | 實體 | Email 驗證與重設密碼的一次性 token，只存雜湊 |
| OrganizerApplication | 實體 | 主辦方申請與審核結果 |
| IdentityRouter | 控制 | 帳號相關的 API 端點，檢查帳號層級權限（圖中只列代表性的端點，完整清單見《軟體設計文件》肆、二） |
| IdentityService | 服務 | `identity/service.py`：註冊、驗證、登入、重設密碼、身分清單、申請審核與學校清單的業務規則；`get_account_contact()` 等函式回傳 schema 或基本型別給其他模組 |
| IdentityRepository | 資料存取 | `identity/repository.py`：帳號、學校、token 與申請的查詢與儲存（圖中只列代表性的函式） |

**設計重點**

1. 驗證 token 24 小時、重設 token 1 小時到期，用一次即寫入 `used_at`；產生新 token 時，同帳號同用途的舊 token 全部作廢（AD-21）。
2. 寄信一律經 outbox 事件。驗證信與重設密碼信（`VerificationEmailRequested`、`PasswordResetRequested`）只寄 Email、不建立站內通知；主辦方申請的送出、核准與退回（`OrganizerApplicationSubmitted`、`OrganizerApplicationApproved`、`OrganizerApplicationRejected`）依通知模組的收件規則同時建立站內通知與 Email。
3. `request_password_reset()` 對未註冊的 Email 不產生事件，但回應與已註冊時完全相同，避免洩漏 Email 是否存在。
4. `get_account_contact()`、`get_account_school_ids()`、`get_display_names()` 回傳 schema 或基本型別而非 ORM 物件，其他模組無法透過它們修改帳號資料（AD-2）。`list_platform_admin_ids()` 與 `get_organizer_applicant_id()` 供 notifications 的收件規則找出主辦方申請通知的收件人（平台管理員、申請人）。
5. 學校清單以教育部大專校院名錄為初始資料；帳號的學校為選填、主辦方申請的學校必填，兩者都只能選清單內的學校；校園賽送出報名時，每位隊員都必須已設定學校。School 放在 identity，是因為 identity 位於依賴鏈的最底層，其他模組都可以向它查詢。
6. identity 位於呼叫方向的最底層，不能呼叫 tournaments，但身分切換器要知道帳號有沒有裁判身分。因此 identity 開放 `register_referee_lookup()` 註冊點，由 `api/main.py` 啟動時把 tournaments 的 `has_referee_role()` 註冊進去，呼叫方向不變。
7. 登入 token 帶 `credentials_version`，重設密碼時版本加 1，其他裝置的 token 即失效。

## 三、賽事與遊戲設定模組 tournaments

**職責**：遊戲清單與段位對照（平台管理員維護）、建立與修改賽事（含設定快照與分輪 BO）、提高名額、取消賽事、賽事狀態轉換、自訂賽事的報名連結、裁判邀請與裁判身分，以及主辦方查閱操作紀錄。

```mermaid
classDiagram
  direction LR
  class GameTitle {
    <<tournaments/models.py>>
    +UUID id
    +str name
    +int starters
    +int substitutes
    +int default_bo
    +int game_minutes
    +ScoreType score_type
  }
  class RankTier {
    <<tournaments/models.py>>
    +UUID game_id
    +str name
    +int score
  }
  class Tournament {
    <<tournaments/models.py>>
    +UUID id
    +UUID organizer_id
    +UUID game_id
    +str name
    +TournamentStatus status
    +TournamentMode mode
    +int capacity
    +datetime registration_start
    +datetime priority_end
    +datetime registration_end
    +datetime start_at
    +int round_interval_minutes
    +int forfeit_minutes
    +int appeal_minutes
    +str? livestream_url
    +json game_snapshot
    +str? invite_token
  }
  class RoundSetting {
    <<tournaments/models.py>>
    +UUID tournament_id
    +int rounds_from_final
    +int bo
  }
  class RefereeInvitation {
    <<tournaments/models.py>>
    +UUID id
    +UUID tournament_id
    +str token
    +UUID created_by
    +datetime created_at
    +datetime expires_at
  }
  class TournamentReferee {
    <<tournaments/models.py>>
    +UUID tournament_id
    +UUID account_id
    +UUID invitation_id
    +datetime accepted_at
  }
  GameTitle "1" --> "*" RankTier
  Tournament "1" --> "*" RoundSetting
  Tournament "1" --> "*" RefereeInvitation
  Tournament "1" --> "*" TournamentReferee
  RefereeInvitation "1" --> "*" TournamentReferee
```

```mermaid
classDiagram
  class Tournament {
    <<tournaments/models.py>>
  }
  class GameTitle {
    <<tournaments/models.py>>
  }
  class TournamentService {
    <<tournaments/service.py>>
    +list_games() list
    +get_game(game_id) GameRead
    +create_game(actor_id, data)
    +update_game(actor_id, game_id, data)
    +create_tournament(organizer_id, data)
    +update_tournament(tournament_id, actor_id, data)
    +raise_tournament_capacity(tournament_id, capacity, actor_id)
    +cancel_tournament(tournament_id, actor_id)
    +get_tournament(tournament_id) TournamentRead
    +lock_tournament(tournament_id) TournamentRead
    +list_public_tournaments() list
    +get_public_tournament(tournament_id)
    +list_organizer_tournaments(organizer_id) list
    +transition_tournament(tournament_id, to, actor_id)
    +ensure_accepting_registrations(tournament)
    +ensure_accepting_scores(tournament)
    +bo_for_round(tournament_id, round_no, rounds, is_third_place) int
    +total_rounds(capacity) int
    +rounds_from_final(round_no, rounds, is_third_place) int
    +resolve_round_bo(round_bo, default_bo, round_no, rounds, is_third_place) int
    +min_round_interval(forfeit_minutes, bo, game_minutes, appeal_minutes) int
    +open_due_registration() bool
    +find_due_registration_end_id() UUID
    +list_closed_tournament_ids() list
    +get_registration_link(tournament_id)
    +reset_invite_link(tournament_id, actor_id)
    +invite_token_matches(tournament_id, token) bool
    +get_registration_link_status(tournament_id, invite)
    +list_audit_log(tournament_id, page) AuditLogPage
    +invite_referee(tournament_id, actor_id)
    +get_current_invitation(tournament_id)
    +preview_invitation(token)
    +accept_invitation(token, account_id)
    +is_referee(tournament_id, account_id) bool
    +has_referee_role(account_id) bool
    +list_referees(tournament_id) list
  }
  TournamentService --> Tournament
  TournamentService --> GameTitle
```

| 類別 | 類型 | 職責 |
| --- | --- | --- |
| GameTitle | 實體 | 遊戲與其預設值（人數、BO、每局預估時間、比分型態） |
| RankTier | 實體 | 遊戲的段位與段位積分對照 |
| Tournament | 實體 | 賽事設定、狀態、建立時複製的遊戲設定快照，以及自訂賽事的報名連結 token |
| RoundSetting | 實體 | 分輪 BO：以「距決賽的輪數」（決賽＝0、4 強＝1）記錄該輪的 BO，主鍵為（賽事, 距決賽輪數） |
| RefereeInvitation | 實體 | 裁判邀請連結、建立者與到期時間 |
| TournamentReferee | 實體 | 帳號在某賽事中的裁判身分，主鍵為（賽事, 帳號），並記錄接受的邀請與時間 |
| TournamentService | 服務 | `tournaments/service.py`：遊戲維護、賽事建立與修改、分輪 BO、提高名額、取消、狀態轉換、加鎖、公開查詢、報名連結、操作紀錄查詢與裁判邀請 |

**設計重點**

1. 建立賽事時把遊戲的人數、BO、每局預估時間、比分型態與段位對照複製到 `game_snapshot`，之後只讀這份副本；平台管理員修改遊戲預設值不影響已建立的賽事（AD-12）。
2. `bo_for_round()` 先以 `rounds_from_final()` 把實際對戰表的輪次換算成距決賽的輪數，再由純函式 `resolve_round_bo()` 查 RoundSetting；沒有設定的輪次用快照中的 BO（主辦方建立時可修改，預設為遊戲的 BO），季軍賽沿用 4 強的設定。BO 數只接受 1、3、5、7，分輪設定的輪次不能超過 `total_rounds()` 依名額算出的輪數。程式中沒有任何依遊戲名稱的分支（AD-18）。
3. `create_tournament()` 以 `min_round_interval()` 檢查每輪間隔不小於「棄權時限＋賽事的 BO 數 × 每局預估時間＋申訴期」；分輪 BO 較大的輪次由 competition 排程時順延。API 接收優先期長度 `priority_hours`，資料表存換算後的 `priority_end`。報名開始時間未到時，賽事建立為「尚未開放」，由 worker 呼叫 `open_due_registration()` 轉為開放報名；報名開始時間已過時直接為「開放報名」。
4. `update_tournament()` 先鎖賽事，依狀態限制可改的欄位（FR-9）：尚未開放時全部欄位都能改，換遊戲時重建快照；開放報名與報名截止只能延長報名截止與時限、改分輪 BO 與直播連結，報名截止的賽事把截止延到現在之後時轉回開放報名；賽程已公布與進行中只能改直播連結（409 `TOURNAMENT_SETTINGS_LOCKED`）；已結束與已取消不能修改（409 `TOURNAMENT_NOT_EDITABLE`）。操作紀錄只記變動的欄位。提高名額由 registration 的 `raise_capacity()` 鎖住賽事後呼叫 `raise_tournament_capacity()`，再在同一個鎖內讓候補遞補。
5. 建立賽事時可選校園賽（`campus`）或自訂（`custom`）；所有與模式有關的名額判斷交給 registration 模組的 `allocation.py`（AD-20）。自訂賽事建立時產生 `invite_token` 作為報名連結：`get_registration_link()` 給主辦方，`reset_invite_link()` 換新 token 使舊連結失效，`invite_token_matches()` 供 registration 建立隊伍時比對，`get_registration_link_status()` 供不需登入的頁面判斷連結是否有效。
6. `lock_tournament()` 是全系統鎖住賽事列的唯一入口，其他模組要加鎖時都呼叫它（AD-6）。
7. `cancel_tournament()` 鎖賽事後轉為「已取消」並發出 `TournamentCancelled`；已結束或已取消時回 409 `TOURNAMENT_NOT_CANCELLABLE`。場次不另外改狀態，worker 的工作一律略過已取消賽事；通知由 notifications 的收件規則寄給已送出報名的隊員。
8. `list_audit_log()` 只經 `core.audit.list_for_tournament()` 讀取（AD-9），由新到舊分頁回傳 `AuditLogPage`；主辦方身分由 Router 先檢查。`list_closed_tournament_ids()` 供 competition 的自動抽籤找出報名截止、開賽時間還沒到的賽事。
9. `invite_referee()` 產生 7 天後到期的邀請，並使同賽事尚未到期的舊邀請立即失效。`accept_invitation()` 拒絕該賽事的主辦方接受邀請；賽事已結束或已取消時，產生與接受邀請都被拒絕（`ensure_accepting_referees()`）。`is_referee()` 供 competition 指派裁判時確認身分。

## 四、隊伍與報名模組 registration

**職責**：建立隊伍與邀請隊員、隊員異動與解散隊伍、選手參賽資料、送出報名、校園賽的三階段名額分配與自訂賽事的先到先得、候補排序與遞補、撤回與退回報名、提高名額、公開正取名單、抽籤前的最後分配，以及抽籤後退賽與取消資格時的報名狀態更新與候補遞補。名額規則集中在純函式的 `allocation.py`（下稱 AllocationPolicy）。

```mermaid
classDiagram
  class Team {
    <<registration/models.py>>
    +UUID id
    +UUID tournament_id
    +str name
    +str invite_token
  }
  class TeamMember {
    <<registration/models.py>>
    +UUID team_id
    +UUID tournament_id
    +UUID account_id
    +MemberRole role
    +str? game_account_id
    +str? rank_tier
    +int? rank_score
    +str? rank_screenshot_key
    +str? rank_screenshot_name
  }
  class Registration {
    <<registration/models.py>>
    +UUID id
    +UUID team_id
    +UUID tournament_id
    +RegistrationStatus status
    +UUID? school_id
    +Decimal? avg_rank_score
    +datetime? submitted_at
    +datetime? backfilled_at
    +bool is_representative
    +str? reject_reason
    +datetime? rejected_at
  }
  class DisbandedTeamMember {
    <<registration/models.py>>
    +UUID team_id
    +UUID tournament_id
    +UUID account_id
    +MemberRole role
    +datetime joined_at
  }
  class PriorityWindowSettlement {
    <<registration/models.py>>
    +UUID tournament_id
    +datetime settled_at
    +list[UUID] priority_school_ids
  }
  TeamMember "*" <-- "1" Team
  DisbandedTeamMember "*" <-- "1" Team : 解散後
  Team "1" --> "1" Registration
  Registration "*" <-- "0..1" PriorityWindowSettlement : 同賽事
```

```mermaid
classDiagram
  class RegistrationService {
    <<registration/service.py>>
    +create_team(tournament_id, account_id, name, invite_token)
    +preview_invite(token)
    +join_team(token, account_id)
    +get_team_detail(team_id, account_id)
    +list_my_teams(account_id) list
    +update_player_profile(team_id, account_id, game_account_id, rank_tier, screenshot)
    +remove_member(team_id, account_id, target_id)
    +transfer_captain(team_id, account_id, target_id)
    +leave_team(team_id, account_id)
    +disband_team(team_id, account_id)
    +list_disbanded_member_ids(team_id) list
    +submit_registration(team_id, account_id)
    +withdraw_registration(team_id, account_id)
    +settle_priority_window(tournament_id) bool
    +allocate_due_priority_window() bool
    +close_registration(tournament_id) bool
    +close_due_registration() bool
    +raise_capacity(tournament_id, capacity, actor_id)
    +list_organizer_registrations(tournament_id, actor_id, status, page)
    +open_rank_screenshot(tournament_id, registration_id, account_id, actor_id)
    +reject_registration(tournament_id, registration_id, actor_id, reason)
    +list_public_accepted_teams(tournament_id) PublicAcceptedTeams
    +finalize_for_draw(tournament_id, actor_id)
    +list_accepted_teams(tournament_id) list
    +mark_drawn(tournament_id, team_ids, actor_id)
    +mark_status(registration, to, actor_id)
    +disqualify_registration(team_id, actor_id)
    +retire_registration(team_id, actor_id)
    +has_backfill_candidate(tournament_id, leaving_team_id) bool
    +backfill_drawn_from_waitlist(tournament_id) UUID
    +get_team(team_id) TeamRead
    +get_registration(team_id) RegistrationRead
    +find_team_of_account(tournament_id, account_id)
    +list_teams_by_status(tournament_id, statuses) list
    +get_team_names(team_ids) dict
    +is_member(team_id, account_id) bool
    +is_captain(team_id, account_id) bool
  }
  class AllocationPolicy {
    <<registration/allocation.py>>
    +checks_school(mode) bool
    +requires_tournament_invite(mode) bool
    +needs_settlement(mode) bool
    +backfills_on_disqualify(mode) bool
    +submit_allocation(mode, after_priority_window) SubmitAllocation
    +current_phase(mode, before_deadline) AllocationPhase
    +allocate_priority_window(candidates, capacity)
    +decide_first_come(...)
    +decide_custom(candidate, candidates, capacity)
    +waitlist_order(...)
    +fill_from_waitlist(candidates, remaining)
    +backfill_vacancies(...)
    +representative_backfill(candidates, departed_schools, capacity)
    +sort_key(candidate)
  }
  class PlayerProfile {
    <<registration/player_profile.py>>
    +rank_score_for(rank_tiers, rank_tier) int
    +validate_game_account_id(value) str
    +average_rank_score(scores) float
    +submit_blockers(starters, members, check_school) list
  }
  RegistrationService --> AllocationPolicy
  RegistrationService --> PlayerProfile
```

| 類別 | 類型 | 職責 |
| --- | --- | --- |
| Team | 實體 | 隊伍，只屬於一個賽事，帶有隊伍邀請 token |
| TeamMember | 實體 | 隊員與其角色（隊長或選手）、遊戲 ID、段位與段位截圖；帶所屬賽事以建立（tournament_id, account_id）唯一鍵 |
| Registration | 實體 | 報名狀態與分配結果；建立隊伍時即產生（組隊中），送出時寫入學校、平均段位積分與送出時間快照；另記遞補時間、是否為優先期代表隊與退回原因 |
| DisbandedTeamMember | 實體 | 隊伍解散當下的原隊員（帳號、角色、加入時間），解散時一次寫入，供原隊員查看唯讀的隊伍頁 |
| PriorityWindowSettlement | 實體 | 優先期結算紀錄：每場賽事一筆，存優先期有報名的學校，確保結算只做一次 |
| RegistrationService | 服務 | `registration/service.py`：組隊、隊員異動與解散、填寫參賽資料、送出、撤回與退回、提高名額、名額分配與遞補、抽籤前的最後分配與抽籤後的遞補，並提供隊伍與報名查詢給其他模組 |
| AllocationPolicy | 規則 | `registration/allocation.py`：依賽事模式判定代表隊、正取或候補、截止補位、遞補與候補順位；不碰資料庫的純函式 |
| PlayerProfile | 規則 | `registration/player_profile.py`：段位換算、遊戲 ID 驗證、平均段位積分與送出條件檢查；純函式 |

**設計重點**

1. 隊長身分只看 `TeamMember.role`，每隊恰好一位隊長；`core.authz.ensure_captain()` 依此判斷；其他模組以 `get_team()` 取得的 `TeamRead` 或 `is_captain()` 判斷。
2. 會改變名額或名單的操作——`create_team()`、`join_team()`、`update_player_profile()`、`submit_registration()`、`withdraw_registration()`、`reject_registration()`、隊員異動與解散——都先鎖住賽事列，鎖住之後才檢查隊長身分、人數上限與名單狀態，避免檢查後被其他操作改變（AD-6）。TeamMember 的（tournament_id, account_id）唯一鍵是最後一道防線，即使程式漏鎖，同一帳號也無法加入同賽事的兩支隊伍。報名截止時間由 registration 自己比對，同時套用到送出、建隊、加入與修改參賽資料。
3. `create_team()` 與 `join_team()` 先向 tournaments 取得賽事 schema，拒絕該賽事的主辦方建立或加入隊伍。
4. 名額分配與候補排序只使用 Registration 上的三個快照欄位，所有人用同一份資料判斷（AD-12）。平均段位積分計入名單上所有成員（含替補），同分時依送出時間、再依報名 id 排序。送出前畫面上的平均值只算已填段位的成員並註明人數；送出時要求全員填完，凍結的值包含所有成員。
5. AllocationPolicy 集中所有名額規則，其他程式不得自行依模式分支（AD-20）：service 以 `checks_school()`、`requires_tournament_invite()`、`needs_settlement()`、`backfills_on_disqualify()`、`submit_allocation()`、`current_phase()` 詢問模式差異。自訂賽事不檢查學校、建立隊伍時要帶有效的賽事報名連結、沒有優先期，送出時由 `decide_custom()` 依名額先到先得，候補依送出時間排序且沒有每校上限。由於它是純函式，《軟體需求分析文件》附錄中每一條名額規則的可測結果（例如「名額 32、40 間學校報名」）都能直接寫成單元測試。
6. worker 呼叫 `allocate_due_priority_window()` 與 `close_due_registration()`，內部分別執行 `settle_priority_window()` 與 `close_registration()`，重複呼叫不會重複分配。沒有任何已送出報名的賽事不寫結算紀錄，判定時以空集合計算，結果相同。
7. `submit_registration()` 在優先期內轉為「已送出・待分配」，優先期結束後依 `decide_first_come()` 當下判定正取或候補。有空出的名額時，同一個鎖內先讓有順位的候補遞補（`backfill_vacancies()`），再判定新送出的報名。
8. `finalize_for_draw()` 供抽籤呼叫：立即完成尚未執行的優先期結算、補做先搶期與截止補位，操作紀錄的操作者記主辦方。competition 經 `registration_port.py` 呼叫這些函式，要改報名狀態時也一律走 `mark_status()` 或 `disqualify_registration()`（AD-2）。
9. `get_team()` 回傳 `TeamRead`（隊名、隊員帳號與角色），`get_registration()` 回傳 `RegistrationRead`（報名狀態與快照）。其他模組用它們取得隊長身分與報名狀態，不直接讀 registration 的資料表（AD-2、AD-10）。
10. 名額釋出時的遞補都在同一個賽事鎖與交易內完成，操作者記系統：`withdraw_registration()`（隊長在抽籤前撤回）、`reject_registration()`（主辦方退回，寫入原因與時間並發出 `RegistrationRejected`）與 `raise_capacity()`（主辦方提高名額）釋出名額後，依當下階段由候補遞補並寫入 `backfilled_at`。校園賽的先搶期內，優先期代表隊（`is_representative`）退出的學校先由 `representative_backfill()` 讓同校候補遞補，剩下的空位再交給 `backfill_vacancies()`。校園賽的取消資格不立即遞補，留給之後的分配；自訂賽事抽籤前取消正取隊伍時，由最早送出的候補立即遞補。
11. 隊員異動先鎖賽事再檢查身分與名單狀態：`remove_member()` 與 `transfer_captain()` 限隊長、`leave_team()` 限非隊長，分別發出 `TeamMemberRemoved`、`CaptainTransferred`。`disband_team()` 把報名轉為撤回，原隊員寫入 DisbandedTeamMember 後刪除所有 TeamMember 列，原隊員因此可以加入同賽事的其他隊伍；保留 Team 與 Registration，並發出 `TeamDisbanded`（收件人由 `list_disbanded_member_ids()` 取得）。被刪除的段位截圖在交易提交後由 Router 刪除。
12. 抽籤後由 competition 經 RegistrationPort 呼叫：`retire_registration()` 把報名由已參賽轉為退賽，`backfill_drawn_from_waitlist()` 讓候補第 1 位轉為已參賽並回傳隊伍 id（一對一換位、不看名額），`has_backfill_candidate()` 只讀預先判斷是否有候補。退賽隊要先離開，它的學校名額才會先釋出。
13. `list_public_accepted_teams()` 回傳公開的正取名單（只有隊名）：校園賽在優先期結束前不公布，回傳公布時間；自訂賽事一律直接公布。

## 五、抽籤、對戰表與場次模組 competition

**職責**：手動與自動抽籤、產生單淘汰對戰表（含輪空、季軍賽）、排定場次時間（含分輪 BO 的順延）、晉級推進（含輪空）、抽籤後退賽與候補遞補、取消資格頂替、指派裁判、報到、判棄權、逐局比分、送出系列結果、結算截圖、申訴期與自動確認、申訴後的更正與重新比賽，以及賽事開始時的狀態推進。對戰表、排程、晉級、比分、報到與棄權的規則都是純函式模組。對戰樹的隊伍搜尋與晉級路徑（Story 4.7）只在前端 `features/competition/bracket-search.ts` 處理 `get_public_bracket()` 回傳的資料，後端沒有對應的類別。

```mermaid
classDiagram
  direction LR
  class Bracket {
    <<competition/models.py>>
    +UUID id
    +UUID tournament_id
    +int size
    +int rounds
    +int team_count
    +datetime drawn_at
    +datetime? start_handled_at
  }
  class Match {
    <<competition/models.py>>
    +UUID id
    +UUID bracket_id
    +UUID tournament_id
    +int round_no
    +int slot_no
    +bool is_third_place
    +str code
    +UUID? team_a_id
    +UUID? team_b_id
    +bool bye_a
    +bool bye_b
    +UUID? referee_account_id
    +datetime scheduled_at
    +MatchStatus status
    +MatchOutcome? outcome
    +UUID? winner_id
    +int wins_a
    +int wins_b
    +UUID? submitted_by
    +datetime? submitted_at
    +datetime? confirmed_at
    +datetime? forfeit_deadline
    +datetime? appeal_deadline
    +UUID? next_match_id
    +UUID? loser_next_match_id
    +datetime updated_at
  }
  class MatchGame {
    <<competition/models.py>>
    +UUID match_id
    +int game_no
    +str winner_side
    +int? score_a
    +int? score_b
    +UUID recorded_by
    +datetime recorded_at
  }
  class CheckIn {
    <<competition/models.py>>
    +UUID match_id
    +UUID team_id
    +UUID account_id
    +datetime at
  }
  class ResultScreenshot {
    <<competition/models.py>>
    +UUID id
    +UUID match_id
    +UUID team_id
    +str file_key
    +UUID uploaded_by
    +datetime created_at
  }
  class AutoDrawSkip {
    <<competition/models.py>>
    +UUID id
    +UUID tournament_id
    +datetime registration_end
    +int accepted_teams
    +datetime skipped_at
  }
  Bracket "1" --> "*" Match
  Match "1" --> "*" MatchGame
  Match "1" --> "0..2" CheckIn
  Match "1" --> "0..1" ResultScreenshot
  Match --> Match : next_match
```

```mermaid
classDiagram
  direction LR
  class Match {
    <<competition/models.py>>
  }
  class CompetitionService {
    <<competition/service.py>>
    +draw(tournament_id, actor_id, rng)
    +auto_draw(tournament_id, rng)
    +auto_draw_due() bool
    +get_draw_status(tournament_id, actor_id)
    +get_public_bracket(tournament_id)
    +get_public_match(tournament_id, match_id)
    +get_podium(tournament_id)
    +lock_match(match_id)
    +transition_match(match, to)
    +start_forfeit_clock(match)
    +confirm_match(match, outcome, winner_id, actor_id)
    +confirm_walkover(match)
    +advance(match)
    +auto_confirm_expired() bool
    +start_due_tournament() bool
    +check_in(tournament_id, match_id, account_id)
    +record_game(tournament_id, match_id, account_id, game_no, data)
    +delete_game(tournament_id, match_id, account_id, game_no)
    +submit_result(tournament_id, match_id, account_id)
    +upload_result_screenshot(tournament_id, match_id, account_id, screenshot)
    +open_result_screenshot(tournament_id, match_id)
    +get_result_screenshot_state(tournament_id, match_id, account_id)
    +retire_team(team_id, account_id) RetireResult
    +get_retirement_status(team_id, account_id) RetirementStatus
    +disqualify(tournament_id, team_id, actor_id)
    +reschedule_match(tournament_id, match_id, actor_id, scheduled_at)
    +assign_referee(tournament_id, match_id, actor_id, referee_account_id)
    +unassign_referee(tournament_id, match_id, actor_id)
    +unassign_referee_if_member(match)
    +list_my_referee_matches(account_id)
    +list_my_next_matches(account_id)
    +list_managed_matches(tournament_id, actor_id)
    +get_replay_window(match_id)
  }
  class Appeals {
    <<competition/appeals.py>>
    +mark_appealed(match_id)
    +uphold_result(match_id, actor_id)
    +correct_result(match_id, games, actor_id)
    +replay_match(match_id, scheduled_at, actor_id)
  }
  class Disqualification {
    <<competition/disqualification.py>>
    +disqualify(tournament_id, team_id, actor_id)
  }
  class Retirement {
    <<competition/retirement.py>>
    +get_retirement_status(team_id, account_id)
    +retire_team(team_id, account_id)
    +disqualify(tournament_id, team_id, actor_id)
  }
  class ResultScreenshotRules {
    <<competition/result_screenshot.py>>
    +is_result_submitted(match) bool
    +visible_at(match, row) datetime
    +get_state(match, account_id)
    +upload(match, account_id, screenshot)
    +open_public(match)
  }
  CompetitionService --> Match
  CompetitionService --> Appeals
  CompetitionService --> Retirement
  CompetitionService --> ResultScreenshotRules
  Retirement --> Disqualification : 唯一未結束的場次已開打等其他情況
```

```mermaid
classDiagram
  direction LR
  class CompetitionService {
    <<competition/service.py>>
  }
  class ForfeitJob {
    <<competition/forfeit_job.py>>
    +forfeit_next_due(ports, failed_ids) bool
    +make_forfeit_job(ports)
  }
  class RegistrationPort {
    <<competition/registration_port.py>>
    +finalize_for_draw(tournament_id, actor_id)
    +list_accepted_teams(tournament_id)
    +mark_drawn(tournament_id, team_ids, actor_id)
    +get_team_names(team_ids)
    +list_disqualified_team_ids(tournament_id)
    +list_drawn_teams_of_account(account_id)
    +is_captain(team_id, account_id)
    +is_member(team_id, account_id)
    +get_registration_state(team_id)
    +disqualify_registration(team_id, actor_id)
    +get_team_tournament_id(team_id)
    +retire_registration(team_id, actor_id)
    +backfill_drawn_from_waitlist(tournament_id)
    +has_backfill_candidate(tournament_id, leaving_team_id)
  }
  class Rules {
    <<competition/bracket.py、schedule.py、scoring.py、checkin.py、forfeit.py、progression.py>>
    bracket.plan(team_count)
    bracket.assign(team_ids, bracket_plan, rng)
    schedule.plan_round_starts(...)
    schedule.check_reschedule(...)
    scoring.series(games, bo)
    scoring.check_record(games, bo, game_no, result)
    checkin.check_check_in(...)
    forfeit.judge_forfeit(...)
    progression.advance(bracket_plan, states, code)
    progression.podium(bracket_plan, states)
  }
  ForfeitJob --> CompetitionService : 經 ForfeitPorts
  CompetitionService --> RegistrationPort
  CompetitionService --> Rules
```

| 類別 | 類型 | 職責 |
| --- | --- | --- |
| Bracket | 實體 | 一個賽事的對戰表：大小、輪數與抽籤時間 |
| Match | 實體 | 場次：對戰隊伍、裁判、時間、狀態、結果類型、系列比分、各種期限與下一場 |
| MatchGame | 實體 | 場次中的一局與其比分 |
| CheckIn | 實體 | 隊伍的報到紀錄，每場最多兩筆 |
| ResultScreenshot | 實體 | 勝隊隊長上傳的結算截圖，每場最多一筆，更換時覆寫；只存檔案鍵值（AD-15） |
| AutoDrawSkip | 實體 | 自動抽籤時正取不足 2 隊、沒有抽籤的紀錄；以（賽事, 報名截止時間）為唯一鍵，確保同一次截止只通知主辦方一次 |
| CompetitionService | 服務 | `competition/service.py`：手動與自動抽籤、排程與修改時間、賽事開始、晉級推進與輪空、指派裁判、報到、比分、送出結果、自動確認、場次狀態轉換與加鎖，並提供公開查詢；退賽與結算截圖轉發給下列檔案 |
| Appeals | 服務 | `competition/appeals.py`：申訴標記、維持、更正與重新比賽；經 `service.py` 的同名公開函式供 disputes 呼叫 |
| Disqualification | 服務 | `competition/disqualification.py`：取消資格時的對戰表調整（判對手獲勝或頂替） |
| Retirement | 服務 | `competition/retirement.py`：抽籤後退賽與候補遞補；取消資格時，隊伍沒有已確認的場次、唯一未結束的場次仍待開打就由這裡處理（有候補則接手位置），其他情況交給 Disqualification |
| ResultScreenshotRules | 服務 | `competition/result_screenshot.py`：結算截圖的上傳、公開判斷與下載；不改場次狀態與晉級 |
| ForfeitJob | 服務 | `competition/forfeit_job.py`：worker 的判棄權工作，以 `ForfeitPorts` 注入需要的函式，由 `forfeit_adapter.py` 接上 service |
| RegistrationPort | 資料存取 | `competition/registration_port.py`：competition 對 registration 的呼叫集中在此，把回傳值轉成 competition 需要的形式 |
| Rules | 規則 | `bracket.py`、`schedule.py`、`scoring.py`、`checkin.py`、`forfeit.py`、`progression.py`：對戰表結構、排程、比分、報到、棄權與晉級的純函式 |

**設計重點**

1. `bracket.py` 與資料庫無關：設 P 為不小於正取隊數的最小 2 的次方，輪數為 log₂P，第一輪輪空數為 P 減正取隊數。哪些隊伍輪空由亂數決定，輪空的位置平均分散；輪空數不超過 P ÷ 4 時，兩支輪空隊伍不會在第二輪相遇。亂數來源以參數傳入，測試時可固定，驗證「8 隊 3 輪 8 場、13 隊 4 輪 13 場」等規則。開賽時間已過時 `draw()` 拒絕抽籤（`TOURNAMENT_START_PASSED`）；報名截止後沒有手動抽籤的賽事由 worker 自動抽籤（見第 11 點）。
2. `schedule.plan_round_starts()` 讓同一輪排在同一時段，下一輪晚於上一輪「每輪間隔」；各輪的 BO 數由 tournaments 的 `bo_for_round()` 取得，若上一輪的 BO 數使「棄權時限＋BO 數 × 每局預估時間＋申訴期」超過每輪間隔，下一輪順延到這個下限。系統不自動分批，一位裁判可以被指派到多個場次。`reschedule_match()` 的新時間最早為現在進位到整分後加 30 分鐘，且不早於會進入本場的場次（`next_match_id` 或 `loser_next_match_id` 指向本場的那幾場，不是整個前一輪）中最晚的預定時間加上這些場次的最小間隔；最晚為下一場（準決賽取決賽與季軍賽中較早者）減本場最小間隔，決賽與季軍賽沒有上限；棄權期限已過的場次不能修改。
3. 任何 Match 的寫入都先 `lock_match()`，鎖住後再檢查狀態與期限；同時需要賽事鎖時，先鎖賽事、再依 id 遞增鎖場次（AD-6）。會連鎖到下一場或賽事狀態的流程（`auto_confirm_expired()`、判棄權、處理申訴後的 `advance()`）先鎖賽事列，`advance()` 再依 id 遞增鎖住整個對戰表的場次。
4. 場次狀態只能經 `transition_match()` 改變，依《軟體需求分析文件》場次狀態圖的轉換表檢查（AD-11）；「已取消」只用於準決賽沒有產生勝隊時的季軍賽。
5. 棄權期限：`start_forfeit_clock()` 在場次兩隊都確定時設定 `forfeit_deadline`＝max（預定開始時間, 現在）＋棄權時限。`draw()` 為所有兩隊都已確定的場次呼叫（第一輪，以及兩支輪空隊伍在第二輪相遇的場次）；之後由 `advance()` 與頂替在填入第二支隊伍時呼叫；`reschedule_match()` 會重算。隊伍未確定時 `forfeit_deadline` 為空，worker 不會選到它，`check_in()` 也拒絕報到（`MATCH_TEAMS_PENDING`）。前一場申訴未處理時的「暫停」就是這個狀況，不需要額外的狀態。
6. `advance()` 在場次確認後依 `progression.advance()` 的結果把勝隊填入下一場、準決賽敗隊填入季軍賽（`loser_next_match_id`）。若下一場某一方確定不會有隊伍，把該場以 `walkover` 確認並繼續推進；準決賽沒有產生勝隊時，季軍賽轉為「已取消」。填位後由私有的 `_unassign_if_member()` 檢查新填入的那一隊：指派的裁判是它的隊員時，取消該場的指派並發出 `RefereeUnassigned`。公開的 `unassign_referee_if_member()` 檢查場次兩隊，由 `disqualification.py` 在取消資格頂替後呼叫，也由 `retirement.py` 在退賽或取消資格的遞補隊接手位置後呼叫。
7. `record_game()` 在兩隊都報到前拒絕登錄（FR-26），`submit_result()` 在尚無一隊達到勝局門檻時拒絕送出（FR-27）；送出前可用 `delete_game()` 刪除最後的局。`submit_result()` 寫入 `submitted_by` 與 `submitted_at`，場次進入申訴期；場次變為已確認時寫入 `confirmed_at`。申訴更正的處理者記在 Appeal，不覆寫原送出者。各種結果類型的欄位填法見《軟體需求分析文件》的 MATCH 資料表。
8. `assign_referee()` 呼叫 `is_referee()` 確認帳號是此賽事的裁判，並經 RegistrationPort 拒絕指派到其隊伍參賽的場次；結果寫入 `referee_account_id`。送出系列結果前，主辦方可以改派（再次呼叫 `assign_referee()`）或以 `unassign_referee()` 收回指派；收回後由主辦方代登，已登錄的局保留。
9. `disqualify()` 一開始就鎖賽事列，再依 id 遞增鎖住對戰表的場次；接著以 `_plan()` 唯讀判斷該隊處境與處理方式，然後呼叫 registration 的 `disqualify_registration()` 更新報名狀態，最後才寫入對戰表（AD-4）。任何拒絕都在 `_plan()` 發生，不改任何資料。`service.py` 的 `disqualify()` 先交給 `retirement.disqualify()`：隊伍沒有已確認的場次、唯一未結束的場次待開打時由它處理，有候補就由候補第 1 位接手位置（與退賽相同，見第 12 點），沒有候補以 `disqualified` 判對手獲勝；其他情況交給 `disqualification.disqualify()`。`disqualification.py` 的規則為：還沒比過且對手已在場，以 `disqualified` 判對手獲勝；對手尚未確定時回 409 `DISQUALIFY_OPPONENT_PENDING`，不改任何資料；已贏過時由最近一場輸給它的隊伍頂替，該場若是取消資格勝則判對手獲勝，輪空勝場略過往前找；決賽與季軍賽的處理見《軟體需求分析文件》FR-22。
10. `start_due_tournament()`、判棄權與 `auto_confirm_expired()` 由 worker 呼叫，每筆一個交易，可重複執行。`start_due_tournament()` 在最早場次開放報到時呼叫 `transition_tournament()` 轉為進行中，並以 `Bracket.start_handled_at` 記錄已處理。這些工作都先檢查賽事狀態，已取消或已結束的賽事一律略過。
11. `auto_draw_due()` 由 worker 呼叫，經 tournaments 的 `list_closed_tournament_ids()` 找出報名截止、還沒抽籤的賽事，每個候選在 savepoint 中交給 `auto_draw()`，某一場出錯只回滾那一場。`auto_draw()` 與手動的 `draw()` 共用同一段建立對戰表的程式，操作者為系統；先鎖賽事再重新檢查，已有對戰表時不做任何事，所以與手動抽籤同時發生也只抽一次。正取不足 2 隊時不抽籤，寫入 AutoDrawSkip 與操作紀錄並發出 `AutoDrawSkipped` 通知主辦方；之後正取補足，下一輪照常抽籤。
12. `retire_team()` 由隊長在抽籤後退賽：先鎖賽事、再依 id 遞增鎖住對戰表的全部場次，在鎖內確認隊伍沒有已確認的場次、唯一未結束的場次待開打且沒有人報到，才依序呼叫 registration 的 `retire_registration()` 與 `backfill_drawn_from_waitlist()`。有候補時由遞補隊接手同一個位置，收回衝突的裁判指派，並發出 `BracketBackfilled`；兩隊確定時另外重設棄權期限並發出 `MatchOpponentsDecided`；沒有候補時移出退賽隊，該場以 `walkover` 確認、對手晉級，並發出 `OpponentRetired`。對手未定又沒有候補時拒絕（409 `TEAM_NOT_RETIRABLE`）。`get_retirement_status()` 只讀判斷，供 S17 決定是否顯示退賽按鈕。
13. 結算截圖只是佐證：`upload_result_screenshot()` 先鎖賽事與場次，只接受系列結果已送出後由勝隊隊長上傳（409 `RESULT_NOT_SUBMITTED`、403 `WINNING_CAPTAIN_REQUIRED`），再經 `core.storage` 存檔；`visible_at()` 只在上傳隊伍仍是目前的勝隊、且上傳時間不早於這次送出結果時公開。確認與晉級流程都不讀這張表。

## 六、申訴與檢舉模組 disputes

**職責**：隊長提出申訴與資格檢舉；主辦方處理申訴（維持、更正或重新比賽）與查證檢舉（駁回或屬實），實際的場次與對戰表變更交由 competition 執行；提供主辦方的待處理清單與附件下載，並在申訴快到處理期限時提醒主辦方。

```mermaid
classDiagram
  class Appeal {
    <<disputes/models.py>>
    +UUID id
    +UUID tournament_id
    +UUID match_id
    +UUID team_id
    +UUID filed_by
    +datetime filed_at
    +str description
    +str? attachment_key
    +AppealStatus status
    +AppealDecision? decision
    +str? reason
    +UUID? handled_by
    +datetime? handled_at
    +datetime? reminded_at
  }
  class Report {
    <<disputes/models.py>>
    +UUID id
    +UUID tournament_id
    +UUID reporter_team_id
    +UUID filed_by
    +UUID reported_team_id
    +datetime filed_at
    +str description
    +str? attachment_key
    +ReportStatus status
    +str? reason
    +UUID? handled_by
    +datetime? handled_at
  }
  class DisputeService {
    <<disputes/service.py>>
    +file_appeal(tournament_id, match_id, account_id, description, attachment)
    +get_appeal_state(tournament_id, match_id, account_id)
    +resolve_appeals(tournament_id, match_id, actor_id, decision, reason, games, replay_at)
    +list_tournament_appeals(tournament_id, actor_id)
    +open_appeal_attachment(appeal_id, actor_id)
    +get_public_appeal_result(tournament_id, match_id)
    +get_replay_window(tournament_id, match_id, actor_id)
    +list_reportable_teams(tournament_id, account_id)
    +file_report(tournament_id, account_id, reported_team_id, description, attachment)
    +list_tournament_reports(tournament_id, actor_id)
    +open_report_attachment(report_id, actor_id)
    +resolve_report(tournament_id, report_id, actor_id, substantiated, reason)
    +count_open_disputes(tournament_id, actor_id)
    +remind_due_appeal() bool
    +get_report_tournament_id(report_id) UUID
    +get_report_parties(report_id) ReportParties
    +get_team_disqualification(team_id, account_id)
  }
  class CompetitionService {
    <<competition/service.py>>
  }
  DisputeService --> Appeal
  DisputeService --> Report
  DisputeService ..> CompetitionService : 申訴標記、維持或更正、重新比賽、取消資格
```

| 類別 | 類型 | 職責 |
| --- | --- | --- |
| Appeal | 實體 | 對單一場次結果的申訴、處理結果與提醒時間 |
| Report | 實體 | 對另一支隊伍參賽資格的檢舉、查證結果與處理者 |
| DisputeService | 服務 | `disputes/service.py`：申訴與檢舉的提出、處理、查證、待處理清單與逾期提醒；呼叫 competition 執行場次更正與取消資格 |

**設計重點**

1. `file_appeal()` 透過 competition 鎖住場次，確認未超過 `appeal_deadline`、場次為申訴期或申訴中、該隊沒有未結案的申訴，再建立申訴；場次仍在申訴期時才呼叫 `mark_appealed()` 轉為申訴中。部分唯一索引限制同一隊對同一場只能有一筆未結案申訴，所以重新比賽後，隊伍可以對重賽的結果再申訴。
2. `resolve_appeals()` 以場次為單位處理：同一場次未結案的申訴以相同的決定與理由一併結案，並寫入 `handled_by` 與 `handled_at`。另一隊申訴期限未到時主辦方也可以處理，處理後場次已確認，另一隊不能再申訴。選擇更正時，由 competition 依新的各局結果重算系列比分，變更前後內容寫入操作紀錄。選擇重新比賽時（只用於一方或雙方棄權的場次），呼叫 `replay_match()`：場次回到待開打，清除 outcome、勝隊與報到紀錄，設定新時間並重新起算棄權期限。
3. `count_open_disputes()` 提供 S27 待處理清單：申訴以等待結果的下一場開始前為期限；檢舉以被檢舉隊伍下一場的開始時間為期限，沒有下一場時排在最後。`remind_due_appeal()` 由 worker 呼叫：有下一場時在處理期限前 1 小時提醒，決賽與季軍賽在提出後 1 小時提醒；找到已到提醒時間的申訴後先鎖賽事、再鎖申訴，在鎖內重新檢查仍未結案、仍未提醒、賽事不是已結束或已取消，才寫入 `reminded_at` 並發出 `AppealReminded`，所以同一筆申訴只提醒一次。
4. `resolve_report()` 寫入 `handled_by`、`handled_at` 與理由；判定屬實時呼叫 `disqualify()`，頂替規則完全由 competition 處理，disputes 不直接修改對戰表（AD-4）。一併結案的申訴 `decision` 記為 `disqualified`；被取消資格隊伍的其他未結案檢舉在同一交易結案為屬實。賽事已結束或已取消時只能駁回或記錄屬實。`file_report()` 只接受檢舉人與被檢舉隊伍都已送出報名（待分配、正取、候補或已參賽）；同一隊對同一對象已有處理中的檢舉時回 409 `REPORT_ALREADY_FILED`，結案後可以再檢舉。
5. disputes 位於依賴鏈的最上層，可以呼叫 competition、registration 與 tournaments，反方向的呼叫一律禁止（AD-3）。
6. `get_report_parties()` 回傳檢舉所屬賽事與雙方隊伍（`ReportParties`），供 notifications 的收件規則找出收件人。

## 七、通知模組 notifications

**職責**：消化 outbox 事件，依各事件登錄的收件規則找出收件人，建立站內通知並寄送 Email（失敗重試）；提供通知中心的列表、未讀數與標為已讀。驗證信與重設密碼信只寄 Email、不建立站內通知。

```mermaid
classDiagram
  class Notification {
    <<notifications/models.py>>
    +UUID id
    +UUID account_id
    +UUID event_id
    +str type
    +str title
    +str body
    +str link
    +datetime created_at
    +datetime? read_at
  }
  class EmailDelivery {
    <<notifications/models.py>>
    +UUID id
    +UUID event_id
    +UUID account_id
    +DeliveryStatus status
    +int attempts
    +str? last_error
    +datetime next_attempt_at
    +datetime created_at
  }
  class NotificationService {
    <<notifications/service.py>>
    +dispatch_event(event)
    +send_next_email(sender) bool
    +verification_link(token, redirect) str
    +reset_password_link(token) str
    +notification_link(link) str
    +list_notifications(account_id, page) NotificationPage
    +unread_count(account_id) UnreadCount
    +mark_read(account_id, notification_id) NotificationRead
  }
  class EmailSender {
    <<notifications/email.py>>
    +send(message)
  }
  class SmtpEmailSender {
    <<notifications/email.py>>
    +send(message)
  }
  NotificationService --> Notification
  NotificationService --> EmailDelivery
  NotificationService --> EmailSender
  EmailSender <|.. SmtpEmailSender
```

```mermaid
classDiagram
  direction LR
  class NotificationService {
    <<notifications/service.py>>
  }
  class NotificationRegistry {
    <<notifications/registry.py>>
    +register(event_class, resolver)
    +unregister(event_class)
    +get_rule(event_type) Rule
    +registered_event_types() list
  }
  class Rule {
    <<notifications/registry.py>>
    +type event_class
    +Resolver resolver
  }
  class NotificationDraft {
    <<notifications/registry.py>>
    +UUID account_id
    +str title
    +str body
    +str link
  }
  class RecipientsNotFound {
    <<notifications/registry.py>>
  }
  class NotificationRules {
    <<notifications/rules.py>>
  }
  NotificationService --> NotificationRegistry : get_rule()
  NotificationRules ..> NotificationRegistry : 匯入時 register()
  NotificationRegistry "1" --> "*" Rule
  Rule ..> NotificationDraft : resolver 產生
  Rule ..> RecipientsNotFound : 查不到實體時拋出
```

| 類別 | 類型 | 職責 |
| --- | --- | --- |
| Notification | 實體 | 一則站內通知：某個事件發給某個帳號的標題、內文、站內連結與已讀時間；（事件 id, 帳號）唯一 |
| EmailDelivery | 實體 | 一封 Email 的寄送狀態、嘗試次數、最近一次錯誤與下次嘗試時間 |
| NotificationService | 服務 | `notifications/service.py`：分派事件、建立站內通知與寄送紀錄、逐封寄出，以及通知中心的列表、未讀數與標為已讀 |
| EmailSender | 服務 | 寄信介面；`SmtpEmailSender` 透過 SMTP 寄出（示範環境寄到 Mailpit），測試以假物件替換 |
| NotificationRegistry | 服務 | `notifications/registry.py`：事件類型與收件規則（Rule）的登錄表 |
| Rule | 規則 | 一種事件的收件規則：事件類別與 resolver；resolver 回傳每位收件人一份 NotificationDraft |
| NotificationDraft | 資料傳輸物件 | 發給一位收件人的通知內容，`link` 是以 `/` 開頭的站內路徑 |
| RecipientsNotFound | 例外 | resolver 查不到決定收件人所需的實體時拋出，分派端記錄後略過該事件 |
| NotificationRules | 規則 | `notifications/rules.py`：依《軟體需求分析文件》FR-37 通知對象表，為 24 種事件登錄 resolver；只經各模組 `service.py` 的公開函式查詢收件人 |

**設計重點**

1. `dispatch_event()` 對驗證信與重設密碼信只建立寄送紀錄；其他事件以 `get_rule()` 取得收件規則，為每位收件人（同一人只留一份）建立 Notification 與 EmailDelivery，兩者都以（事件 id、收件人）唯一鍵避免重複。沒有登錄的事件類型（`MatchResultSubmitted`、`MatchResultConfirmed`、`TeamCheckedIn` 不在 FR-37 對照表）由 worker 略過並標為已處理；事件內容不符或收件人查不到（`BusinessError`、`RecipientsNotFound`）時記錄後略過，不卡住後面的事件。
2. 寄送失敗時更新 `attempts`、`last_error` 與 `next_attempt_at`，間隔為 1、2、4、8 分鐘，第 5 次失敗後標為 `failed`，不影響任何業務資料。驗證或重設連結已失效的信直接標為 `failed`、不寄出。
3. 信件寄出後以 `drop_payload_keys()` 移除事件中的 token 明文。通知的 `title` 同時是 Email 主旨，Email 按鈕連到 `notification_link()` 組出的完整網址。
4. 沒有模組可以呼叫 notifications，它只透過事件接收工作（AD-3、AD-8）。notifications 不在呼叫方向的鏈上：resolver 可以呼叫任何模組 `service.py` 的公開查詢函式來決定收件人，事件本身不帶收件人清單；由架構測試檢查。
5. 規則在匯入 `rules.py` 時登錄；competition 的 `MatchForfeited` 定義在 `forfeit_job.py`，跨模組只能 import `service` 與 `models`，因此 `rules.py` 以同名類別讀取需要的欄位。
6. `list_notifications()`、`unread_count()`、`mark_read()` 只處理登入者自己的通知；別人的或不存在的通知回 404 `NOTIFICATION_NOT_FOUND`，已讀過的保持原本的 `read_at`。

## 八、模組協作設計

模組之間只透過 Service 的公開函式溝通，回傳值為 Pydantic schema；通知這類附帶動作則一律透過事件。下表整理主要的跨模組呼叫：

| 呼叫方 | 被呼叫方 | 公開函式 | 用途 |
| --- | --- | --- | --- |
| registration | tournaments | `lock_tournament()`、`get_tournament()`、`ensure_accepting_registrations()` | 名單與報名操作前鎖住賽事、讀取名額、模式與主辦方 |
| registration | tournaments | `invite_token_matches()`、`raise_tournament_capacity()`、`transition_tournament()` | 自訂賽事建隊時比對報名連結、提高名額、報名截止時轉換賽事狀態 |
| registration | identity | `get_account_school_ids()`、`get_display_names()` | 取得隊員的學校以檢查同校、顯示隊員名稱 |
| tournaments | identity | `get_display_names()` | 操作紀錄與裁判名單顯示帳號名稱 |
| competition | registration | `finalize_for_draw()`、`list_accepted_teams()`、`mark_drawn()` | 抽籤前完成分配、取得正取隊伍、標記已參賽 |
| competition | registration | `is_member()`、`is_captain()`、`get_team_names()` | 檢查裁判與隊長身分、公開對戰樹取隊名 |
| competition | registration | `get_registration()`、`disqualify_registration()` | 取消資格時讀取報名狀態並更新 |
| competition | registration | `get_team()`、`retire_registration()`、`has_backfill_candidate()`、`backfill_drawn_from_waitlist()` | 抽籤後退賽與取消資格時讓候補接手位置 |
| competition | tournaments | `lock_tournament()`、`bo_for_round()`、`transition_tournament()`、`is_referee()`、`get_tournament()` | 加鎖、取得各輪 BO 數、推進賽事狀態、確認裁判身分與主辦方 |
| competition | tournaments | `list_closed_tournament_ids()` | 自動抽籤找出報名截止、還沒開賽的賽事 |
| competition | registration | `list_teams_by_status()`、`list_my_teams()` | 找出被取消資格的隊伍、「我的下一場」查詢帳號已參賽的隊伍 |
| competition | identity | `get_account_contact()` | 記分畫面顯示送出結果者的名稱 |
| disputes | competition | `mark_appealed()`、`uphold_result()`、`correct_result()`、`replay_match()`、`get_replay_window()`、`disqualify()`、`lock_match()` | 申訴處理（含重新比賽）與取消資格的實際執行 |
| disputes | competition | `get_match()`、`list_team_matches()` | 計算申訴的處理期限與提醒時間、檢舉的期限 |
| disputes | registration | `get_team()`、`get_registration()`、`find_team_of_account()`、`list_teams_by_status()` | 申訴與檢舉時確認隊長、檢查檢舉雙方的報名狀態 |
| disputes | tournaments | `get_tournament()`、`lock_tournament()` | 檢查賽事狀態與主辦方身分、提醒前鎖住賽事 |
| 各模組 | core | `audit.record()`、`events.publish()` | 寫入操作紀錄、發出事件 |
| notifications | identity | `get_account_contact()`、`list_platform_admin_ids()`、`get_organizer_applicant_id()`、`is_verification_token_active()`、`is_reset_token_active()` | 取得收件人的 Email、主辦方申請通知的收件人、寄驗證信與重設信前確認 token 仍有效 |
| notifications | tournaments | `get_tournament()` | 通知內容的賽事名稱與主辦方 |
| notifications | registration | `get_team()`、`get_team_names()`、`is_captain()`、`list_teams_by_status()`、`list_disbanded_member_ids()` | 找出隊伍的隊員或隊長、取消賽事時已送出報名的隊伍、解散隊伍的原隊員 |
| notifications | competition | `get_match()`、`get_bracket()` | 找出場次的兩隊、裁判與對戰表上的隊伍 |
| notifications | disputes | `get_report_parties()` | 找出檢舉雙方 |
| worker | 各模組 | `open_due_registration()`、`allocate_due_priority_window()`、`close_due_registration()`、`auto_draw_due()`、`start_due_tournament()`、判棄權、`auto_confirm_expired()`、`remind_due_appeal()`、`dispatch_event()`、`send_next_email()` | 依序執行的十個定時工作，每筆一個交易 |

notifications 對其他模組的呼叫都是唯讀查詢，只在分派事件時發生；其他模組從不呼叫 notifications，只發出事件（AD-3、AD-8）。

以「主辦方查證檢舉屬實、取消某隊資格」為例，這個操作橫跨 disputes、competition、registration 三個模組，但仍在同一個交易中完成：

```mermaid
sequenceDiagram
  actor Org as 主辦方
  participant R as Router<br/>disputes/router.py
  participant D as DisputeService<br/>disputes/service.py
  participant C as CompetitionService<br/>competition/service.py
  participant RS as RegistrationService<br/>registration/service.py
  participant DB as PostgreSQL
  Org->>R: POST /organizer/reports/{report_id}/resolution<br/>屬實（附理由）
  R->>D: resolve_report()
  D->>D: 確認是該賽事主辦方<br/>（賽事已結束或已取消時只記錄屬實，<br/>不呼叫 disqualify()）
  D->>C: disqualify()<br/>（service.py 轉發至 retirement.py）
  Note over C: 唯一未結束的場次仍待開打時由 retirement.py 處理：<br/>有候補就接手位置（流程同下一張圖），<br/>沒有候補判對手獲勝；以下為其他情況
  C->>DB: 先鎖賽事列，<br/>再依 id 遞增鎖場次
  C->>C: disqualification._plan() 唯讀判斷處理方式<br/>對手未定時回 409、不改資料
  C->>RS: registration_port.disqualify_registration()<br/>→ disqualify_registration() 取消資格
  alt 尚未比賽，或沒有可頂替的隊伍
    C->>DB: _award() 以取消資格判對手獲勝
  else 已贏過、正在等下一場
    C->>DB: _replace() 由最近一場輸給它的<br/>隊伍頂替（決賽、季軍賽<br/>見 FR-22）
  else 有未結束的場次
    C->>DB: 該場判對手獲勝並確認<br/>回傳受影響的場次
  else 已被淘汰
    Note over C: 對戰表不變
  end
  C->>DB: audit.record()、events.publish()<br/>（core/audit.py、core/events.py）
  D->>DB: 檢舉與受影響的申訴結案，<br/>寫入理由與處理者
  D-->>R: 處理完成
  R->>DB: session.commit()
  R-->>Org: 回應處理結果
```

以「隊長在抽籤後退賽、由候補接手」為例（Story 4.5），competition 經 RegistrationPort 依序呼叫 registration，通知則只經 outbox 事件交給 notifications，全部在同一個交易中完成：

```mermaid
sequenceDiagram
  actor Cap as 隊長
  participant R as Router<br/>competition/router.py
  participant C as CompetitionService<br/>competition/service.py
  participant RS as RegistrationService<br/>registration/service.py
  participant DB as PostgreSQL
  participant W as worker 與 notifications
  Cap->>R: POST /teams/{team_id}/retirement
  R->>C: retire_team()<br/>（service.py 轉發至 retirement.py）
  C->>DB: lock_tournament() 鎖賽事列，<br/>再依 id 遞增鎖對戰表的場次
  C->>C: 確認是隊長、沒有已確認的場次、<br/>唯一未結束的場次待開打且沒有人報到<br/>否則回 409 TEAM_NOT_RETIRABLE、不改資料
  C->>RS: registration_port.retire_registration()<br/>已參賽 → 退賽
  C->>RS: registration_port.backfill_drawn_from_waitlist()<br/>候補第 1 位 → 已參賽
  alt 有候補
    C->>DB: 遞補隊接手同一個位置、收回衝突的裁判
    C->>DB: events.publish(BracketBackfilled)
    opt 兩隊都確定
      C->>DB: 重設棄權期限<br/>events.publish(MatchOpponentsDecided)
    end
  else 沒有候補
    C->>DB: 移出退賽隊，以 walkover 確認、對手晉級
    C->>DB: events.publish(OpponentRetired)
  end
  C->>DB: audit.record()
  R->>DB: session.commit()
  R-->>Cap: 回應處理結果
  W->>DB: dispatch_event() 依收件規則<br/>建立站內通知與 Email
```

# 參、設計原則與模式

下表整理本系統採用的設計原則與模式。Repository 與資料傳輸物件的定義參考 Fowler（參考文獻 1），策略模式參考 Gamma 等人（參考文獻 2），交易式 outbox 參考 Richardson（參考文獻 3）。

| 原則或模式 | 應用位置 | 解決的問題 |
| --- | --- | --- |
| 分層架構 | 每個模組的 Router／Service／Repository | 每一層只有一種職責，業務規則可獨立測試 |
| Repository 模式 | 各模組的 Repository | 隔離資料存取，Service 不直接寫 SQL；加鎖集中管理 |
| 策略模式 | `allocation.py`（校園賽與自訂兩種模式，service 經 `checks_school()`、`submit_allocation()` 等函式詢問差異） | 名額規則集中一處，新增模式時不必修改其他程式 |
| 純函式領域邏輯 | `allocation.py`、`bracket.py`、`schedule.py`、`scoring.py`、`checkin.py`、`forfeit.py`、`progression.py` | 最複雜的規則不碰資料庫，可以大量撰寫單元測試 |
| 狀態機（單一轉換函式） | `transition_tournament()`、`transition_match()`、`mark_status()` | 避免各處直接改狀態而跳過規定的流程 |
| 交易式 outbox | `core.events` 與 notifications | 資料與通知一致、通知不重複、寄信失敗不影響主流程 |
| 登錄表（註冊點） | notifications 的 `registry.py` 與 `rules.py` | 每種事件的收件規則各自登錄，新增事件時不必修改分派程式 |
| 快照 | Tournament.game_snapshot、Registration 的三個快照欄位 | 遊戲設定或隊員資料之後改變，也不影響已建立的賽事與分配結果 |
| 依賴注入 | Clock、亂數來源、EmailSender、`ForfeitPorts`、`register_referee_lookup()` | 測試時以假物件替換，可驗證「30 分鐘後」與固定的抽籤結果；identity 不必反向呼叫 tournaments |
| 資料傳輸物件 | 跨模組回傳的 Pydantic schema（`AccountRead`、`TournamentRead`、`TeamRead`、`RegistrationRead`）、公開 API 的 `Public*` schema | 模組之間不共享 ORM 物件；公開資料不含個資。跨模組可以 import 對方 `models.py` 裡的列舉、schema 與事件型別，不能 import 資料表類別，由架構測試檢查 |

## 一、列舉型別

狀態與類型以 Python `StrEnum`（參考文獻 4）定義，下表的英文值與程式相同。

| 列舉 | 所屬模組 | 成員 |
| --- | --- | --- |
| TokenPurpose | identity | verify_email、reset_password |
| IdentityKey | identity | browse（瀏覽賽事）、organizer（主辦方後台）、platform_admin（平台管理）、my_teams（我的隊伍）、referee（裁判） |
| ApplicationStatus | identity | 待審核（pending）、核准（approved）、退回（rejected） |
| ScoreType | tournaments | win_loss（只記勝負）、rounds（回合比分） |
| TournamentMode | tournaments | campus（校園賽）、custom（自訂） |
| TournamentStatus | tournaments | 尚未開放（upcoming）、開放報名（open）、報名截止（closed）、賽程已公布（published）、進行中（ongoing）、已結束（finished）、已取消（cancelled） |
| MemberRole | registration | captain（隊長）、player（選手） |
| RegistrationStatus | registration | 組隊中（forming）、已送出・待分配（pending）、正取（accepted）、候補（waitlisted）、退回（rejected）、撤回（withdrawn）、已參賽（drawn）、退賽（retired）、取消資格（disqualified） |
| AllocationMode | registration | campus（校園賽）、custom（自訂）；值與 TournamentMode 相同，因 `allocation.py` 不能 import tournaments 而另外定義 |
| AllocationPhase | registration | first_come（先搶期）、after_deadline（報名截止後）、custom（自訂模式，不分報名截止前後） |
| SubmitAllocation | registration | defer（等優先期結算）、first_come（先搶期判定）、immediate（自訂模式立即判定） |
| WaitlistReason | registration | SCHOOL_NOT_ELIGIBLE、LATER_THAN_SCHOOLMATE、SCHOOL_LIMIT_REACHED（沒有候補順位的原因） |
| MatchStatus | competition | 待開打（scheduled）、進行中（live）、申訴期（appeal_window）、申訴中（appealed）、已確認（confirmed）、已取消（voided） |
| MatchOutcome | competition | played（正常完賽）、forfeit（一方棄權）、double_forfeit（雙方棄權）、walkover（輪空）、disqualified（取消資格判負） |
| AppealStatus | disputes | 處理中（open）、已結案（closed） |
| AppealDecision | disputes | 維持原結果（upheld）、更正結果（corrected）、重新比賽（rematch，只用於棄權判定）、取消資格（disqualified，取消資格時一併結案） |
| ReportStatus | disputes | 處理中（open）、駁回（dismissed）、屬實（substantiated） |
| DeliveryStatus | notifications | 待寄（pending）、已寄出（sent）、失敗（failed） |

# 參考文獻

1. Fowler, M. (2002). *Patterns of Enterprise Application Architecture*. Addison-Wesley.
2. Gamma, E., Helm, R., Johnson, R., & Vlissides, J. (1994). *Design Patterns: Elements of Reusable Object-Oriented Software*. Addison-Wesley.
3. Richardson, C. *Pattern: Transactional outbox*. microservices.io. https://microservices.io/patterns/data/transactional-outbox.html
4. Python Software Foundation. *enum — Support for enumerations*. https://docs.python.org/3/library/enum.html
5. Pydantic 官方文件。https://docs.pydantic.dev/latest/
6. SQLModel 官方文件。https://sqlmodel.tiangolo.com/
7. 本組（2026）。架構骨幹與 C／D 設計打底稿。專案資料夾 `_bmad-output/planning-artifacts/architecture/`。
