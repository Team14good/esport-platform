import { useQuery } from "@tanstack/react-query"
import type { ReactNode } from "react"

import { EmptyState } from "@/components/common/EmptyState"
import { PageBannerSlot } from "@/components/common/PageBanner"
import { Button } from "@/components/ui/button"
import { Skeleton } from "@/components/ui/skeleton"
import { useCurrentAccount } from "@/features/identity/auth"
import { getErrorMessage, parseApiError } from "@/lib/api-error"
import { CreateTournamentButton } from "./CreateTournamentButton"
import { useOrganizerApplyBanner } from "./OrganizerApplyBanner"
import { publicTournamentsQueryOptions } from "./queries"
import { groupTournaments, TOURNAMENT_STATUS_LABEL } from "./status"
import { TOURNAMENT_ROWS_CLASS, TournamentRow } from "./TournamentRow"

export const EMPTY_TOURNAMENTS_TEXT = "目前沒有公開的賽事。"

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
        groups.map((group) => {
          const label = TOURNAMENT_STATUS_LABEL[group.status]
          return (
            <section
              key={group.status}
              aria-label={label}
              className="flex flex-col gap-3"
            >
              {/* 畫面上是「進行中 1」，螢幕閱讀器唸「進行中（1 場）」 */}
              <h2
                aria-label={`${label}（${group.tournaments.length} 場）`}
                className="text-label text-muted-foreground"
              >
                {label}
                <span className="ml-1.5">{group.tournaments.length}</span>
              </h2>
              <ul className={TOURNAMENT_ROWS_CLASS}>
                {group.tournaments.map((tournament) => (
                  <TournamentRow key={tournament.id} tournament={tournament} />
                ))}
              </ul>
            </section>
          )
        })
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
