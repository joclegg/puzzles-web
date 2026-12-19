import type { DIRECTION } from '@/games/crossword/engine/crossword.constants'

export interface Change {
  cell: number
  from: string
  to: string
}

export interface Coord {
  row: number
  column: number
}

export interface CrosswordGame {
  puzzle: Puzzle
  entries: string[]
  changes: Change[]
  undone: Change[]
  selected: number
  direction: Direction
  skipFilledCells: boolean
  hints: number
  mistakes: number
  showMistakes: boolean
  jumpedFrom: Cursor | null
}

export interface CrosswordHint {
  cell: number
  letter: string
  message: string
}

export type Direction = (typeof DIRECTION)[keyof typeof DIRECTION]

export interface Puzzle {
  size: number
  isHex: boolean
  solution: string[]
  isWhite: boolean[]
  numbers: Map<number, number>
  words: Word[]
  directions: Direction[]
  next: number[][]
  previous: number[][]
  coords: Coord[]
}

export interface Word {
  number: number
  direction: Direction
  cells: number[]
  answer: string
}

interface Cursor {
  cell: number
  direction: Direction
}
