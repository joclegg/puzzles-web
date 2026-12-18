import type {
  INPUT_MODE,
  MISTAKE_CHECK,
  RUN_DIRECTION,
} from '@/games/kakuro/engine/kakuro.constants'

export interface Change {
  cell: number
  fromValue: number
  fromNotes: number
  toValue: number
  toNotes: number
  clearedNotes: number[]
}

export type InputMode = (typeof INPUT_MODE)[keyof typeof INPUT_MODE]

export interface KakuroGame {
  puzzle: Puzzle
  values: number[]
  notes: number[]
  changes: Change[]
  selected: number | null
  notesMode: boolean
  inputMode: InputMode
  mistakeCheck: MistakeCheck
  activeDigit: number | null
  eraserActive: boolean
  mistakes: number
  rejected: number | null
  autoRemoveNotes: boolean
  undone: Change[]
  marked: Set<number>
  markActive: boolean
}

export interface KakuroHint {
  cell: number
  digit: number
  message: string
}

export type MistakeCheck = (typeof MISTAKE_CHECK)[keyof typeof MISTAKE_CHECK]

export interface Puzzle {
  size: number
  solution: number[]
  givens: Set<number>
  isWhite: boolean[]
  runs: Run[]
  runsOf: Map<number, Run[]>
  acrossClues: Map<number, number>
  downClues: Map<number, number>
  slantClues: Map<number, number>
  hex?: boolean
}

export interface Run {
  cells: number[]
  sum: number
  isAcross: boolean
  direction: RunDirection
  clueCell: number
}

export type RunDirection = (typeof RUN_DIRECTION)[keyof typeof RUN_DIRECTION]
