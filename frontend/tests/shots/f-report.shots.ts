// F《專案測試報告》〈壹、一〉畫面操作個案的截圖。照個案的步驟在本機系統上操作，在關鍵畫面截圖，
// 檔名就是個案編號（TC_1.0-4a.png …），寫到 SHOTS_DIR（預設 /out，見同資料夾的 playwright.config.ts）。
// 準備資料沿用 tests/e2e/support 的輔助函式；大量隊伍走公開 API，受真實時間限制的期限改資料庫。
import { mkdirSync } from "node:fs"
import { join } from "node:path"

import type { BrowserContext, Page } from "@playwright/test"

import {
  logIn,
  platformAdmin,
  registerVerifiedAccount,
  signUp,
  type TestAccount,
  verifyEmail,
} from "../e2e/support/accounts"
import {
  type BulkTeam,
  createNamedRegisteredTeams,
  fetchBracket,
  fetchRegistrationStatus,
  findTeam,
  playableMatches,
  teamsOf,
  waitForMatchStatus,
} from "../e2e/support/bulk"
import { endPriorityWindow, openCheckIn } from "../e2e/support/db"
import { createTeam, joinTeam, taipeiDateTimeLocal } from "../e2e/support/drill"
import { expect, test } from "../e2e/support/fixtures"
import {
  type GameConfig,
  LEAGUE_OF_LEGENDS,
  winsNeeded,
} from "../e2e/support/games"
import {
  acceptRefereeInvite,
  assignRefereeOnPage,
  createRefereeInvite,
} from "../e2e/support/matchday"
import { apiSubmitRegistration } from "../e2e/support/withdraw"
import { cancelEarlierShotTournaments } from "./cleanup"

const SHOTS_DIR = process.env.SHOTS_DIR ?? "/out"
const THEME_STORAGE_KEY = "flow-theme"
const DEMO_GAME_NAME = "英雄聯盟"
const HOUR_MS = 3_600_000
const DAY_MS = 24 * HOUR_MS
// 截圖用 8 隊，比示範的 32 隊快；遊戲沿用示範資料的《英雄聯盟》
// 段位要用示範資料的段位對照表（backend/app/demo_data/tournaments.py），和 E2E 自建遊戲的不同
const GAME: GameConfig = {
  ...LEAGUE_OF_LEGENDS,
  minutesPerGame: 35,
  teamCount: 8,
  ranks: [
    { name: "鐵牌", points: 5 },
    { name: "銅牌", points: 15 },
    { name: "銀牌", points: 30 },
    { name: "金牌", points: 50 },
    { name: "白金", points: 70 },
    { name: "翡翠", points: 90 },
    { name: "鑽石", points: 115 },
    { name: "大師", points: 145 },
  ],
}
const TOURNAMENT_PREFIX = "FLOW 期末展示盃"
// 截圖裡的名稱固定、好讀，不帶亂數字尾，所以要在全新的資料庫執行（見 playwright.config.ts）。
// 網域避開示範資料的 example.com（示範帳號 organizer@、team01-m1@ 等已經存在）。
const EMAIL_DOMAIN = "flow-esports.tw"
// 主辦方是中央電競社，學校選中央大學（E2E 的主辦方用政治大學，這裡不沿用）
const ORGANIZER_SCHOOL = "國立中央大學"
const PASSWORD = "flow-shots-2026"
const account = (local: string, displayName: string): TestAccount => ({
  email: `${local}@${EMAIL_DOMAIN}`,
  password: PASSWORD,
  displayName,
})
const REJECT_REASON = "段位截圖與申報段位不符，請重新上傳"

test.describe.configure({ mode: "serial" })

/** 存一張截圖：只截可視範圍（1280×800），檔名是個案編號；top 為 true 時先捲回頁首 */
async function shot(page: Page, name: string, options: { top?: boolean } = {}) {
  mkdirSync(SHOTS_DIR, { recursive: true })
  if (options.top) await page.evaluate(() => window.scrollTo(0, 0))
  // 等載入動畫與 toast 進場結束
  await page.waitForTimeout(400)
  await page.screenshot({ path: join(SHOTS_DIR, `${name}.png`) })
}

