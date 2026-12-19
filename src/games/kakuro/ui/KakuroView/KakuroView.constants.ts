import {
  HEX_SIZES,
  MODE_HEX_LABEL,
  SIZES,
  SQUARE_SIZES,
} from '@/games/kakuro/engine/kakuro.constants'
import type { PuzzleMode } from '@/shared/game/game.types'
import { sizeLabel } from '@/shared/game/puzzleTitle.functions'
import { kakuroSizeLabel } from '@/games/kakuro/engine/kakuro.functions'
import { dailyDate } from '@/shared/game/puzzleSaves.functions'
import { sizeOptions } from '@/shared/game/puzzleOptions.functions'
import { formatDayMonth } from '@/shared/lib/format.functions'

export const OPTIONS = {
  ...sizeOptions(SIZES),
  label: kakuroSizeLabel,
  title: ({ puzzleId, size }: { puzzleId: string; size: number }) => {
    const date = dailyDate(puzzleId)
    return date === null
      ? kakuroSizeLabel(size)
      : `Daily · ${formatDayMonth(date)} · ${kakuroSizeLabel(size)}`
  },
}

export const MODES: readonly PuzzleMode<number>[] = [
  { name: 'Classic', values: SQUARE_SIZES, label: sizeLabel },
  {
    name: 'Hex',
    hex: true,
    values: HEX_SIZES,
    label: (value) => MODE_HEX_LABEL[value],
    dailyGridClass: 'grid grid-cols-3 gap-2',
  },
]
