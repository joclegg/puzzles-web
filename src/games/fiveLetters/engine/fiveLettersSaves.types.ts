import type { Assists } from '@/shared/game/assists.types'
import type { GAME_STATUS } from '@/games/fiveLetters/engine/fiveLettersSaves.constants'

export interface FiveLettersSettings extends Assists {
  hardMode: boolean
  highContrast: boolean
  letterFirst?: boolean
}

export type GameStatus = (typeof GAME_STATUS)[keyof typeof GAME_STATUS]

export interface SavedGame {
  id: string
  wordId: string
  answer: string
  guesses: string[]
  hardMode: boolean
  status: GameStatus
  startedAt: number
  finishedAt: number | null
}

export interface WordRef {
  id: string
  answer: string
}

export interface WordStats {
  played: number
  won: number
  currentStreak: number
  maxStreak: number
  guessCounts: number[]
}