test("F 畫面操作個案截圖", async ({ newRoleContext }) => {
  test.setTimeout(40 * 60_000)
  await cancelEarlierShotTournaments(TOURNAMENT_PREFIX)

  /** 每個角色一個明亮版的 browser context */
  const lightContext = async (role: string): Promise<BrowserContext> => {
    const context = await newRoleContext(role)
    await context.addInitScript(
      ([key]) => window.localStorage.setItem(key, "light"),
      [THEME_STORAGE_KEY],
    )
    return context
  }
  const lightPage = async (role: string) => (await lightContext(role)).newPage()
  const loggedIn = async (
    role: string,
    account: Parameters<typeof logIn>[1],
  ) => {
    const page = await lightPage(role)
    await logIn(page, account)
    return page
  }

  const adminPage = await loggedIn("平台管理員", platformAdmin())

  // ── （一）identity ＋（六）notifications ──────────────────────────
  const organizer = account("organizer", "中央電競社主辦人")
  const organizerPage = await lightPage("主辦方")

  await test.step("TC_1.0-4 訪客註冊帳號", async () => {
    await organizerPage.goto("/signup")
    await organizerPage
      .getByLabel("Email", { exact: true })
      .fill(organizer.email)
    await organizerPage
      .getByLabel("密碼", { exact: true })
      .fill(organizer.password)
    await organizerPage
      .getByLabel("顯示名稱", { exact: true })
      .fill(organizer.displayName)
    const school = organizerPage.getByRole("combobox", {
      name: "學校",
      exact: true,
    })
    await school.click()
    await organizerPage.getByPlaceholder("輸入校名搜尋").fill(ORGANIZER_SCHOOL)
    await organizerPage
      .getByRole("option", { name: ORGANIZER_SCHOOL, exact: true })
      .click()
    await shot(organizerPage, "TC_1.0-4a")
    await organizerPage.getByRole("button", { name: "註冊帳號" }).click()
    await expect(
      organizerPage.getByRole("heading", { name: "請收信驗證", level: 1 }),
    ).toBeVisible()
    await shot(organizerPage, "TC_1.0-4b")
    await verifyEmail(organizerPage, organizer)
  })

  await test.step("TC_1.0-5 登入失敗", async () => {
    const guest = await lightPage("輸錯密碼的訪客")
    await guest.goto("/login")
    await guest.getByLabel("Email", { exact: true }).fill(organizer.email)
    await guest.getByLabel("密碼", { exact: true }).fill("wrong-password-123")
    await guest.getByRole("button", { name: "登入", exact: true }).click()
    await expect(guest.getByText("Email 或密碼錯誤。")).toBeVisible()
    await shot(guest, "TC_1.0-5")
    await guest.close()
  })

  await test.step("TC_1.0-6 申請成為主辦方並經平台管理員核准", async () => {
    await logIn(organizerPage, organizer)
    await organizerPage.goto("/organizer/apply")
    await organizerPage
      .getByLabel("社團名稱", { exact: true })
      .fill("中央電競社")
    await shot(organizerPage, "TC_1.0-6a")
    await organizerPage.getByRole("button", { name: "送出申請" }).click()
    await expect(
      organizerPage.getByText("待審核", { exact: true }),
    ).toBeVisible()
    await shot(organizerPage, "TC_1.0-6b")
    // 平台管理員：待審核清單（依送出時間由舊到新，本機只有這一筆待審核）
    await adminPage.goto("/admin/applications")
    const row = adminPage
      .locator(
        "[data-slot=data-table] tbody tr, [data-slot=data-table-cards] > li",
      )
      .filter({ hasText: organizer.email })
      .filter({ visible: true })
    await expect(row).toBeVisible()
    await shot(adminPage, "TC_1.0-6c")
    await row.getByRole("button", { name: "核准", exact: true }).click()
    const approve = adminPage.getByRole("alertdialog", {
      name: "核准主辦方申請",
    })
    await expect(approve).toBeVisible()
    await shot(adminPage, "TC_1.0-6d")
    await approve.getByRole("button", { name: "核准", exact: true }).click()
    await expect(approve).toBeHidden()
    await expect(row).toHaveCount(0)
    await organizerPage.reload()
    await expect(
      organizerPage.getByRole("link", { name: "前往主辦方後台" }),
    ).toBeVisible()
    await shot(organizerPage, "TC_1.0-6e")
  })

  await test.step("TC_6.0-2、TC_6.0-3 通知鈴鐺與通知頁", async () => {
    const bell = organizerPage.getByRole("button", {
      name: /^通知（\d+ 則未讀）$/,
    })
    await expect(async () => {
      await organizerPage.reload()
      await expect(bell).toBeVisible({ timeout: 5_000 })
    }).toPass({ timeout: 90_000, intervals: [5_000] })
    await shot(organizerPage, "TC_6.0-2a")
    await bell.click()
    const popover = organizerPage.getByRole("dialog", { name: "通知" })
    await expect(
      popover.getByRole("button", { name: /主辦方申請已核准/ }),
    ).toBeVisible()
    await shot(organizerPage, "TC_6.0-2b")
    await organizerPage.keyboard.press("Escape")
    await organizerPage.goto("/notifications")
    await expect(organizerPage.getByText("主辦方申請已核准")).toBeVisible()
    await shot(organizerPage, "TC_6.0-3")
  })

  // ── （二）tournaments ──────────────────────────────────────────
  const tournamentName = TOURNAMENT_PREFIX
  let tournamentId = ""

  await test.step("TC_2.0-3 主辦方建立賽事", async () => {
    await organizerPage.goto("/organizer/tournaments/new")
    await organizerPage
      .getByLabel("賽事名稱", { exact: true })
      .fill(tournamentName)
    const gamePicker = organizerPage.getByRole("combobox", {
      name: "遊戲",
      exact: true,
    })
    await gamePicker.click()
    await organizerPage
      .getByRole("option", { name: DEMO_GAME_NAME, exact: true })
      .click()
    await expect(
      organizerPage.getByLabel("先發人數", { exact: true }),
    ).toHaveValue(String(GAME.starters))
    await organizerPage
      .getByLabel("名額", { exact: true })
      .fill(String(GAME.teamCount))
    await organizerPage
      .getByLabel("報名開始", { exact: true })
      .fill(taipeiDateTimeLocal(-HOUR_MS))
    await organizerPage
      .getByLabel("報名截止", { exact: true })
      .fill(taipeiDateTimeLocal(7 * DAY_MS))
    await organizerPage
      .getByLabel("開賽時間", { exact: true })
      .fill(taipeiDateTimeLocal(8 * DAY_MS))
    const minimum = await organizerPage
      .getByText(/目前的最小間隔：\d+ 分鐘/)
      .textContent()
    const minutes = minimum?.match(/(\d+) 分鐘/)?.[1] ?? "120"
    await organizerPage
      .getByLabel("每輪間隔（分鐘）", { exact: true })
      .fill(minutes)
    await shot(organizerPage, "TC_2.0-3a")
    await organizerPage
      .getByRole("button", { name: "建立賽事", exact: true })
      .click()
    await expect(organizerPage).toHaveURL(/\/organizer\/tournaments\/[^/]+$/)
    await expect(
      organizerPage.getByRole("heading", { name: tournamentName, level: 1 }),
    ).toBeVisible()
    tournamentId = new URL(organizerPage.url()).pathname.split("/").pop() ?? ""
    await shot(organizerPage, "TC_2.0-3b")
  })

  await test.step("TC_2.0-4 修改賽事設定", async () => {
    await organizerPage.goto(`/organizer/tournaments/${tournamentId}/settings`)
    await organizerPage
      .getByLabel("直播連結（選填）", { exact: true })
      .fill("https://www.twitch.tv/flow_ncu")
    await organizerPage
      .getByRole("button", { name: "儲存設定", exact: true })
      .click()
    await expect(organizerPage.getByText("已儲存設定。")).toBeVisible()
    await shot(organizerPage, "TC_2.0-4")
  })

  await test.step("TC_2.0-5 觀眾瀏覽賽事列表", async () => {
    const spectator = await lightPage("觀眾")
    await spectator.goto("/")
    await expect(
      spectator.getByRole("heading", { name: "賽事", level: 1 }),
    ).toBeVisible()
    const card = spectator
      .locator('section[aria-label="開放報名"]')
      .getByRole("link", { name: tournamentName })
    await expect(card).toBeVisible()
    await shot(spectator, "TC_2.0-5a")
    await card.click()
    await expect(
      spectator.getByRole("heading", { name: tournamentName, level: 1 }),
    ).toBeVisible()
    await shot(spectator, "TC_2.0-5b")
    await spectator.close()
  })

  // 裁判先接受邀請，之後指派場次
  const referee = account("referee", "賽事裁判")
  const refereePage = await lightPage("裁判")
  await test.step("準備：裁判註冊並接受邀請", async () => {
    await registerVerifiedAccount(refereePage, referee)
    const invite = await createRefereeInvite(organizerPage, tournamentId)
    await acceptRefereeInvite(refereePage, invite, tournamentName)
  })

  // ── （三）registration ─────────────────────────────────────────
  await test.step("TC_3.0-3 隊長建立隊伍並以邀請連結邀請隊員", async () => {
    const captain = account("captain", "中央一隊隊長")
    const player = account("player", "中央一隊選手")
    const captainPage = await lightPage("建隊的隊長")
    const playerPage = await lightPage("受邀的選手")
    await signUp(captainPage, captain)
    await signUp(playerPage, player)
    await verifyEmail(captainPage, captain)
    await verifyEmail(playerPage, player)
    await logIn(captainPage, captain)
    await logIn(playerPage, player)
    const teamName = "中央一隊"
    const inviteUrl = await createTeam(captainPage, tournamentId, teamName)
    await shot(captainPage, "TC_3.0-3a")
    await playerPage.goto(inviteUrl)
    await expect(
      playerPage.getByRole("heading", { name: "加入隊伍", level: 1 }),
    ).toBeVisible()
    await shot(playerPage, "TC_3.0-3b")
    await joinTeam(playerPage, inviteUrl, teamName)
    await captainPage.reload()
    await expect(
      captainPage.locator('ul[aria-label="隊伍名單"] > li'),
    ).toHaveCount(2)
    await shot(captainPage, "TC_3.0-3c")
    await captainPage.close()
    await playerPage.close()
  })

  let teams: BulkTeam[] = []
  await test.step("準備：8 隊報名（第 1 隊留給畫面送出）", async () => {
    teams = await createNamedRegisteredTeams(tournamentId, GAME, {
      team: (_, schoolName) => `${schoolName}電競隊`,
      member: (teamNo, memberNo) =>
        account(
          `team${String(teamNo).padStart(2, "0")}-m${memberNo}`,
          `第 ${teamNo} 隊選手 ${memberNo}`,
        ),
      gameAccountId: (teamNo, memberNo) => `Team${teamNo}-Player${memberNo}`,
    })
  })

  await test.step("TC_3.0-4 隊長送出報名", async () => {
    const captainPage = await loggedIn("第 1 隊隊長", teams[0].captain.account)
    await captainPage.goto(`/teams/${teams[0].id}`)
    await captainPage
      .getByRole("button", { name: "送出報名", exact: true })
      .click()
    const dialog = captainPage.getByRole("alertdialog", { name: "送出報名" })
    await expect(dialog).toBeVisible()
    await shot(captainPage, "TC_3.0-4a")
    await dialog.getByRole("button", { name: "送出報名", exact: true }).click()
    await expect(
      captainPage.getByText("已送出報名", { exact: true }),
    ).toBeVisible()
    await expect(captainPage.getByText("已送出・待分配").first()).toBeVisible()
    await shot(captainPage, "TC_3.0-4b", { top: true })
    await captainPage.close()
  })

  await test.step("準備：優先期結束，worker 分配正取", async () => {
    await endPriorityWindow(tournamentId)
    await expect
      .poll(() => fetchRegistrationStatus(teams[0]), {
        timeout: 120_000,
        intervals: [2_000],
      })
      .toBe("accepted")
  })

  await test.step("TC_3.0-5 主辦方退回報名", async () => {
    const rejected = teams[teams.length - 1]
    await organizerPage.goto(
      `/organizer/tournaments/${tournamentId}/registrations`,
    )
    await expect(
      organizerPage.getByRole("heading", { name: "報名清單", level: 1 }),
    ).toBeVisible()
    const row = organizerPage
      .locator("[data-slot=data-table] tr, [data-slot=data-table-cards] li")
      .filter({ hasText: rejected.name })
      .filter({ visible: true })
    await row.getByRole("button", { name: "段位截圖" }).click()
    const viewer = organizerPage.getByRole("dialog", {
      name: `${rejected.name}・段位截圖`,
    })
    await expect(viewer).toBeVisible()
    await viewer.getByRole("button", { name: "退回報名" }).click()
    const dialog = organizerPage.getByRole("alertdialog", { name: "退回報名" })
    await dialog.getByLabel("退回原因").fill(REJECT_REASON)
    await shot(organizerPage, "TC_3.0-5a")
    await dialog.getByRole("button", { name: "退回報名" }).click()
    await expect(
      organizerPage.getByText("已退回報名", { exact: true }),
    ).toBeVisible()
    await expect(row.getByText(`退回原因：${REJECT_REASON}`)).toBeVisible()
    await shot(organizerPage, "TC_3.0-5b")
    const captainPage = await loggedIn("被退回的隊長", rejected.captain.account)
    await captainPage.goto(`/teams/${rejected.id}`)
    await expect(
      captainPage.getByText(`退回原因：${REJECT_REASON}`),
    ).toBeVisible()
    await shot(captainPage, "TC_3.0-5c")
    await captainPage.close()
    // 修正後重新送出，讓 8 隊都能參賽（結果正取或候補都不影響後面的截圖）
    await apiSubmitRegistration(rejected)
  })

  // ── （四）competition ──────────────────────────────────────────
  await test.step("TC_4.0-4 主辦方抽籤產生對戰表", async () => {
    await organizerPage.goto(`/organizer/tournaments/${tournamentId}`)
    const section = organizerPage.locator('section[aria-label="抽籤"]')
    await section.getByRole("button", { name: "抽籤", exact: true }).click()
    const dialog = organizerPage.getByRole("alertdialog", { name: "抽籤" })
    await expect(dialog).toBeVisible()
    await shot(organizerPage, "TC_4.0-4a")
    await dialog.getByRole("button", { name: "抽籤", exact: true }).click()
    await expect(section).toHaveCount(0)
    await organizerPage.goto(`/organizer/tournaments/${tournamentId}/matches`)
    await expect(
      organizerPage.getByRole("heading", { name: "場次管理", level: 1 }),
    ).toBeVisible()
    await shot(organizerPage, "TC_4.0-4b")
    const spectator = await lightPage("觀眾（對戰表）")
    await spectator.goto(`/tournaments/${tournamentId}/bracket`)
    await expect(spectator.getByText(teams[0].name).first()).toBeVisible()
    await shot(spectator, "TC_4.0-4c")
    await spectator.close()
  })

  const round = playableMatches(await fetchBracket(tournamentId), 1)
  const match = round[0]
  const { teamA, teamB } = teamsOf(match)
  const matchUrl = `/tournaments/${tournamentId}/matches/${match.id}`
  await openCheckIn(round.map((candidate) => candidate.id))

  await test.step("TC_4.0-5 隊長報到", async () => {
    const captainA = await loggedIn(
      "A 隊隊長",
      findTeam(teams, teamA.id).captain.account,
    )
    await captainA.goto(matchUrl)
    await expect(
      captainA.getByRole("button", { name: "報到", exact: true }),
    ).toBeVisible()
    await shot(captainA, "TC_4.0-5a")
    await captainA.getByRole("button", { name: "報到", exact: true }).click()
    const ownTeam = captainA
      .getByRole("listitem")
      .filter({ has: captainA.getByText(teamA.name, { exact: true }) })
    await expect(ownTeam.getByText(/^已報到/)).toBeVisible()
    await shot(captainA, "TC_4.0-5b")
    await captainA.close()
    const captainB = await loggedIn(
      "B 隊隊長",
      findTeam(teams, teamB.id).captain.account,
    )
    await captainB.goto(matchUrl)
    await captainB.getByRole("button", { name: "報到", exact: true }).click()
    await expect(captainB.getByText(/^已報到/).first()).toBeVisible()
    await captainB.close()
  })

  await test.step("TC_4.0-6 裁判登錄比分", async () => {
    await assignRefereeOnPage(
      organizerPage,
      tournamentId,
      match.code,
      referee.displayName,
    )
    await refereePage.goto(matchUrl)
    await expect(refereePage.getByText("可開始", { exact: true })).toBeVisible({
      timeout: 15_000,
    })
    for (
      let gameNo = 1;
      gameNo <= winsNeeded(GAME.defaultBestOf);
      gameNo += 1
    ) {
      const row = refereePage.getByRole("row", {
        name: new RegExp(`第 ${gameNo} 局`),
      })
      if ((await row.count()) === 0) {
        await refereePage
          .getByRole("button", { name: "新增一局", exact: true })
          .click()
      }
      await row.getByRole("button", { name: teamA.name, exact: true }).click()
      await refereePage
        .getByRole("button", { name: "登錄", exact: true })
        .click()
      await expect(
        refereePage.getByRole("button", { name: "登錄", exact: true }),
      ).toHaveCount(0)
    }
    await shot(refereePage, "TC_4.0-6a")
    await refereePage
      .getByRole("button", { name: "送出系列結果", exact: true })
      .click()
    await refereePage
      .getByRole("alertdialog", { name: "送出系列結果" })
      .getByRole("button", { name: "送出系列結果", exact: true })
      .click()
    await waitForMatchStatus(tournamentId, [match.id], "appeal_window", 15_000)
    await refereePage.reload()
    await shot(refereePage, "TC_4.0-6b")
  })

  // ── （五）disputes ─────────────────────────────────────────────
  await test.step("TC_5.0-3 隊長在申訴期提出申訴", async () => {
    const loser = await loggedIn(
      "敗隊隊長",
      findTeam(teams, teamB.id).captain.account,
    )
    await loser.goto(matchUrl)
    await loser.getByRole("button", { name: "提出申訴", exact: true }).click()
    const dialog = loser.getByRole("dialog", { name: "提出申訴" })
    await dialog
      .getByLabel("申訴說明", { exact: true })
      .fill("第 2 局勝方登錄錯誤，請主辦方查證。")
    await shot(loser, "TC_5.0-3a")
    await dialog.getByRole("button", { name: "送出申訴", exact: true }).click()
    await expect(loser.getByText("申訴已送出。", { exact: true })).toBeVisible()
    await shot(loser, "TC_5.0-3b")
    await loser.close()
  })

  await test.step("TC_5.0-4 主辦方處理申訴", async () => {
    await organizerPage.goto(`/organizer/tournaments/${tournamentId}/appeals`)
    const correct = organizerPage
      .getByRole("button", { name: "更正結果", exact: true })
      .filter({ visible: true })
    await expect(correct).toBeVisible()
    await shot(organizerPage, "TC_5.0-4a")
    await correct.click()
    const dialog = organizerPage.getByRole("alertdialog", { name: "更正結果" })
    for (
      let gameNo = 1;
      gameNo <= winsNeeded(GAME.defaultBestOf);
      gameNo += 1
    ) {
      await dialog
        .getByRole("button", {
          name: `第 ${gameNo} 局 ${teamB.name} 勝`,
          exact: true,
        })
        .click()
    }
    await dialog
      .getByLabel("處理理由", { exact: true })
      .fill("查證比賽紀錄後，各局勝方登錄有誤。")
    await shot(organizerPage, "TC_5.0-4b")
    await dialog.getByRole("button", { name: "更正結果", exact: true }).click()
    await expect(
      organizerPage.getByText("已處理申訴。", { exact: true }),
    ).toBeVisible()
    await shot(organizerPage, "TC_5.0-4c")
  })

  await test.step("TC_5.0-5 檢舉正取隊伍", async () => {
    const other = round.find((candidate) => candidate.id !== match.id)
    if (!other) throw new Error("找不到另一場第一輪場次")
    const { teamA: reporterTeam, teamB: reportedTeam } = teamsOf(other)
    const reporter = await loggedIn(
      "檢舉隊隊長",
      findTeam(teams, reporterTeam.id).captain.account,
    )
    await reporter.goto(`/tournaments/${tournamentId}`)
    await reporter
      .getByRole("button", { name: "檢舉隊伍", exact: true })
      .click()
    const dialog = reporter.getByRole("dialog", { name: "提出檢舉" })
    await dialog
      .getByRole("combobox", { name: "檢舉對象", exact: true })
      .click()
    await reporter
      .getByRole("option", { name: reportedTeam.name, exact: true })
      .click()
    await dialog
      .getByLabel("說明", { exact: true })
      .fill("對方隊員疑似使用他人帳號參賽。")
    await shot(reporter, "TC_5.0-5a")
    await dialog.getByRole("button", { name: "送出檢舉", exact: true }).click()
    await expect(
      reporter.getByText("已送出檢舉", { exact: true }),
    ).toBeVisible()
    await reporter.close()
    await organizerPage.goto(`/organizer/tournaments/${tournamentId}/reports`)
    await expect(
      organizerPage.getByText(reportedTeam.name).first(),
    ).toBeVisible()
    await shot(organizerPage, "TC_5.0-5b")
  })
})
