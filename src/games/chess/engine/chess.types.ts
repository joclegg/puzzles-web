import type { LEVEL, SIDE } from '@/games/chess/engine/chess.constants'

export interface ChessGame {
  puzzle: Puzzle
  moves: string[]
  hint: Hint | null
  wrong: string | null
}

export interface Hint {
  from: number
  to: number | null
}

export type Level = (typeof LEVEL)[keyof typeof LEVEL]

export interface Move {
  from: number
  to: number
  promotion: string | null
}

export interface Position {
  board: (string | null)[]
  turn: Side
  castling: string
  enPassant: number | null
}

export interface Puzzle {
  id: string
  start: Position
  setup: string
  solution: string[]
  rating: number
  themes: string[]
}

export type Side = (typeof SIDE)[keyof typeof SIDE]
