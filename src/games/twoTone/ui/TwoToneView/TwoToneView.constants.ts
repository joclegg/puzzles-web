import {
  HEX_SIZES,
  MODE_HEX_LABEL,
  SIZES,
  SQUARE_SIZES,
} from '@/games/twoTone/engine/twoTone.constants'
import type { PuzzleMode } from '@/shared/game/game.types'
import { sizeLabel } from '@/shared/game/puzzleTitle.functions'
import { twoToneSizeLabel } from '@/games/twoTone/engine/twoTone.functions'
import { dailyDate } from '@/shared/game/puzzleSaves.functions'
import { sizeOptions } from '@/shared/game/puzzleOptions.functions'
import { formatDayMonth } from '@/shared/lib/format.functions'

export const OPTIONS = {
  ...sizeOptions(SIZES),
  label: twoToneSizeLabel,
  title: ({ puzzleId, size }: { puzzleId: string; size: number }) => {
    const date = dailyDate(puzzleId)
    return date === null
      ? twoToneSizeLabel(size)
      : `Daily · ${formatDayMonth(date)} · ${twoToneSizeLabel(size)}`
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
    title: 'Three Tone',
  },
]
