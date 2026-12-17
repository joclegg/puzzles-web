import { UNKNOWN } from '@/app/HexBoard/HexBoard.constants'
import {
  dig,
  hexagon,
  hexShape,
  lines,
  solutions,
  solvesLogically,
} from '@/app/HexBoard/HexBoard.functions'
import type { Constraint, HexShape } from '@/app/HexBoard/HexBoard.types'
import { createRandom, newSeed } from '@/shared/lib/random.functions'

export const TONE_RED = 1
export const TONE_BLUE = 2
export const TONE_YELLOW = 3

const TONES = [TONE_RED, TONE_BLUE, TONE_YELLOW]

export const TWO_TONE_SHAPE: HexShape = hexShape(hexagon(3))

const CONSTRAINTS: Constraint[] = lines(TWO_TONE_SHAPE).map(
  ({ cells }) => {
    const cap = Math.ceil(cells.length / 3)
    const floor = Math.floor(cells.length / 3)
    return {
      cells,
      ok: (values) => {
        const counts = [0, 0, 0, 0]
        for (let i = 0; i < cells.length; i++) {
          const value = values[cells[i]]
          counts[value]++
          if (
            value !== UNKNOWN &&
            i >= 2 &&
            values[cells[i - 1]] === value &&
            values[cells[i - 2]] === value
          ) {
            return false
          }
        }
        const short = TONES.reduce(
          (sum, tone) => sum + Math.max(0, floor - counts[tone]),
          0,
        )
        return (
          TONES.every((tone) => counts[tone] <= cap) && short <= counts[UNKNOWN]
        )
      },
    }
  },
)

export interface TwoTonePuzzle {
  solution: number[]
  givens: number[]
}

export function brokenCells(values: readonly number[]) {
  return new Set(
    CONSTRAINTS.filter((constraint) => !constraint.ok(values)).flatMap(
      (constraint) => constraint.cells,
    ),
  )
}

export function generateTwoTone(): TwoTonePuzzle {
  const random = createRandom(newSeed())
  const size = TWO_TONE_SHAPE.cells.length
  const empty = Array.from({ length: size }, () => UNKNOWN)
  const domain = TONES
  const [solution] = solutions({
    size,
    domain,
    constraints: CONSTRAINTS,
    start: empty,
    limit: 1,
    random,
  })
  const kept = dig({
    items: solution.map((_, cell) => cell),
    random,
    unique: (kept) =>
      solvesLogically({
        size,
        domain,
        constraints: CONSTRAINTS,
        start: solution.map((value, cell) =>
          kept.has(cell) ? value : UNKNOWN,
        ),
      }),
  })
  return {
    solution,
    givens: solution.map((value, cell) => (kept.has(cell) ? value : UNKNOWN)),
  }
}
