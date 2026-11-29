import type { PuzzleOptions } from '@/shared/game/game.types'
import { DAILY_PREFIX } from '@/shared/game/puzzleSaves.constants'
import { LEVEL_LABEL, LEVELS } from '@/games/mines/engine/mines.constants'
import type { Level } from '@/games/mines/engine/mines.types'
import { minesTitle, levelOf } from '@/games/mines/engine/minesSaves.functions'

export const OPTIONS: PuzzleOptions<Level> = {
  filterName: 'Level',
  values: LEVELS,
  label: (value) => LEVEL_LABEL[value],
  filterLabel: (value) => LEVEL_LABEL[value],
  of: levelOf,
  dailyId: ({ date, value }) => `${DAILY_PREFIX}${date}_${value}`,
  title: minesTitle,
}
