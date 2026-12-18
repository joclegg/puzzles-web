import { SIZES } from '@/games/sightlines/engine/sightlines.constants'
import { sightlinesSizeLabel } from '@/games/sightlines/engine/sightlines.functions'
import { dailyDate } from '@/shared/game/puzzleSaves.functions'
import { sizeOptions } from '@/shared/game/puzzleOptions.functions'
import { formatDayMonth } from '@/shared/lib/format.functions'

export const OPTIONS = {
  ...sizeOptions(SIZES),
  label: sightlinesSizeLabel,
  title: ({ puzzleId, size }: { puzzleId: string; size: number }) => {
    const date = dailyDate(puzzleId)
    return date === null
      ? sightlinesSizeLabel(size)
      : `Daily · ${formatDayMonth(date)} · ${sightlinesSizeLabel(size)}`
  },
}
