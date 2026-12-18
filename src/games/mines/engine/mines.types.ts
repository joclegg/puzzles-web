import type {
  HINT_KIND,
  LEVEL,
  MOVE_KIND,
} from '@/games/mines/engine/mines.constants'

export interface Board {
  columns: number
  rows: number
  start: number
  mines: boolean[]
  hex?: boolean
}

export interface Hint {
  kind: HintKind
  cells: number[]
}

export type HintKind = (typeof HINT_KIND)[keyof typeof HINT_KIND]

export type Level = (typeof LEVEL)[keyof typeof LEVEL]

export interface MinesGame {
  board: Board
  opened: boolean[]
  flagged: boolean[]
  moves: Move[]
  exploded: number | null
  hint: Hint | null
}

export interface Move {
  kind: MoveKind
  cell: number
}

export type MoveKind = (typeof MOVE_KIND)[keyof typeof MOVE_KIND]

export interface Size {
  columns: number
  rows: number
  mines: number
  hex?: boolean
}
