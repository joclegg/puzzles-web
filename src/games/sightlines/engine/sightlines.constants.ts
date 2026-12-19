import type {
  Direction,
  Dot,
  Reason,
} from '@/games/sightlines/engine/sightlines.types'

export const DOT = {
  EMPTY: '.',
  BLUE: 'B',
  RED: 'R',
} as const

export const NEXT_DOT: Record<Dot, Dot> = {
  [DOT.EMPTY]: DOT.BLUE,
  [DOT.BLUE]: DOT.RED,
  [DOT.RED]: DOT.EMPTY,
}

export const HEX_SIZE = 10

export const HEX_EASY_SIZE = 11

export const HEX_HARD_SIZE = 12

export const HEX_COLUMNS = 7

export const HEX_ROWS = 12

export const HEX_DIMENSIONS: Record<number, { columns: number; rows: number }> =
  {
    [HEX_EASY_SIZE]: { columns: 5, rows: 8 },
    [HEX_SIZE]: { columns: HEX_COLUMNS, rows: HEX_ROWS },
    [HEX_HARD_SIZE]: { columns: 9, rows: 14 },
  }

export const HEX_LABEL: Record<number, string> = {
  [HEX_EASY_SIZE]: 'Hex easy',
  [HEX_SIZE]: 'Hex medium',
  [HEX_HARD_SIZE]: 'Hex hard',
}

export const MODE_HEX_LABEL: Record<number, string> = {
  [HEX_EASY_SIZE]: 'Easy',
  [HEX_SIZE]: 'Medium',
  [HEX_HARD_SIZE]: 'Hard',
}

export const SQUARE_SIZES = [4, 5, 6, 7, 8, 9]

export const HEX_SIZES = [HEX_EASY_SIZE, HEX_SIZE, HEX_HARD_SIZE]

export const HEX_SHAPE = 'h'

export const SIZES = [...SQUARE_SIZES, HEX_SIZE, HEX_EASY_SIZE, HEX_HARD_SIZE]

export const DIRECTIONS: readonly Direction[] = [
  { rowStep: -1, colStep: 0 },
  { rowStep: 1, colStep: 0 },
  { rowStep: 0, colStep: -1 },
  { rowStep: 0, colStep: 1 },
]

export const HEX_DIRECTIONS: readonly Direction[] = [
  { rowStep: 0, colStep: 1 },
  { rowStep: 0, colStep: -1 },
  { rowStep: 1, colStep: 0 },
  { rowStep: -1, colStep: 0 },
  { rowStep: -1, colStep: 1 },
  { rowStep: 1, colStep: -1 },
]

export const RED_CHANCE = 0.3

export const RADIX = 36

export const WALL = 'X'

export const REASON = {
  SATISFIED: 'satisfied',
  TOO_MANY: 'tooMany',
  NEEDS: 'needs',
  ALONE: 'alone',
} as const

export const REASON_MESSAGE: Record<Reason, string> = {
  [REASON.SATISFIED]:
    'This number already sees enough blue dots, so the dots that close off its view are red.',
  [REASON.TOO_MANY]:
    'A blue dot here would let this number see too many, so it is red.',
  [REASON.NEEDS]:
    "This dot can't see enough the other ways, so this way carries on blue.",
  [REASON.ALONE]:
    'A blue dot here would be boxed in and see nothing, so it is red.',
}

export const HINT_KIND = {
  MISTAKE: 'mistake',
  NEXT: 'next',
} as const

export const DAILY_SEED_SPREAD = 7919n
