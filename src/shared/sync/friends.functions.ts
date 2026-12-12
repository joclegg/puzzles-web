import {
  compareScores,
  finishedDailies,
  firstSolves,
} from '@/shared/game/challenge.functions'
import type { FinishedDaily } from '@/shared/game/challenge.types'
import type { FriendTime, ResultRow } from '@/shared/sync/friends.types'

export function friendCodeFrom(segments: readonly string[]): string | null {
  const [route, code] = segments
  return route === 'friends' &&
    code !== undefined &&
    /^[a-z0-9]{4,16}$/i.test(code)
    ? code.toUpperCase()
    : null
}

export function gameRoute(game: string): string {
  return game.replace(/[A-Z]/g, (letter) => `-${letter.toLowerCase()}`)
}

export function rankTimes({
  route,
  times,
}: {
  route: string
  times: readonly FriendTime[]
}): FriendTime[] {
  return [...times].sort((a, b) => compareScores({ route, mine: a, theirs: b }))
}

export function resultKey(row: ResultRow): string {
  return `${row.game}/${row.puzzle_id}`
}

export function resultRows({
  saves,
  uploaded,
}: {
  saves: Readonly<Record<string, readonly Record<string, unknown>[]>>
  uploaded: readonly string[]
}): ResultRow[] {
  const done = new Set(uploaded)
  const dailies: FinishedDaily[] = Object.entries(saves).flatMap(
    ([game, list]) =>
      finishedDailies({ game, route: gameRoute(game), saves: list }),
  )
  return firstSolves(dailies)
    .map((daily) => ({
      game: daily.game,
      puzzle_id: daily.puzzleId,
      time_ms: Math.max(1, Math.round(daily.ms)),
      moves: daily.moves,
    }))
    .filter((row) => !done.has(resultKey(row)))
}
