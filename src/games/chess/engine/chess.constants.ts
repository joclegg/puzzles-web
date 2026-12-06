import type { Level } from '@/games/chess/engine/chess.types'

export const FIRST_DAY = '2026-12-07'

export const SIDE = {
  WHITE: 'w',
  BLACK: 'b',
} as const

export const LEVEL = {
  BEGINNER: 'beginner',
  EASY: 'easy',
  MEDIUM: 'medium',
  HARD: 'hard',
  EXPERT: 'expert',
} as const

export const LEVELS: readonly Level[] = Object.values(LEVEL)

export const LEVEL_LABEL: Record<Level, string> = {
  [LEVEL.BEGINNER]: 'Beginner',
  [LEVEL.EASY]: 'Easy',
  [LEVEL.MEDIUM]: 'Medium',
  [LEVEL.HARD]: 'Hard',
  [LEVEL.EXPERT]: 'Expert',
}

export const PROMOTIONS = ['q', 'r', 'b', 'n'] as const

export const PIECE_NAME: Record<string, string> = {
  p: 'pawn',
  n: 'knight',
  b: 'bishop',
  r: 'rook',
  q: 'queen',
  k: 'king',
}
