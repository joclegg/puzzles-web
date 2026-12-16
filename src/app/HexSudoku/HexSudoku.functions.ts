import { HEX_DIRECTIONS, UNKNOWN } from '@/app/HexBoard/HexBoard.constants'
import {
  cellAt,
  dig,
  distinct,
  hexShape,
  lines,
  solutions,
  step,
} from '@/app/HexBoard/HexBoard.functions'
import type { Constraint, Hex, HexShape } from '@/app/HexBoard/HexBoard.types'
import { createRandom, newSeed } from '@/shared/lib/random.functions'

const CENTRES: Hex[] = [
  { q: 0, r: 0 },
  { q: 2, r: 1 },
  { q: -1, r: 3 },
  { q: -3, r: 2 },
  { q: -2, r: -1 },
  { q: 1, r: -3 },
  { q: 3, r: -2 },
]

export const DIGITS = 7

export const SUDOKU_SHAPE: HexShape = hexShape(
  CENTRES.flatMap((centre) => [
    centre,
    ...HEX_DIRECTIONS.map((direction) => step(centre, direction)),
  ]),
)

export const FLOWER_OF: number[] = SUDOKU_SHAPE.cells.map((_, cell) =>
  Math.floor(cell / 7),
)

const GROUPS: number[][] = [
  ...CENTRES.map((centre) =>
    [centre, ...HEX_DIRECTIONS.map((direction) => step(centre, direction))].map(
      (hex) => cellAt(SUDOKU_SHAPE, hex)!,
    ),
  ),
  ...lines(SUDOKU_SHAPE).map((line) => line.cells),
]

const CONSTRAINTS: Constraint[] = GROUPS.map((cells) => ({
  cells,
  ok: (values) => distinct(values, cells),
}))

export function clashes(values: readonly number[]) {
  const result = new Set<number>()
  for (const cells of GROUPS) {
    for (const cell of cells) {
      if (
        values[cell] !== UNKNOWN &&
        cells.some((other) => other !== cell && values[other] === values[cell])
      ) {
        result.add(cell)
      }
    }
  }
  return result
}

export interface SudokuPuzzle {
  solution: number[]
  givens: number[]
}

export function generateSudoku(): SudokuPuzzle {
  const random = createRandom(newSeed())
  const size = SUDOKU_SHAPE.cells.length
  const domain = Array.from({ length: DIGITS }, (_, i) => i + 1)
  const [solution] = solutions({
    size,
    domain,
    constraints: CONSTRAINTS,
    start: Array.from({ length: size }, () => UNKNOWN),
    limit: 1,
    random,
  })
  const kept = dig({
    items: solution.map((_, cell) => cell),
    random,
    minimum: 24,
    unique: (kept) =>
      solutions({
        size,
        domain,
        constraints: CONSTRAINTS,
        start: solution.map((value, cell) =>
          kept.has(cell) ? value : UNKNOWN,
        ),
        limit: 2,
      }).length === 1,
  })
  return {
    solution,
    givens: solution.map((value, cell) => (kept.has(cell) ? value : UNKNOWN)),
  }
}
