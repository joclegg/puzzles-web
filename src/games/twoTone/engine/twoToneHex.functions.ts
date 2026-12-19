import { createRandom, shuffled } from '@/shared/lib/random.functions'
import type { Random } from '@/shared/lib/random.types'
import {
  HEX_COLOURS,
  HEX_DIMENSIONS,
  HEX_FILL_BUDGET,
  HEX_STEPS,
  RUN,
  TILE,
  WHY,
} from '@/games/twoTone/engine/twoTone.constants'
import type {
  Grid,
  Puzzle,
  RuledOut,
  Tile,
  Why,
} from '@/games/twoTone/engine/twoTone.types'

export function generateHexPuzzle({
  size,
  seed,
}: {
  size: number
  seed: bigint
}): Puzzle {
  const random = createRandom(seed)
  const { columns, rows } = HEX_DIMENSIONS[size]
  const empty: Grid = {
    size: columns,
    tiles: TILE.EMPTY.repeat(columns * rows),
    hex: true,
  }
  const lines = hexLines(empty)
  const linesOf = linesByCell({ lines, cells: empty.tiles.length })
  let tiles: string[] | null = null
  while (tiles === null) {
    tiles = fill({
      tiles: [...empty.tiles],
      cell: 0,
      linesOf,
      random,
      budget: { left: HEX_FILL_BUDGET },
    })
  }
  const solution = tiles.join('')
  let givens = solution
  const cells = Array.from({ length: solution.length }, (_, i) => i)
  for (const cell of shuffled({ items: cells, random })) {
    const without = givens.slice(0, cell) + TILE.EMPTY + givens.slice(cell + 1)
    if (solveHex({ tiles: without, linesOf }) === solution) {
      givens = without
    }
  }
  return {
    givens: { ...empty, tiles: givens },
    solution: { ...empty, tiles: solution },
  }
}

export function hexBroken(grid: Grid): Set<number> {
  return new Set(
    hexLines(grid)
      .filter((line) => !hexLineOk({ tiles: grid.tiles, line }))
      .flat(),
  )
}

export function hexLineOk({ tiles, line }: { tiles: string; line: number[] }) {
  const cap = Math.ceil(line.length / HEX_COLOURS.length)
  const floor = Math.floor(line.length / HEX_COLOURS.length)
  let empty = 0
  let short = 0
  for (const colour of HEX_COLOURS) {
    const count = line.filter((cell) => tiles[cell] === colour).length
    if (count > cap) {
      return false
    }
    short += Math.max(0, floor - count)
  }
  for (let i = 0; i < line.length; i++) {
    const tile = tiles[line[i]]
    if (tile === TILE.EMPTY) {
      empty++
    } else if (
      i >= RUN - 1 &&
      tiles[line[i - 1]] === tile &&
      tiles[line[i - 2]] === tile
    ) {
      return false
    }
  }
  return short <= empty
}

export function hexLines(grid: Grid): number[][] {
  const lines: number[][] = []
  for (const step of HEX_STEPS) {
    for (let cell = 0; cell < grid.tiles.length; cell++) {
      const row = Math.floor(cell / grid.size)
      const axial = (cell % grid.size) - Math.floor(row / 2)
      if (
        cellAt({ grid, row: row - step.row, axial: axial - step.axial }) !== -1
      ) {
        continue
      }
      const line: number[] = []
      let next = cell
      while (next !== -1) {
        line.push(next)
        next = cellAt({
          grid,
          row: row + line.length * step.row,
          axial: axial + line.length * step.axial,
        })
      }
      lines.push(line)
    }
  }
  return lines
}

export function hexNext(grid: Grid): { cell: number; tile: string } | null {
  const linesOf = linesByCell({
    lines: hexLines(grid),
    cells: grid.tiles.length,
  })
  for (let cell = 0; cell < grid.tiles.length; cell++) {
    if (grid.tiles[cell] !== TILE.EMPTY) {
      continue
    }
    const options = optionsAt({ tiles: grid.tiles, cell, linesOf })
    if (options.length === 1) {
      return { cell, tile: options[0] }
    }
  }
  return null
}

