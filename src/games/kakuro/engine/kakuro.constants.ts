import type {
  InputMode,
  MistakeCheck,
  RunDirection,
} from '@/games/kakuro/engine/kakuro.types'

export const HEX_SIZE = 7

export const DAILY_SEED_SPREAD = 7919n

export const HEX_COLUMNS = 8

export const HEX_SHAPE = 'h'

export const HEX_FILL_BUDGET = 2000

export const HEX_LAYOUT =
  '00000000011111000111111001111110011111100111111001100110011011100111111001111110011111100111110000000000'

export const HEX_STEPS = [
  { row: 0, axial: 1 },
  { row: 1, axial: 0 },
  { row: 1, axial: -1 },
]

export const RUN_DIRECTION = {
  ACROSS: 'across',
  DOWN: 'down',
  DOWN_RIGHT: 'down right',
  DOWN_LEFT: 'down left',
} as const

export const HEX_DIRECTIONS: readonly RunDirection[] = [
  RUN_DIRECTION.ACROSS,
  RUN_DIRECTION.DOWN_RIGHT,
  RUN_DIRECTION.DOWN_LEFT,
]

export const SIZES = [6, 8, 10, 12, HEX_SIZE]

export const DIGITS = [1, 2, 3, 4, 5, 6, 7, 8, 9]

export const FIRST_DAY = '2026-10-25'

export const INPUT_MODE = {
  CELL_FIRST: 'cellFirst',
  DIGIT_FIRST: 'digitFirst',
} as const

export const MISTAKE_CHECK = {
  OFF: 'off',
  BLOCK_CLASHES: 'blockClashes',
  SHOW_WRONG: 'showWrong',
} as const

export const INPUT_MODE_LABEL: Record<InputMode, string> = {
  [INPUT_MODE.CELL_FIRST]: 'Cell first',
  [INPUT_MODE.DIGIT_FIRST]: 'Number first',
}

export const MISTAKE_CHECK_LABEL: Record<MistakeCheck, string> = {
  [MISTAKE_CHECK.OFF]: 'Off',
  [MISTAKE_CHECK.BLOCK_CLASHES]: 'Block clashes',
  [MISTAKE_CHECK.SHOW_WRONG]: 'Show wrong',
}
