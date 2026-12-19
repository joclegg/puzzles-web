import type { Level, Size } from '@/games/mines/engine/mines.types'

export const LEVEL = {
  EASY: 'easy',
  MEDIUM: 'medium',
  HARD: 'hard',
  HEX: 'hex',
} as const

export const LEVELS: readonly Level[] = Object.values(LEVEL)

export const LEVEL_LABEL: Record<Level, string> = {
  [LEVEL.EASY]: 'Easy',
  [LEVEL.MEDIUM]: 'Medium',
  [LEVEL.HARD]: 'Hard',
  [LEVEL.HEX]: 'Hex',
}

export const LEVEL_SIZE: Record<Level, Size> = {
  [LEVEL.EASY]: { columns: 9, rows: 9, mines: 10 },
  [LEVEL.MEDIUM]: { columns: 16, rows: 16, mines: 40 },
  [LEVEL.HARD]: { columns: 16, rows: 30, mines: 99 },
  [LEVEL.HEX]: { columns: 7, rows: 13, mines: 18, hex: true },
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
