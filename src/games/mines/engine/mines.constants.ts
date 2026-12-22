import type { Level, Size } from '@/games/mines/engine/mines.types'

export const LEVEL = {
  EASY: 'easy',
  MEDIUM: 'medium',
  HARD: 'hard',
  HEX: 'hex',
  HEX_EASY: 'hexEasy',
  HEX_HARD: 'hexHard',
} as const

export const LEVELS: readonly Level[] = Object.values(LEVEL)

export const SQUARE_LEVELS: readonly Level[] = [
  LEVEL.EASY,
  LEVEL.MEDIUM,
  LEVEL.HARD,
]

export const HEX_LEVELS: readonly Level[] = [
  LEVEL.HEX_EASY,
  LEVEL.HEX,
  LEVEL.HEX_HARD,
]

export const LEVELS_BY_DIFFICULTY: readonly Level[] = [
  ...SQUARE_LEVELS,
  ...HEX_LEVELS,
]

export const MODE_LEVEL_LABEL: Record<Level, string> = {
  [LEVEL.EASY]: 'Easy',
  [LEVEL.MEDIUM]: 'Medium',
  [LEVEL.HARD]: 'Hard',
  [LEVEL.HEX]: 'Medium',
  [LEVEL.HEX_EASY]: 'Easy',
  [LEVEL.HEX_HARD]: 'Hard',
}

export const LEVEL_LABEL: Record<Level, string> = {
  [LEVEL.EASY]: 'Easy',
  [LEVEL.MEDIUM]: 'Medium',
  [LEVEL.HARD]: 'Hard',
  [LEVEL.HEX]: 'Hex medium',
  [LEVEL.HEX_EASY]: 'Hex easy',
  [LEVEL.HEX_HARD]: 'Hex hard',
}

export const LEVEL_SIZE: Record<Level, Size> = {
  [LEVEL.EASY]: { columns: 9, rows: 9, mines: 10 },
  [LEVEL.MEDIUM]: { columns: 16, rows: 16, mines: 40 },
  [LEVEL.HARD]: { columns: 16, rows: 30, mines: 99 },
  [LEVEL.HEX]: { columns: 7, rows: 13, mines: 18, hex: true },
  [LEVEL.HEX_EASY]: { columns: 7, rows: 9, mines: 9, hex: true },
  [LEVEL.HEX_HARD]: { columns: 9, rows: 17, mines: 36, hex: true },
}

export const MOVE_KIND = {
  OPEN: 'o',
  FLAG: 'f',
} as const

export const HINT_KIND = {
  WRONG_FLAG: 'wrongFlag',
  SAFE: 'safe',
  MINE: 'mine',
} as const

export const DAILY_SEED_SPREAD = 7919n

export const HEX_SHAPE = 'h'

export const HEX_STEPS: readonly (readonly [number, number])[] = [
  [-1, -1],
  [-1, 0],
  [0, -1],
  [0, 1],
  [1, -1],
  [1, 0],
]
