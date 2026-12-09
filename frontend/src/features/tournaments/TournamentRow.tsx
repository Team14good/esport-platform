import { Link } from "@tanstack/react-router"

import type { PublicTournament } from "@/client"
import { Badge } from "@/components/ui/badge"
import { formatMatchDateTime } from "@/features/competition/match-time"
import { cn } from "@/lib/utils"
import { INVITE_ONLY_TEXT } from "./registration-link"
import { formatRegistrationPeriod } from "./status"
import { TournamentStatusBadge } from "./TournamentStatusBadge"

/**
 * 外層 `<ul>` 要套的 class：寬螢幕（lg）時是五欄的格線（名稱＋四個欄位），
 * 每一列用 subgrid 沿用同一組欄寬，讓不同賽事的欄位上下對齊。四個欄位用固定寬度，
 * 不同狀態分組（各自一個 `<ul>`）之間也會對齊。窄螢幕是單欄卡片。
 */
export const TOURNAMENT_ROWS_CLASS =
  "grid gap-3 lg:grid-cols-[minmax(0,1fr)_8rem_5rem_18rem_10rem]"

// subgrid 會沿用外層欄距，除非自己另設；連結與 dl 都有窄螢幕用的 gap，所以寬螢幕要再設一次
const SUBGRID_ROW = "lg:col-span-full lg:grid lg:grid-cols-subgrid lg:gap-x-8"

function Field({
  term,
  children,
  className,
}: {
  term: string
  children: string
  className?: string
}) {
  return (
    <div className={cn("flex min-w-0 gap-2 lg:flex-col lg:gap-0.5", className)}>
      <dt className="shrink-0 text-muted-foreground lg:text-label">{term}</dt>
      <dd className="min-w-0 break-words">{children}</dd>
    </div>
  )
}

/**
 * S1 的一場賽事：整列是連往 S2 的連結；自訂賽事加「邀請制報名」標籤（Story 3.10）。
 * 寬螢幕時名稱與標籤在左，遊戲、名額、報名期間、開賽時間橫向成欄。
 */
export function TournamentRow({
  tournament,
}: {
  tournament: PublicTournament
}) {
  return (
    <li className={SUBGRID_ROW}>
      <Link
        to="/tournaments/$tournamentId"
        params={{ tournamentId: tournament.id }}
        className={cn(
          SUBGRID_ROW,
          "flex flex-col gap-3 rounded-lg border bg-card p-4 transition-colors hover:border-primary/60 focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50 lg:items-center lg:px-5",
        )}
      >
        <div className="flex min-w-0 flex-wrap items-start justify-between gap-x-3 gap-y-1 lg:flex-col lg:justify-start lg:gap-y-2">
          <h3 className="min-w-0 break-words text-heading-md">
            {tournament.name}
          </h3>
          <div className="flex flex-wrap items-center gap-2">
            {tournament.mode === "custom" ? (
              <Badge variant="outline">{INVITE_ONLY_TEXT}</Badge>
            ) : null}
            <TournamentStatusBadge status={tournament.status} />
          </div>
        </div>
        <dl
          className={cn(
            "flex flex-col gap-1 text-body",
            "lg:col-span-4 lg:grid lg:grid-cols-subgrid lg:gap-x-8",
          )}
        >
          <Field term="遊戲">{tournament.game_name}</Field>
          <Field term="名額">{`${tournament.capacity} 隊`}</Field>
          {tournament.status === "upcoming" ? (
            // 寬螢幕不另佔一欄：報名期間的起點就是報名開始時間
            <Field term="報名開始" className="lg:hidden">
              {formatMatchDateTime(tournament.registration_start)}
            </Field>
          ) : null}
          <Field term="報名期間">{formatRegistrationPeriod(tournament)}</Field>
          <Field term="開賽時間">
            {formatMatchDateTime(tournament.start_at)}
          </Field>
        </dl>
      </Link>
    </li>
  )
}
