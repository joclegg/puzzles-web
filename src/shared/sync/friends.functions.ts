import {
  compareScores,
  dailyPlay,
  finishedDailies,
  firstSolves,
} from '@/shared/game/challenge.functions'
import type { FinishedDaily } from '@/shared/game/challenge.types'
import { LAUNCHER_ROUTE } from '@/shared/lib/route.constants'
import { hashParams, routeHash } from '@/shared/lib/route.functions'
import {
  BOARD_PARAM,
  HEX_GROUP_WORDS,
  HEX_PLAY_LABEL,
  PLAY_ORDER,
} from '@/shared/sync/friends.constants'
import type {
  FriendTime,
  LeaderboardRow,
  LeaderboardTab,
  ResultRow,
} from '@/shared/sync/friends.types'

export function boardFromHash(hash: string): {
  route: string | null
  date: string | null
  play: string | null
} {
  const params = hashParams(hash)
  return {
    route: params.get(BOARD_PARAM.GAME),
    date: params.get(BOARD_PARAM.DATE),
    play: params.get(BOARD_PARAM.PLAY),
  }
}

export function boardLink({
  route,
  date,
  play,
}: {
  route: string
  date: string
  play?: string
}): string {
  const params = new URLSearchParams({
    [BOARD_PARAM.GAME]: route,
    [BOARD_PARAM.DATE]: date,
  })
  if (play !== undefined) {
    params.set(BOARD_PARAM.PLAY, play)
  }
  return `${routeHash([LAUNCHER_ROUTE.FRIENDS])}?${params.toString()}`
}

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

export function leaderboardTabs({
  route,
  rows,
}: {
  route: string
  rows: readonly LeaderboardRow[]
}): LeaderboardTab[] {
  const byPlay = new Map<string, FriendTime[]>()
  for (const row of rows) {
    const play = dailyPlay(row.puzzleId)?.play
    if (play === undefined) continue
    byPlay.set(play, [...(byPlay.get(play) ?? []), row.time])
  }
  return [...byPlay.entries()]
    .map(([play, times]) => ({
      play,
      label: playLabel({ route, play }),
      times: rankTimes({ route, times }),
    }))
    .sort(
      (a, b) =>
        Number(isHexPlay({ route, play: a.play })) -
          Number(isHexPlay({ route, play: b.play })) ||
        playGroup({ route, play: a.play }).localeCompare(
          playGroup({ route, play: b.play }),
          undefined,
          { numeric: true },
        ) ||
        playRank(a.label) - playRank(b.label) ||
        a.play.localeCompare(b.play, undefined, { numeric: true }),
    )
}

export function playLabel({
  route,
  play,
}: {
  route: string
  play: string
}): string {
  const hex = HEX_PLAY_LABEL[route]?.[play]
  if (hex !== undefined) {
    return hex
  }
  const words = play.split('_').join(' ')
  return words.charAt(0).toUpperCase() + words.slice(1)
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
      hints: daily.hints,
      mistakes: daily.mistakes,
      retries: daily.retries,
    }))
    .filter((row) => !done.has(resultKey(row)))
}

function isHexPlay({ route, play }: { route: string; play: string }): boolean {
  return (
    HEX_PLAY_LABEL[route]?.[play] !== undefined ||
    play.split('_').includes('hex')
  )
}

function playGroup({ route, play }: { route: string; play: string }): string {
  if (HEX_PLAY_LABEL[route]?.[play] !== undefined) {
    return ''
  }
  return play
    .split('_')
    .filter(
      (word) => !PLAY_ORDER.includes(word) && !HEX_GROUP_WORDS.includes(word),
    )
    .join('_')
}

function playRank(label: string): number {
  const words = label.toLowerCase().split(' ')
  const index = PLAY_ORDER.findIndex((word) => words.includes(word))
  return index === -1 ? PLAY_ORDER.length : index
}
