import type {
  MARK,
  REJECTION,
} from '@/games/fiveLetters/engine/fiveLetters.constants'

export interface FiveLettersGame {
  answer: string
  guesses: string[]
  draft: (string | null)[]
  hardMode: boolean
  rejection: Rejection | null
  revealed: boolean
  extraGuesses: number
}

export type Mark = (typeof MARK)[keyof typeof MARK]

export type Rejection = (typeof REJECTION)[keyof typeof REJECTION]

export interface Words {
  answers: string[]
  allowed: Set<string>
  dailyOrder: string[]
}
