import {
  createRandom,
  randomItem,
  shuffled,
} from '@/shared/lib/random.functions'
import type { Random } from '@/shared/lib/random.types'
import {
  DOT,
  HEX_DIMENSIONS,
  RED_CHANCE,
} from '@/games/sightlines/engine/sightlines.constants'
import type { Grid, Puzzle } from '@/games/sightlines/engine/sightlines.types'
import {
  dotAt,
  ray,
  seen,
  seenAll,
  withDot,
  directionsOf,
} from '@/games/sightlines/engine/sightlinesGrid.functions'
import { givensOf } from '@/games/sightlines/engine/sightlinesPuzzle.functions'
import { solveLogically } from '@/games/sightlines/engine/sightlinesSolver.functions'

export function generatePuzzle({
  size,
  seed,
}: {
  size: number
  seed: bigint
}): Puzzle {
  const random = createRandom(seed)
  const dimensions = HEX_DIMENSIONS[size]
  const hex = dimensions !== undefined
  const solution = makeSolution({
    columns: dimensions?.columns ?? size,
    rows: dimensions?.rows ?? size,
    hex,
    random,
  })
  const cells = Array.from({ length: solution.dots.length }, (_, i) => i)
  let numbers = new Map(
    cells
      .filter((cell) => dotAt({ grid: solution, cell }) === DOT.BLUE)
      .map((cell) => [cell, seenAll({ grid: solution, cell })]),
  )
  let walls = new Set(
    cells.filter((cell) => dotAt({ grid: solution, cell }) === DOT.RED),
  )
  for (const cell of shuffled({ items: cells, random })) {
    const fewerNumbers = new Map(numbers)
    fewerNumbers.delete(cell)
    const fewerWalls = new Set(walls)
    fewerWalls.delete(cell)
    const candidate = { solution, numbers: fewerNumbers, walls: fewerWalls }
    const solved = solveLogically({
      start: givensOf(candidate),
      numbers: fewerNumbers,
    })
    if (solved?.dots === solution.dots) {
      numbers = fewerNumbers
      walls = fewerWalls
    }
  }
  return { solution, numbers, walls }
}

function makeSolution({
  columns,
  rows,
  hex,
  random,
}: {
  columns: number
  rows: number
  hex: boolean
  random: Random
}) {
  let grid: Grid = {
    size: columns,
    hex,
    dots: Array.from({ length: columns * rows }, () =>
      random.nextDouble() < RED_CHANCE ? DOT.RED : DOT.BLUE,
    ).join(''),
  }
  for (;;) {
    const blues = [...grid.dots].flatMap((dot, cell) =>
      dot === DOT.BLUE ? [cell] : [],
    )
    const lonely = blues.find((cell) => seenAll({ grid, cell }) === 0)
    if (lonely !== undefined) {
      grid = withDot({ grid, cell: lonely, dot: DOT.RED })
      continue
    }
    const crowded = blues.find((cell) => seenAll({ grid, cell }) > columns)
    if (crowded === undefined) {
      return grid
    }
    const current = grid
    const inView = directionsOf(current).flatMap((direction) =>
      ray({ grid: current, cell: crowded, direction }).slice(
        0,
        seen({ grid: current, cell: crowded, direction }),
      ),
    )
    grid = withDot({
      grid,
      cell: randomItem({ items: inView, random }),
      dot: DOT.RED,
    })
  }
}
