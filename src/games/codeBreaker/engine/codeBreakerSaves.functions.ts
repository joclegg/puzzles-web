import { formatDayMonth, formatDuration } from '@/shared/lib/format.functions'
import { PUZZLE_STATUS } from '@/shared/game/puzzleSaves.constants'
import type { SavedPuzzle } from '@/shared/game/puzzleSaves.types'
import { dailyDays } from '@/shared/game/dailyMedal.functions'
import {
  dailyLine,
  dailiesShareText,
  retriesText,
} from '@/shared/game/share.functions'
import { todayIso } from '@/shared/lib/date.functions'
import {
  decodeProgress,
  decodePuzzle,
  replay,
  shareText,
} from '@/games/codeBreaker/engine/codeBreaker.functions'
import {
  dailyDate,
  dailyPuzzleResults,
} from '@/shared/game/puzzleSaves.functions'
import {
  LEVEL_LABEL,
  LEVELS,
} from '@/games/codeBreaker/engine/codeBreaker.constants'
import type { Level } from '@/games/codeBreaker/engine/codeBreaker.types'

export function codeBreakerDailiesShare({
  name,
  games,
  date,
}: {
  name: string
  games: SavedPuzzle[]
  date: string
}): string {
  const finished = games.filter(
    (game) =>
      dailyDate(game.puzzleId) === date &&
      (game.status === PUZZLE_STATUS.SOLVED ||
        game.status === PUZZLE_STATUS.LOST),
  )
  const body = LEVELS.map((level) => {
    const title = LEVEL_LABEL[level]
    const attempts = finished.filter((game) => levelOf(game) === level)
    const saved =
      attempts.find((game) => game.status === PUZZLE_STATUS.SOLVED) ??
      attempts.findLast((game) => game.status === PUZZLE_STATUS.LOST)
    if (!saved) {
      return dailyLine({ label: title, ms: null })
    }
    const losses = attempts.filter(
      (game) => game.status === PUZZLE_STATUS.LOST,
    ).length
    const retries = saved.status === PUZZLE_STATUS.SOLVED ? losses : losses - 1
    const [head, ...grid] = shareText({
      game: replay({
        puzzle: decodePuzzle(saved.puzzle),
        ...decodeProgress(saved.changes),
      }),
      title,
      duration: formatDuration(saved.elapsedMs),
    }).split('\n')
    return [`${head}${retriesText(retries)}`, ...grid].join('\n')
  }).join('\n')
  return dailiesShareText({
    name,
    date,
    body,
    days: dailyDays({
      results: dailyPuzzleResults(games),
      total: LEVELS.length,
      dayOf: (ms) => todayIso(new Date(ms)),
    }),
  })
}

export function codeBreakerTitle(game: { puzzleId: string; size: number }) {
  const label = LEVEL_LABEL[levelOf(game)]
  const date = dailyDate(game.puzzleId)
  return date === null ? label : `Daily · ${formatDayMonth(date)} · ${label}`
}

export function levelOf(game: { size: number }): Level {
  return LEVELS[Math.min(game.size, LEVELS.length - 1)]
}
