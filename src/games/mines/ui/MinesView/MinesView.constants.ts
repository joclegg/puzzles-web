import type { PuzzleMode, PuzzleOptions } from '@/shared/game/game.types'
import { DAILY_PREFIX } from '@/shared/game/puzzleSaves.constants'
import {
  MODE_LEVEL_LABEL,
  HEX_LEVELS,
  LEVEL_LABEL,
  LEVELS_BY_DIFFICULTY,
  SQUARE_LEVELS,
} from '@/games/mines/engine/mines.constants'
import type { Level } from '@/games/mines/engine/mines.types'
import { minesTitle, levelOf } from '@/games/mines/engine/minesSaves.functions'

export const OPTIONS: PuzzleOptions<Level> = {
  filterName: 'Level',
  values: LEVELS_BY_DIFFICULTY,
  label: (value) => LEVEL_LABEL[value],
  filterLabel: (value) => LEVEL_LABEL[value],
  of: levelOf,
  dailyId: ({ date, value }) => `${DAILY_PREFIX}${date}_${value}`,
  title: minesTitle,
}

export const MODES: readonly PuzzleMode<Level>[] = [
  {
    name: 'Classic',
    values: SQUARE_LEVELS,
    label: (value) => MODE_LEVEL_LABEL[value],
  },
  {
    name: 'Hex',
    hex: true,
    values: HEX_LEVELS,
    label: (value) => MODE_LEVEL_LABEL[value],
  },
]
