import { SIZES } from '@/games/twoTone/engine/twoTone.constants'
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
