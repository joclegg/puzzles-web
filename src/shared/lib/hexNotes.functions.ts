import type { HexNoteSpot } from '@/shared/lib/hexNotes.types'

const ROW_Y = [0.29, 0.5, 0.71]

export function hexNoteSpots(count: number): HexNoteSpot[] {
  const middle = Math.min(3, count)
  const top = Math.floor(Math.max(count - 3, 0) / 2)
  const rows = [top, middle, count - top - middle]
  let digit = 1
  return rows.flatMap((size, row) => {
    const pitch = row !== 1 && size >= 3 ? 0.18 : 0.25
    return Array.from({ length: size }, (_, i) => ({
      digit: digit++,
      x: 0.5 + (i - (size - 1) / 2) * pitch,
      y: ROW_Y[row],
    }))
  })
}
