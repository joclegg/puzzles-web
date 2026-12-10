import type { LEVEL } from '@/games/codeBreaker/engine/codeBreaker.constants'

export interface CodeBreakerGame {
  puzzle: Puzzle
  guesses: number[][]
  draft: (number | null)[]
  revealed: number[]
  extraGuesses: number
}

export interface Feedback {
  exact: number
  partial: number
}

export type Level = (typeof LEVEL)[keyof typeof LEVEL]

export interface Puzzle extends Rules {
  code: number[]
}

export interface Rules {
  pegs: number
  colours: number
  repeats: boolean
}
