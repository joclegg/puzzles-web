import { UNKNOWN } from '@/app/HexBoard/HexBoard.constants'
import {
  cellAt,
  dig,
  distinct,
  block,
  hexShape,
  lines,
  neighbours,
  pixel,
  solutions,
  solvesLogically,
  step,
} from '@/app/HexBoard/HexBoard.functions'
import type { Constraint, HexShape } from '@/app/HexBoard/HexBoard.types'
import { createRandom, newSeed } from '@/shared/lib/random.functions'

export const KAKURO_SHAPE: HexShape = hexShape(block(8, 13))

export const IS_WHITE: boolean[] = whiteCells()

function whiteCells(): boolean[] {
  const white = KAKURO_SHAPE.cells.map(
    (_, cell) => neighbours(KAKURO_SHAPE, cell).length === 6,
  )
  for (;;) {
    const runs = lines(KAKURO_SHAPE, (cell) => white[cell]).map(
      (line) => line.cells,
    )
    const bad = runs.find((cells) => cells.length === 1 || cells.length > 9)
    if (!bad) {
      return white
    }
    white[bad.length === 1 ? bad[0] : bad[Math.floor(bad.length / 2)]] = false
  }
}

export interface Run {
  cells: number[]
  clueCell: number
  dx: number
  dy: number
}

export const RUNS: Run[] = lines(KAKURO_SHAPE, (cell) => IS_WHITE[cell]).map(
  ({ axis, cells }) => {
    const { x, y } = pixel(axis)
    const length = Math.hypot(x, y)
    return {
      cells,
      clueCell: cellAt(
        KAKURO_SHAPE,
        step(KAKURO_SHAPE.cells[cells[0]], axis, -1),
      )!,
      dx: (x / length) * 0.55,
      dy: (y / length) * 0.55,
    }
  },
)

const DOMAIN = [1, 2, 3, 4, 5, 6, 7, 8, 9]

function runConstraint(cells: number[], sum: number | null): Constraint {
  return {
    cells,
    ok: (values) => {
      if (!distinct(values, cells)) {
        return false
      }
      if (sum === null) {
        return true
      }
      let total = 0
      let missing = 0
      for (const cell of cells) {
        if (values[cell] === UNKNOWN) {
          missing++
        } else {
          total += values[cell]
        }
      }
      const low = (missing * (missing + 1)) / 2
      const high = missing * 9 - (missing * (missing - 1)) / 2
      return total + low <= sum && total + high >= sum
    },
  }
}

export interface KakuroPuzzle {
  solution: number[]
  givens: number[]
  sums: number[]
}

export function clashes(values: readonly number[]) {
  const result = new Set<number>()
  for (const { cells } of RUNS) {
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

export function generateKakuro(): KakuroPuzzle {
  const random = createRandom(newSeed())
  const size = KAKURO_SHAPE.cells.length
  const blank = Array.from({ length: size }, () => UNKNOWN)
  const whites = blank.flatMap((_, cell) => (IS_WHITE[cell] ? [cell] : []))
  const [filled] = solutions({
    size,
    domain: DOMAIN,
    constraints: RUNS.map((run) => runConstraint(run.cells, null)),
    start: blank.map((_, cell) => (IS_WHITE[cell] ? UNKNOWN : -1)),
    limit: 1,
    random,
  })
  const solution = filled.map((value) => Math.max(value, UNKNOWN))
  const sums = RUNS.map((run) =>
    run.cells.reduce((sum, cell) => sum + solution[cell], 0),
  )
  const constraints = RUNS.map((run, i) => runConstraint(run.cells, sums[i]))
  const kept = dig({
    items: whites,
    random,
    unique: (kept) =>
      solvesLogically({
        size,
        domain: DOMAIN,
        constraints,
        start: solution.map((value, cell) =>
          !IS_WHITE[cell] ? -1 : kept.has(cell) ? value : UNKNOWN,
        ),
      }),
  })
  return {
    solution,
    givens: solution.map((value, cell) => (kept.has(cell) ? value : UNKNOWN)),
    sums,
  }
}
