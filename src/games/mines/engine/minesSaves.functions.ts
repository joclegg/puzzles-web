import { formatDayMonth } from '@/shared/lib/format.functions'
import { dailyDate } from '@/shared/game/puzzleSaves.functions'
import { LEVEL_LABEL, LEVELS } from '@/games/mines/engine/mines.constants'
import type { Level } from '@/games/mines/engine/mines.types'

export function levelOf(game: { size: number }): Level {
  return LEVELS[Math.min(game.size, LEVELS.length - 1)]
}

export function minesTitle(game: { puzzleId: string; size: number }) {
  const label = LEVEL_LABEL[levelOf(game)]
  const date = dailyDate(game.puzzleId)
  return date === null ? label : `Daily · ${formatDayMonth(date)} · ${label}`
}
