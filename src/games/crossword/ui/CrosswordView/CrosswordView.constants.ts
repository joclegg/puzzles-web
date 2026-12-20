import type { PuzzleMode, PuzzleOptions } from '@/shared/game/game.types'
import {
  HEX_SIZES,
  MODE_LABEL,
  SIZES,
  SQUARE_SIZES,
} from '@/games/crossword/engine/crossword.constants'
import {
  crosswordSizeLabel,
  crosswordTitle,
} from '@/games/crossword/engine/crosswordSaves.functions'
import { dailyPuzzleId } from '@/shared/game/puzzleSaves.functions'

export const OPTIONS: PuzzleOptions<number> = {
  filterName: 'Size',
  values: SIZES,
  label: crosswordSizeLabel,
  filterLabel: crosswordSizeLabel,
  of: (game) => game.size,
  dailyId: ({ date, value }) => dailyPuzzleId({ date, size: value }),
  title: crosswordTitle,
}

export const MODES: readonly PuzzleMode<number>[] = [
  {
    name: 'Classic',
    values: SQUARE_SIZES,
    label: (value) => MODE_LABEL[value],
  },
  {
    name: 'Hex',
    hex: true,
    values: HEX_SIZES,
    label: (value) => MODE_LABEL[value],
    dailyGridClass: 'grid grid-cols-3 gap-2',
  },
]
