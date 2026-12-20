import { describe, expect, it } from 'vitest'

import { hexNoteSpots } from '@/shared/lib/hexNotes.functions'

describe('hexNoteSpots', () => {
  it('given seven digits when laid out then rows are two three two', () => {
    const spots = hexNoteSpots(7)
    const rows = [0.29, 0.5, 0.71].map(
      (y) => spots.filter((spot) => spot.y === y).length,
    )
    expect(rows).toEqual([2, 3, 2])
  })

  it('given nine digits when laid out then every digit is inside the hexagon', () => {
    const spots = hexNoteSpots(9)
    expect(spots.map((spot) => spot.digit)).toEqual([1, 2, 3, 4, 5, 6, 7, 8, 9])
    for (const spot of spots) {
      const dy = Math.abs(spot.y - 0.5)
      const halfWidth = dy <= 0.25 ? 0.5 : (0.5 - dy) * 2
      expect(Math.abs(spot.x - 0.5) + 0.1).toBeLessThanOrEqual(halfWidth)
    }
  })
})
