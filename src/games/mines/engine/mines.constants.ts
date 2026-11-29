import type { Level, Size } from '@/games/mines/engine/mines.types'

export const LEVEL = {
  EASY: 'easy',
  MEDIUM: 'medium',
  HARD: 'hard',
} as const

export const LEVELS: readonly Level[] = Object.values(LEVEL)

export const LEVEL_LABEL: Record<Level, string> = {
  [LEVEL.EASY]: 'Easy',
  [LEVEL.MEDIUM]: 'Medium',
  [LEVEL.HARD]: 'Hard',
}

export const LEVEL_SIZE: Record<Level, Size> = {
  [LEVEL.EASY]: { columns: 9, rows: 9, mines: 10 },
  [LEVEL.MEDIUM]: { columns: 16, rows: 16, mines: 40 },
  [LEVEL.HARD]: { columns: 16, rows: 30, mines: 99 },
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
