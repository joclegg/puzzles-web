import { HEX_DIRECTIONS, UNKNOWN } from '@/app/HexBoard/HexBoard.constants'
import {
  dig,
  hexagon,
  hexShape,
  ray,
  solutions,
} from '@/app/HexBoard/HexBoard.functions'
import type { Constraint, HexShape } from '@/app/HexBoard/HexBoard.types'
import {
  createRandom,
  newSeed,
  randomItem,
} from '@/shared/lib/random.functions'

export const BLUE = 1
export const RED = 2

export const SIGHTLINES_SHAPE: HexShape = hexShape(hexagon(3))

export interface SightlinesPuzzle {
  solution: number[]
  numbers: Map<number, number>
  walls: Set<number>
}

const rays = (cell: number) =>
  HEX_DIRECTIONS.map((direction) => ray(SIGHTLINES_SHAPE, cell, direction))

export function seenFrom(values: readonly number[], cell: number) {
  return rays(cell).reduce((sum, cells) => {
    const end = cells.findIndex((it) => values[it] !== BLUE)
    return sum + (end === -1 ? cells.length : end)
  }, 0)
}

function numberConstraint(cell: number, count: number): Constraint {
  const all = rays(cell)
  return {
    cells: [cell, ...all.flat()],
    ok: (values) => {
      let low = 0
      let high = 0
      for (const cells of all) {
        const lowEnd = cells.findIndex((it) => values[it] !== BLUE)
        low += lowEnd === -1 ? cells.length : lowEnd
        const highEnd = cells.findIndex((it) => values[it] === RED)
        high += highEnd === -1 ? cells.length : highEnd
      }
      return low <= count && count <= high
    },
  }
}

export function givens(puzzle: SightlinesPuzzle): number[] {
  return SIGHTLINES_SHAPE.cells.map((_, cell) =>
    puzzle.numbers.has(cell) ? BLUE : puzzle.walls.has(cell) ? RED : UNKNOWN,
  )
}

export function generateSightlines(): SightlinesPuzzle {
  const random = createRandom(newSeed())
  const size = SIGHTLINES_SHAPE.cells.length
  const solution = Array.from({ length: size }, () =>
    random.nextDouble() < 0.3 ? RED : BLUE,
  )
  for (;;) {
    const blues = solution.flatMap((value, cell) =>
      value === BLUE ? [cell] : [],
    )
    const lonely = blues.find((cell) => seenFrom(solution, cell) === 0)
    if (lonely !== undefined) {
      solution[lonely] = RED
      continue
    }
    const crowded = blues.find((cell) => seenFrom(solution, cell) > 7)
    if (crowded === undefined) {
      break
    }
    const inView = rays(crowded).flatMap((cells) => {
      const end = cells.findIndex((it) => solution[it] !== BLUE)
      return end === -1 ? cells : cells.slice(0, end)
    })
    solution[randomItem({ items: inView, random })] = RED
  }
  const kept = dig({
    items: solution.map((_, cell) => cell),
    random,
    unique: (kept) => {
      const start = solution.map((value, cell) =>
        kept.has(cell) ? value : UNKNOWN,
      )
      const constraints = [...kept]
        .filter((cell) => solution[cell] === BLUE)
        .map((cell) => numberConstraint(cell, seenFrom(solution, cell)))
      return (
        solutions({ size, domain: [BLUE, RED], constraints, start, limit: 2 })
          .length === 1
      )
    },
  })
  return {
    solution,
    numbers: new Map(
      [...kept]
        .filter((cell) => solution[cell] === BLUE)
        .map((cell) => [cell, seenFrom(solution, cell)]),
    ),
    walls: new Set([...kept].filter((cell) => solution[cell] === RED)),
  }
}
