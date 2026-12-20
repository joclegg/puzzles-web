export const SIZES = [11, 13, 15, 4, 5, 6]

export const HEX_PREFIX = 'h'

export const SQUARE_MIN_WORD = 2

export const HEX_MIN_WORD = 3

export const FIRST_DAY = '2026-11-16'

export const DAILY_POOL = 3000

export const BLOCK = '#'

export const EMPTY = '.'

export const SENTINEL = ' '

export const CLUES_PATH = 'crossword/clues.txt'

export const SIZE_NAME: Record<number, string> = {
  11: 'Small',
  13: 'Medium',
  15: 'Large',
  4: 'Hex easy',
  5: 'Hex medium',
  6: 'Hex hard',
}

export const SIZE_PATH: Record<number, string> = {
  11: 'crossword/small.txt',
  13: 'crossword/medium.txt',
  15: 'crossword/large.txt',
  4: 'crossword/hex-small.txt',
  5: 'crossword/hex-medium.txt',
  6: 'crossword/hex-large.txt',
}

export const DIRECTION = {
  ACROSS: 0,
  DOWN: 1,
  DOWN_LEFT: 2,
} as const

export const DIRECTION_NAME: Record<number, string> = {
  0: 'Across',
  1: 'Down',
  2: 'Down left',
}

export const HEX_DIRECTION_NAME: Record<number, string> = {
  0: 'Across',
  1: 'Down right',
  2: 'Down left',
}

export const DIRECTION_TEST_ID: Record<number, string> = {
  0: 'across',
  1: 'down',
  2: 'downleft',
}

export const ARROW_MOVES: Record<string, { isAcross: boolean; step: number }> =
  {
    ArrowLeft: { isAcross: true, step: -1 },
    ArrowRight: { isAcross: true, step: 1 },
    ArrowUp: { isAcross: false, step: -1 },
    ArrowDown: { isAcross: false, step: 1 },
  }

export const SQUARE_SIZES = [11, 13, 15]

export const HEX_SIZES = [4, 5, 6]

export const MODE_LABEL: Record<number, string> = {
  11: 'Small',
  13: 'Medium',
  15: 'Large',
  4: 'Easy',
  5: 'Medium',
  6: 'Hard',
}
