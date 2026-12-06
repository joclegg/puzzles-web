import type { PuzzleOptions } from '@/shared/game/game.types'
import { DAILY_PREFIX } from '@/shared/game/puzzleSaves.constants'
import { LEVEL_LABEL, LEVELS } from '@/games/chess/engine/chess.constants'
import { chessTitle, levelOf } from '@/games/chess/engine/chessSaves.functions'
import type { Level } from '@/games/chess/engine/chess.types'

export const OPTIONS: PuzzleOptions<Level> = {
  filterName: 'Level',
  values: LEVELS,
  label: (value) => LEVEL_LABEL[value],
  filterLabel: (value) => LEVEL_LABEL[value],
  of: levelOf,
  dailyId: ({ date, value }) => `${DAILY_PREFIX}${date}_${value}`,
  title: chessTitle,
}
