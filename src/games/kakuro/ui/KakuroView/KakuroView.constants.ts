import { SIZES } from '@/games/kakuro/engine/kakuro.constants'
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