export function hexRuledOut({
  grid,
  cell,
  answer,
}: {
  grid: Grid
  cell: number
  answer: Tile
}): RuledOut[] {
  const linesOf = linesByCell({
    lines: hexLines(grid),
    cells: grid.tiles.length,
  })
  const result: RuledOut[] = []
  for (const colour of HEX_COLOURS) {
    if (colour === answer) {
      continue
    }
    const tiles =
      grid.tiles.slice(0, cell) + colour + grid.tiles.slice(cell + 1)
    const line = linesOf[cell].find((it) => !hexLineOk({ tiles, line: it }))
    if (line !== undefined) {
      result.push({
        tile: colour,
        why: whyOf({ tiles, line, cell, colour }),
        line,
      })
    }
  }
  return result
}

function cellAt({
  grid,
  row,
  axial,
}: {
  grid: Grid
  row: number
  axial: number
}): number {
  const col = axial + Math.floor(row / 2)
  const rows = grid.tiles.length / grid.size
  return row < 0 || row >= rows || col < 0 || col >= grid.size
    ? -1
    : row * grid.size + col
}

function fill({
  tiles,
  cell,
  linesOf,
  random,
  budget,
}: {
  tiles: string[]
  cell: number
  linesOf: number[][][]
  random: Random
  budget: { left: number }
}): string[] | null {
  budget.left--
  if (cell === tiles.length) {
    return tiles
  }
  for (const tile of shuffled({ items: HEX_COLOURS, random })) {
    if (budget.left < 0) {
      return null
    }
    tiles[cell] = tile
    const text = tiles.join('')
    if (
      fitsAt({ tiles: text, cell, linesOf }) &&
      linesOf[cell].every((line) =>
        line.every(
          (other) =>
            text[other] !== TILE.EMPTY ||
            optionsAt({ tiles: text, cell: other, linesOf }).length > 0,
        ),
      )
    ) {
      const filled = fill({ tiles, cell: cell + 1, linesOf, random, budget })
      if (filled !== null) {
        return filled
      }
    }
  }
  tiles[cell] = TILE.EMPTY
  return null
}

function fitsAt({
  tiles,
  cell,
  linesOf,
}: {
  tiles: string
  cell: number
  linesOf: number[][][]
}): boolean {
  return linesOf[cell].every((line) => hexLineOk({ tiles, line }))
}

function linesByCell({ lines, cells }: { lines: number[][]; cells: number }) {
  const of: number[][][] = Array.from({ length: cells }, () => [])
  for (const line of lines) {
    for (const cell of line) {
      of[cell].push(line)
    }
  }
  return of
}

function optionsAt({
  tiles,
  cell,
  linesOf,
}: {
  tiles: string
  cell: number
  linesOf: number[][][]
}): string[] {
  return HEX_COLOURS.filter((tile) => {
    const next = tiles.slice(0, cell) + tile + tiles.slice(cell + 1)
    return fitsAt({ tiles: next, cell, linesOf })
  })
}

function solveHex({
  tiles,
  linesOf,
}: {
  tiles: string
  linesOf: number[][][]
}): string | null {
  let current = tiles
  let progress = true
  while (progress) {
    progress = false
    for (let cell = 0; cell < current.length; cell++) {
      if (current[cell] !== TILE.EMPTY) {
        continue
      }
      const options = optionsAt({ tiles: current, cell, linesOf })
      if (options.length === 0) {
        return null
      }
      if (options.length === 1) {
        current = current.slice(0, cell) + options[0] + current.slice(cell + 1)
        progress = true
      }
    }
  }
  return current.includes(TILE.EMPTY) ? null : current
}

function whyOf({
  tiles,
  line,
  cell,
  colour,
}: {
  tiles: string
  line: number[]
  cell: number
  colour: Tile
}): Why {
  const at = line.indexOf(cell)
  for (
    let start = Math.max(0, at - RUN + 1);
    start <= Math.min(at, line.length - RUN);
    start++
  ) {
    if (line.slice(start, start + RUN).every((it) => tiles[it] === colour)) {
      return WHY.RUN
    }
  }
  const cap = Math.ceil(line.length / HEX_COLOURS.length)
  return line.filter((it) => tiles[it] === colour).length > cap
    ? WHY.MANY
    : WHY.ROOM
}
