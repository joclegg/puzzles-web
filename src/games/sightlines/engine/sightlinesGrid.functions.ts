import {
  DIRECTIONS,
  DOT,
  HEX_DIRECTIONS,
} from '@/games/sightlines/engine/sightlines.constants'
import type {
  Direction,
  Dot,
  Grid,
} from '@/games/sightlines/engine/sightlines.types'

export function directionsOf(grid: Grid): readonly Direction[] {
  return grid.hex ? HEX_DIRECTIONS : DIRECTIONS
}

export function dotAt({ grid, cell }: { grid: Grid; cell: number }): Dot {
  return grid.dots[cell] as Dot
}

export function isFull(grid: Grid): boolean {
  return !grid.dots.includes(DOT.EMPTY)
}

export function parseGrid({
  size,
  text,
  hex = false,
}: {
  size: number
  text: string
  hex?: boolean
}): Grid {
  return { size, dots: text.replace(/\s/g, ''), hex }
}

export function ray({
  grid,
  cell,
  direction,
}: {
  grid: Grid
  cell: number
  direction: Direction
}): number[] {
  if (grid.hex) {
    return hexRay({ grid, cell, direction })
  }
  const cells: number[] = []
  let row = Math.floor(cell / grid.size) + direction.rowStep
  let col = (cell % grid.size) + direction.colStep
  while (row >= 0 && row < grid.size && col >= 0 && col < grid.size) {
    cells.push(row * grid.size + col)
    row += direction.rowStep
    col += direction.colStep
  }
  return cells
}

export function reach({
  grid,
  cell,
  direction,
}: {
  grid: Grid
  cell: number
  direction: Direction
}): number {
  return countWhile({
    cells: ray({ grid, cell, direction }),
    keep: (it) => grid.dots[it] !== DOT.RED,
  })
}

export function seen({
  grid,
  cell,
  direction,
}: {
  grid: Grid
  cell: number
  direction: Direction
}): number {
  return countWhile({
    cells: ray({ grid, cell, direction }),
    keep: (it) => grid.dots[it] === DOT.BLUE,
  })
}

export function seenAll({ grid, cell }: { grid: Grid; cell: number }) {
  return directionsOf(grid).reduce(
    (sum, direction) => sum + seen({ grid, cell, direction }),
    0,
  )
}

export function totalReach({ grid, cell }: { grid: Grid; cell: number }) {
  return directionsOf(grid).reduce(
    (sum, direction) => sum + reach({ grid, cell, direction }),
    0,
  )
}

export function withDot({
  grid,
  cell,
  dot,
}: {
  grid: Grid
  cell: number
  dot: Dot
}): Grid {
  return {
    ...grid,
    dots: grid.dots.slice(0, cell) + dot + grid.dots.slice(cell + 1),
  }
}

function countWhile({
  cells,
  keep,
}: {
  cells: number[]
  keep: (cell: number) => boolean
}): number {
  const stop = cells.findIndex((cell) => !keep(cell))
  return stop === -1 ? cells.length : stop
}

function hexRay({
  grid,
  cell,
  direction,
}: {
  grid: Grid
  cell: number
  direction: Direction
}): number[] {
  const rows = grid.dots.length / grid.size
  const cells: number[] = []
  let row = Math.floor(cell / grid.size)
  let axial = (cell % grid.size) - Math.floor(row / 2)
  for (;;) {
    row += direction.rowStep
    axial += direction.colStep
    const col = axial + Math.floor(row / 2)
    if (row < 0 || row >= rows || col < 0 || col >= grid.size) {
      return cells
    }
    cells.push(row * grid.size + col)
  }
}
