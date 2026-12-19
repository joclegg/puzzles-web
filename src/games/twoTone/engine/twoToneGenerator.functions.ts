import { createRandom, shuffled } from '@/shared/lib/random.functions'
import type { Random } from '@/shared/lib/random.types'
import {
  COLOURS,
  HEX_SHAPE,
  HEX_DIMENSIONS,
  RUN,
  TILE,
} from '@/games/twoTone/engine/twoTone.constants'
import { generateHexPuzzle } from '@/games/twoTone/engine/twoToneHex.functions'
import type { Grid, Line, Puzzle } from '@/games/twoTone/engine/twoTone.types'
import {
  countOf,
  emptyGrid,
  hasTwin,
  isRun,
  parseGrid,
  tilesOf,
  withTile,
} from '@/games/twoTone/engine/twoToneGrid.functions'
import { solveLogically } from '@/games/twoTone/engine/twoToneSolver.functions'

export function decodePuzzle(text: string): Puzzle {
  const [size, givens, solution] = text.split(';')
  const hex = size.endsWith(HEX_SHAPE)
  return {
    givens: parseGrid({ size: parseInt(size), text: givens, hex }),
    solution: parseGrid({ size: parseInt(size), text: solution, hex }),
  }
}

export function encodePuzzle(puzzle: Puzzle): string {
  const shape = puzzle.givens.hex ? HEX_SHAPE : ''
  return `${puzzle.givens.size}${shape};${puzzle.givens.tiles};${puzzle.solution.tiles}`
}

export function generatePuzzle({
  size,
  seed,
  legacy = false,
}: {
  size: number
  seed: bigint
  legacy?: boolean
}): Puzzle {
  if (size in HEX_DIMENSIONS) {
    return generateHexPuzzle({ size, seed })
  }
  const random = createRandom(seed)
  const solution = fill({ grid: emptyGrid(size), cell: 0, random, legacy })
  if (solution === null) {
    throw new Error(`No ${size} x ${size} grid could be filled`)
  }
  let givens = solution
  const cells = Array.from({ length: solution.tiles.length }, (_, i) => i)
  for (const cell of shuffled({ items: cells, random })) {
    const without = withTile({ grid: givens, cell, tile: TILE.EMPTY })
    if (solveLogically(without)?.tiles === solution.tiles) {
      givens = without
    }
  }
  return { givens, solution }
}

function arrangeable({
  reds,
  blues,
  last,
  streak,
}: {
  reds: number
  blues: number
  last: string | undefined
  streak: number
}): boolean {
  if (reds === 0 && blues === 0) {
    return true
  }
  return COLOURS.some((tile) => {
    const left = tile === TILE.RED ? reds : blues
    const run = tile === last ? streak + 1 : 1
    return (
      left > 0 &&
      run < RUN &&
      arrangeable({
        reds: tile === TILE.RED ? reds - 1 : reds,
        blues: tile === TILE.BLUE ? blues - 1 : blues,
        last: tile,
        streak: run,
      })
    )
  })
}

function canComplete({ tiles, size }: { tiles: string; size: number }) {
  const filled = tiles.indexOf(TILE.EMPTY)
  if (filled === -1) {
    return true
  }
  const prefix = tiles.slice(0, filled)
  const last = prefix.at(-1)
  const streak = last === undefined ? 0 : last === prefix.at(-2) ? 2 : 1
  return arrangeable({
    reds: size / 2 - countOf({ tiles: prefix, tile: TILE.RED }),
    blues: size / 2 - countOf({ tiles: prefix, tile: TILE.BLUE }),
    last,
    streak,
  })
}

function fill({
  grid,
  cell,
  random,
  legacy,
}: {
  grid: Grid
  cell: number
  random: Random
  legacy: boolean
}): Grid | null {
  if (cell === grid.tiles.length) {
    return grid
  }
  for (const tile of shuffled({ items: COLOURS, random })) {
    const next = withTile({ grid, cell, tile })
    if (fits({ grid: next, cell, legacy })) {
      const filled = fill({ grid: next, cell: cell + 1, random, legacy })
      if (filled !== null) {
        return filled
      }
    }
  }
  return null
}

function fits({
  grid,
  cell,
  legacy,
}: {
  grid: Grid
  cell: number
  legacy: boolean
}): boolean {
  const row: Line = { isRow: true, index: Math.floor(cell / grid.size) }
  const column: Line = { isRow: false, index: cell % grid.size }
  return [row, column].every((line) => {
    const tiles = tilesOf({ grid, line })
    for (let start = 0; start <= grid.size - RUN; start++) {
      if (isRun(tiles.slice(start, start + RUN))) {
        return false
      }
    }
    const balanced = COLOURS.every(
      (tile) => countOf({ tiles, tile }) <= grid.size / 2,
    )
    const unique = tiles.includes(TILE.EMPTY) || !hasTwin({ grid, line, tiles })
    return (
      balanced && unique && (legacy || canComplete({ tiles, size: grid.size }))
    )
  })
}
