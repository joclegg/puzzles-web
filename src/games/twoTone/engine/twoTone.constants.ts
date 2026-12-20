import type { Reason, Tile, Why } from '@/games/twoTone/engine/twoTone.types'

export const TILE = {
  EMPTY: '.',
  RED: 'R',
  BLUE: 'B',
  YELLOW: 'Y',
} as const

export const OTHER_TILE: Record<Tile, Tile> = {
  [TILE.EMPTY]: TILE.EMPTY,
  [TILE.RED]: TILE.BLUE,
  [TILE.BLUE]: TILE.RED,
  [TILE.YELLOW]: TILE.YELLOW,
}

export const NEXT_TILE: Record<Tile, Tile> = {
  [TILE.EMPTY]: TILE.RED,
  [TILE.RED]: TILE.BLUE,
  [TILE.BLUE]: TILE.EMPTY,
  [TILE.YELLOW]: TILE.EMPTY,
}

export const COLOURS: readonly Tile[] = [TILE.RED, TILE.BLUE]

export const HEX_COLOURS: readonly Tile[] = [TILE.RED, TILE.BLUE, TILE.YELLOW]

export const HEX_NEXT_TILE: Record<Tile, Tile> = {
  [TILE.EMPTY]: TILE.RED,
  [TILE.RED]: TILE.BLUE,
  [TILE.BLUE]: TILE.YELLOW,
  [TILE.YELLOW]: TILE.EMPTY,
}

export const HEX_SIZE = 7

export const HEX_COLUMNS = 7

export const HEX_ROWS = 12

export const HEX_EASY_SIZE = 5

export const HEX_HARD_SIZE = 9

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

export const HEX_SIZES = [HEX_EASY_SIZE, HEX_SIZE, HEX_HARD_SIZE]

export const HEX_SHAPE = 'h'

export const HEX_FILL_BUDGET = 1000

export const HEX_STEPS = [
  { row: 0, axial: 1 },
  { row: 1, axial: 0 },
  { row: 1, axial: -1 },
]

export const SQUARE_SIZES = [4, 6, 8, 10, 12]

export const SIZES = [...SQUARE_SIZES, HEX_SIZE, HEX_EASY_SIZE, HEX_HARD_SIZE]

export const RUN = 3

export const REASON = {
  PAIR: 'pair',
  GAP: 'gap',
  BALANCE: 'balance',
  UNIQUE: 'unique',
  HEX: 'hex',
} as const

export const WHY = {
  RUN: 'run',
  MANY: 'many',
  ROOM: 'room',
} as const

export const WHY_MESSAGE: Record<Why, (colour: string) => string> = {
  [WHY.RUN]: (colour) => `${colour} would make three ${colour}s in a row`,
  [WHY.MANY]: (colour) => `${colour} would give a line too many ${colour}s`,
  [WHY.ROOM]: (colour) =>
    `${colour} would leave a line no room for the other colours`,
}

export const COLOUR_NAME: Record<Tile, string> = {
  [TILE.EMPTY]: 'empty',
  [TILE.RED]: 'red',
  [TILE.BLUE]: 'blue',
  [TILE.YELLOW]: 'yellow',
}

export const REASON_MESSAGE: Record<Reason, (line: string) => string> = {
  [REASON.PAIR]: (line) =>
    `Two tiles of the same colour sit side by side in this ${line}, so the tile next to them is the other colour.`,
  [REASON.GAP]: (line) =>
    `A gap between two tiles of the same colour in this ${line} must be the other colour.`,
  [REASON.BALANCE]: (line) =>
    `This ${line} already has half its tiles in one colour, so the rest are the other colour.`,
  [REASON.HEX]: () =>
    'Only one colour fits here without breaking a rule along one of its lines.',
  [REASON.UNIQUE]: (line) =>
    `Filling this ${line} one way would copy another ${line}, so it goes the other way.`,
}

export const HINT_KIND = {
  MISTAKE: 'mistake',
  NEXT: 'next',
} as const

export const DAILY_SEED_SPREAD = 7919n

export const COMPLETABLE_FILL_FROM = '2026-12-12'
