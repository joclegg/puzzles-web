import {
  decodeMoves,
  isLost,
  replay,
} from '@/games/mines/engine/mines.functions'
import { decodeBoard } from '@/games/mines/engine/minesBoard.functions'
import type { PuzzleOptions } from '@/shared/game/game.types'
import { PUZZLE_STATUS } from '@/shared/game/puzzleSaves.constants'
import type { SavedPuzzle } from '@/shared/game/puzzleSaves.types'
import { puzzleDailiesShare } from '@/shared/game/share.functions'
import { todayIso } from '@/shared/lib/date.functions'
import { formatDayMonth } from '@/shared/lib/format.functions'
import { dailyDate } from '@/shared/game/puzzleSaves.functions'
import { LEVEL_LABEL, LEVELS } from '@/games/mines/engine/mines.constants'
import type { Level } from '@/games/mines/engine/mines.types'

export function levelOf(game: { size: number }): Level {
  return LEVELS[Math.min(game.size, LEVELS.length - 1)]
}

export function minesDailiesShare({
  games,
  options,
  name,
  date,
}: {
  games: SavedPuzzle[]
  options: PuzzleOptions<Level>
  name: string
  date: string
}): string {
  const losses = games
    .filter(
      (game) =>
        game.status === PUZZLE_STATUS.LOST && dailyDate(game.puzzleId) === date,
    )
    .sort((left, right) => right.startedAt - left.startedAt)
  return puzzleDailiesShare({
    name,
    games,
    options,
    date,
    dayOf: (ms) => todayIso(new Date(ms)),
    failedLine: (puzzleId, label) => {
      const loss = losses.find((game) => game.puzzleId === puzzleId)
      if (!loss) return undefined
      const game = replay({
        board: decodeBoard(loss.puzzle),
        moves: decodeMoves(loss.changes),
      })
      if (!isLost(game)) return undefined
      const opened = game.opened.filter(Boolean).length
      const safe = game.board.mines.filter((mine) => !mine).length
      return `${label} · Lost · ${opened}/${safe} safe squares opened`
    },
  })
}

export function minesTitle(game: { puzzleId: string; size: number }) {
  const label = LEVEL_LABEL[levelOf(game)]
  const date = dailyDate(game.puzzleId)
  return date === null ? label : `Daily · ${formatDayMonth(date)} · ${label}`
}
