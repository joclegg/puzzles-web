import type { Level, Rules } from '@/games/codeBreaker/engine/codeBreaker.types'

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

export const LEVEL_RULES: Record<Level, Rules> = {
  [LEVEL.EASY]: { pegs: 4, colours: 6, repeats: false },
  [LEVEL.MEDIUM]: { pegs: 4, colours: 6, repeats: true },
  [LEVEL.HARD]: { pegs: 5, colours: 8, repeats: true },
}

export const MAX_GUESSES = 10

export const COLOUR_NAMES = [
  'Red',
  'Orange',
  'Yellow',
  'Green',
  'Blue',
  'Purple',
  'Pink',
  'White',
] as const

export const DAILY_SEED_SPREAD = 7919n
