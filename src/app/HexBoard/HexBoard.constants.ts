import type { Hex } from '@/app/HexBoard/HexBoard.types'

export const HEX_DIRECTIONS: readonly Hex[] = [
  { q: 1, r: 0 },
  { q: 1, r: -1 },
  { q: 0, r: -1 },
  { q: -1, r: 0 },
  { q: -1, r: 1 },
  { q: 0, r: 1 },
]

export const AXES: readonly Hex[] = HEX_DIRECTIONS.slice(0, 3)

export const SQRT3 = Math.sqrt(3)

export const UNKNOWN = 0
