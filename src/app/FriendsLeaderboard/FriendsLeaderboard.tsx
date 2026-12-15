import type { SupabaseClient } from '@supabase/supabase-js'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import { useState } from 'react'

import { GAMES } from '@/games/games.constants'
import { useGameText } from '@/shared/game/alternativeNames.hooks'
import {
  routeGame,
  scoreDetails,
  scoreText,
} from '@/shared/game/challenge.functions'
import { addDays, todayIso } from '@/shared/lib/date.functions'
import { FilterChip } from '@/shared/screens/FilterChip/FilterChip'
import { boardFromHash } from '@/shared/sync/friends.functions'
import { useLeaderboard } from '@/shared/sync/friends.hooks'
import type { Friend } from '@/shared/sync/friends.types'
import { Button } from '@/shared/ui/Button/Button'
import { BUTTON_VARIANT } from '@/shared/ui/Button/Button.constants'

export function FriendsLeaderboard({
  client,
  userId,
  friends,
}: {
  client: SupabaseClient | null
  userId: string | null
  friends: readonly Friend[]
}) {
  const gameText = useGameText()
  const today = todayIso()
  const [start] = useState(() => boardFromHash(window.location.hash))
  const [route, setRoute] = useState<string>(
    GAMES.find((game) => game.id === start.route)?.id ?? GAMES[0].id,
  )
  const [date, setDate] = useState(
    start.date !== null && start.date <= today ? start.date : today,
  )
  const [play, setPlay] = useState<string | null>(start.play)
  const board = useLeaderboard({
    client,
    userId,
    friends,
    game: routeGame(route),
    route,
    date,
  })
  const tabs = board?.key === `${routeGame(route)}/${date}` ? board.tabs : null
  const tab = tabs?.find((each) => each.play === play) ?? tabs?.[0] ?? null

  return (
    <section className="grid gap-3" aria-label="Leaderboard">
      <h2 className="font-semibold">Leaderboard</h2>
      <div className="flex flex-wrap gap-2" data-testid="leaderboard_games">
        {GAMES.map((game) => (
          <FilterChip
            key={game.id}
            label={gameText(game.name)}
            selected={game.id === route}
            onClick={() => {
              setRoute(game.id)
              setPlay(null)
            }}
          />
        ))}
      </div>
      <div className="flex items-center gap-2">
        <Button
          variant={BUTTON_VARIANT.GHOST}
          aria-label="Previous day"
          onClick={() => setDate(addDays({ date, days: -1 }))}
        >
          <ChevronLeft className="size-4" />
        </Button>
        <span
          className="flex-1 text-center tabular-nums"
          data-testid="leaderboard_date"
        >
          {date === today ? 'Today' : date}
        </span>
        <Button
          variant={BUTTON_VARIANT.GHOST}
          aria-label="Next day"
          disabled={date >= today}
          onClick={() => setDate(addDays({ date, days: 1 }))}
        >
          <ChevronRight className="size-4" />
        </Button>
      </div>
      {tabs !== null && tabs.length > 1 && (
        <div role="tablist" className="flex flex-wrap gap-2">
          {tabs.map((each) => (
            <button
              key={each.play}
              type="button"
              role="tab"
              aria-selected={each.play === tab?.play}
              onClick={() => setPlay(each.play)}
              className="rounded-full px-3 py-1 text-sm font-medium ring-1 ring-border aria-selected:bg-game aria-selected:text-background aria-selected:ring-game"
            >
              {each.label}
            </button>
          ))}
        </div>
      )}
      {tab === null ? (
        <p className="text-muted-foreground">
          {tabs === null
            ? 'Loading…'
            : "No times yet. Solve this game's daily to see your friends' times."}
        </p>
      ) : (
        <>
          {tabs !== null && tabs.length === 1 && (
            <p className="text-muted-foreground">{tab.label}</p>
          )}
          <ol className="grid gap-1" data-testid="leaderboard_times">
            {tab.times.map((time, rank) => (
              <li
                key={time.userId}
                data-me={time.isMe}
                className="flex items-center gap-2 rounded-lg px-2 py-1 data-[me=true]:bg-game/10 data-[me=true]:font-semibold"
              >
                <span className="w-5 text-muted-foreground tabular-nums">
                  {rank + 1}
                </span>
                <span className="flex min-w-0 flex-1 flex-col">
                  <span className="truncate">{time.name}</span>
                  {scoreDetails({ route: route, score: time }) && (
                    <span className="truncate text-xs font-normal text-muted-foreground">
                      {scoreDetails({ route: route, score: time })}
                    </span>
                  )}
                </span>
                <span className="tabular-nums">
                  {scoreText({ route, score: time })}
                </span>
              </li>
            ))}
          </ol>
          {!tab.times.some((time) => time.isMe) && (
            <p className="text-muted-foreground">
              Solve this daily to see your friends' times.
            </p>
          )}
        </>
      )}
    </section>
  )
}
