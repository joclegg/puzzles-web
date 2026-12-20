import { Users } from 'lucide-react'

import { CHALLENGE_KEY } from '@/shared/game/challenge.constants'
import {
  comparisonText,
  scoreDetails,
  scoreText,
} from '@/shared/game/challenge.functions'
import type { Challenge, FinishedDaily } from '@/shared/game/challenge.types'
import { boardLink } from '@/shared/sync/friends.functions'
import { FRIEND_COUNT_KEY } from '@/shared/sync/friends.constants'
import { hasStoredSession } from '@/shared/sync/client.functions'
import { readStored } from '@/shared/storage/storage.functions'
import { useFriendTimes } from '@/shared/sync/friends.hooks'

export function FriendsResult({ finished }: { finished: FinishedDaily }) {
  const friendTimes = useFriendTimes({
    game: finished.game,
    route: finished.route,
    puzzleId: finished.puzzleId,
  })
  const challenge = readStored<Challenge | null>({
    key: CHALLENGE_KEY,
    fallback: null,
  })
  const matches =
    challenge !== null &&
    challenge.ms !== null &&
    challenge.route === finished.route &&
    challenge.play === finished.play &&
    challenge.date === finished.date
  const mine = { ms: finished.ms, moves: finished.moves }
  const times = friendTimes?.times ?? []
  const waiting = friendTimes?.waiting ?? []
  const hasFriends = times.length > 1 || waiting.length > 0
  const expected =
    friendTimes === null && hasStoredSession()
      ? readStored<number>({ key: FRIEND_COUNT_KEY, fallback: 0 })
      : 0

  return (
    <section aria-label="Friends" className="mt-4 px-5">
      {matches && (
        <p
          data-testid="challenge_result"
          className="rounded-xl bg-game/8 px-3 py-2 text-center text-sm ring-1 ring-game/15"
        >
          Time to beat:{' '}
          {scoreText({
            route: finished.route,
            score: { ms: challenge.ms ?? 0, moves: challenge.moves },
          })}{' '}
          ·{' '}
          <strong>
            {comparisonText({
              route: finished.route,
              mine,
              theirs: { ms: challenge.ms ?? 0, moves: challenge.moves },
            })}
          </strong>
        </p>
      )}
      {expected > 0 && (
        <div aria-hidden="true" data-testid="friends_loading">
          <h3 className="mt-3 flex items-center gap-1 text-xs font-semibold tracking-wide text-muted-foreground uppercase">
            <Users className="size-3.5" />
            Friends
          </h3>
          <ol className="mt-2 grid gap-1">
            {Array.from({ length: expected + 1 }, (_, row) => (
              <li
                key={row}
                className="flex items-center gap-2 rounded-lg px-2 py-1 text-sm"
              >
                <span className="h-5 flex-1 animate-pulse rounded bg-muted" />
              </li>
            ))}
          </ol>
          <span className="mt-1 block text-xs">&nbsp;</span>
        </div>
      )}
      {hasFriends && (
        <div className="animate-in fade-in">
          <h3 className="mt-3 flex items-center gap-1 text-xs font-semibold tracking-wide text-muted-foreground uppercase">
            <Users className="size-3.5" />
            Friends
          </h3>
          <ol className="mt-2 grid gap-1" data-testid="friends_times">
            {times.map((time, rank) => {
              const leader = times[0]
              return (
                <li
                  key={time.userId}
                  className="flex items-center gap-2 rounded-lg px-2 py-1 text-sm data-[me=true]:bg-game/10 data-[me=true]:font-semibold"
                  data-me={time.isMe}
                >
                  <span className="w-5 text-muted-foreground tabular-nums">
                    {rank + 1}
                  </span>
                  <span className="flex min-w-0 flex-1 flex-col">
                    <span className="truncate">{time.name}</span>
                    {scoreDetails({ route: finished.route, score: time }) && (
                      <span className="truncate text-xs font-normal text-muted-foreground">
                        {scoreDetails({ route: finished.route, score: time })}
                      </span>
                    )}
                  </span>
                  <span className="tabular-nums">
                    {scoreText({ route: finished.route, score: time })}
                  </span>
                  <span className="w-14 text-right text-xs text-muted-foreground tabular-nums">
                    {rank > 0 && leader
                      ? `+${scoreText({
                          route: finished.route,
                          score: {
                            ms: Math.max(0, time.ms - leader.ms),
                            moves: null,
                          },
                        })}`
                      : ''}
                  </span>
                </li>
              )
            })}
          </ol>
          {waiting.length > 0 && (
            <p
              data-testid="friends_waiting"
              className="mt-1 px-2 text-xs text-muted-foreground"
            >
              Not played yet: {waiting.join(', ')}
            </p>
          )}
          <a
            href={boardLink({
              route: finished.route,
              date: finished.date,
              play: finished.play,
            })}
            className="mt-1 block text-right text-xs font-medium text-game"
          >
            See all ›
          </a>
        </div>
      )}
    </section>
  )
}
