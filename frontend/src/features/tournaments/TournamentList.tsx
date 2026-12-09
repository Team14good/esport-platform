import { useQuery } from "@tanstack/react-query"
import { Link } from "@tanstack/react-router"
import type { ReactNode } from "react"

import type { PublicTournament } from "@/client"
import { EmptyState } from "@/components/common/EmptyState"
import { PageBannerSlot } from "@/components/common/PageBanner"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Skeleton } from "@/components/ui/skeleton"
import { formatMatchDateTime } from "@/features/competition/match-time"
import { useCurrentAccount } from "@/features/identity/auth"
import { getErrorMessage, parseApiError } from "@/lib/api-error"
import { cn } from "@/lib/utils"
import { CreateTournamentButton } from "./CreateTournamentButton"
import { useOrganizerApplyBanner } from "./OrganizerApplyBanner"
import { publicTournamentsQueryOptions } from "./queries"
import { INVITE_ONLY_TEXT } from "./registration-link"
import {
  formatRegistrationPeriod,
  groupTournaments,
  TOURNAMENT_STATUS_LABEL,
} from "./status"
import { TournamentStatusBadge } from "./TournamentStatusBadge"

export const EMPTY_TOURNAMENTS_TEXT = "目前沒有公開的賽事。"

function Field({ term, children }: { term: string; children: string }) {
  return (
    <div className="flex min-w-0 gap-2">
      <dt className="shrink-0 text-muted-foreground">{term}</dt>
      <dd className="min-w-0 break-words">{children}</dd>
    </div>
  )
}

/** S1 的一張賽事卡：整張是連往 S2 的連結；自訂賽事加「邀請制報名」標籤（Story 3.10）。 */
function TournamentCard({ tournament }: { tournament: PublicTournament }) {
  return (
    <li>
      <Link
        to="/tournaments/$tournamentId"
        params={{ tournamentId: tournament.id }}
        className="flex h-full flex-col gap-3 rounded-lg border bg-card p-4 transition-colors hover:border-primary/60 focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50"
      >
        <div className="flex flex-wrap items-start justify-between gap-x-3 gap-y-1">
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
        <dl className="flex flex-col gap-1 text-body">
          <Field term="遊戲">{tournament.game_name}</Field>
          <Field term="名額">{`${tournament.capacity} 隊`}</Field>
          {tournament.status === "upcoming" ? (
            <Field term="報名開始">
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

function ListSkeleton() {
  return (
    <div aria-hidden className="flex flex-col gap-3">
      <Skeleton className="h-6 w-24" />
      <Skeleton className="h-36 w-full" />
      <Skeleton className="h-36 w-full" />
    </div>
  )
}

/** S1 賽事列表：依狀態分組，空的組不顯示。不需登入。 */
export function TournamentList() {
  const tournaments = useQuery(publicTournamentsQueryOptions())
  const organizerApplyBanner = useOrganizerApplyBanner()
  // 未登入時不送請求（data 為 undefined）；載入中或失敗也不顯示「建立賽事」
  const isOrganizer = useCurrentAccount().data?.is_organizer === true

  let content: ReactNode
  if (tournaments.data) {
    const groups = groupTournaments(tournaments.data)
    content =
      groups.length === 0 ? (
        <EmptyState
          title={EMPTY_TOURNAMENTS_TEXT}
          action={isOrganizer ? <CreateTournamentButton /> : undefined}
        />
      ) : (
        // 桌機兩欄：只有一場賽事的分組佔半欄，相鄰的兩組並排，右半邊不會空著；
        // 兩場以上的分組佔滿整列，卡片在組內兩兩一排
        <div className="grid gap-x-3 gap-y-6 md:grid-cols-2">
          {groups.map((group) => {
            const label = TOURNAMENT_STATUS_LABEL[group.status]
            return (
              <section
                key={group.status}
                aria-label={label}
                className={cn(
                  "flex flex-col gap-3",
                  group.tournaments.length > 1 && "md:col-span-2",
                )}
              >
                {/* 畫面上是「進行中 1」，螢幕閱讀器唸「進行中（1 場）」 */}
                <h2
                  aria-label={`${label}（${group.tournaments.length} 場）`}
                  className="text-label text-muted-foreground"
                >
                  {label}
                  <span className="ml-1.5">{group.tournaments.length}</span>
                </h2>
                <ul
                  className={cn(
                    "grid flex-1 gap-3",
                    group.tournaments.length > 1 && "md:grid-cols-2",
                  )}
                >
                  {group.tournaments.map((tournament) => (
                    <TournamentCard
                      key={tournament.id}
                      tournament={tournament}
                    />
                  ))}
                </ul>
              </section>
            )
          })}
        </div>
      )
  } else if (tournaments.isPending) {
    content = <ListSkeleton />
  } else {
    content = (
      <div className="flex flex-col items-start gap-3">
        <p className="text-body text-destructive">
          {getErrorMessage(parseApiError(tournaments.error))}
        </p>
        <Button variant="outline" onClick={() => tournaments.refetch()}>
          重新載入
        </Button>
      </div>
    )
  }

  return (
    <section className="flex flex-col gap-6">
      <PageBannerSlot banners={[organizerApplyBanner]} />
      <h1 className="text-heading-lg">賽事</h1>
      {/* 一直掛著的 live region，只換內容 */}
      <span role="status" className="sr-only">
        {tournaments.isPending ? "載入中" : null}
      </span>
      {content}
    </section>
  )
}
