// 截圖前的清理：把前幾次截圖留下的「FLOW 期末展示盃」改成已取消，賽事列表的「開放報名」只剩這次的。
// 連線方式同 tests/e2e/support/db.ts（psql 讀環境變數，不把密碼放進 argv）；不改共用的 db.ts。
import { execFile } from "node:child_process"
import { promisify } from "node:util"

const run = promisify(execFile)

export async function cancelEarlierShotTournaments(namePrefix: string) {
  const raw = process.env.E2E_DATABASE_URL
  if (!raw)
    throw new Error(
      "缺少 E2E_DATABASE_URL；請用 docker compose --profile e2e run 執行",
    )
  const url = new URL(raw)
  const prefix = namePrefix.split("'").join("''")
  await run(
    "psql",
    [
      "-AtqX",
      "-v",
      "ON_ERROR_STOP=1",
      "-c",
      `UPDATE tournament SET status = 'cancelled' WHERE name LIKE '${prefix}%' AND status <> 'cancelled'`,
    ],
    {
      env: {
        ...process.env,
        PGHOST: url.hostname,
        PGPORT: url.port,
        PGUSER: decodeURIComponent(url.username),
        PGPASSWORD: decodeURIComponent(url.password),
        PGDATABASE: decodeURIComponent(url.pathname.slice(1)),
      },
    },
  )
}
