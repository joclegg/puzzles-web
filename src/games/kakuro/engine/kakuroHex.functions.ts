import { createRandom, shuffled } from '@/shared/lib/random.functions'
import type { Random } from '@/shared/lib/random.types'
import {
  DIGITS,
  HEX_COLUMNS,
  HEX_DIRECTIONS,
  HEX_EXTRA_GIVENS,
  HEX_FILL_BUDGET,
  HEX_LAYOUT,
  HEX_STEPS,
} from '@/games/kakuro/engine/kakuro.constants'
import type { Run } from '@/games/kakuro/engine/kakuro.types'
import { createPuzzle } from '@/games/kakuro/engine/kakuroPuzzle.functions'

export function generateHexPuzzle({
  size,
  seed,
}: {
  size: number
  seed: bigint
}) {
  const random = createRandom(seed)
  const isWhite = [...HEX_LAYOUT].map((it) => it === '1')
  const runs = hexRuns({ size: HEX_COLUMNS, isWhite })
  const runsOf = runsByCell({ runs, cells: isWhite.length })
  const whites = isWhite.flatMap((white, cell) => (white ? [cell] : []))
  let solution: number[] | null = null
  while (solution === null) {
    solution = fill({
      values: isWhite.map(() => 0),
      index: 0,
      whites,
      runsOf,
      random,
      budget: { left: HEX_FILL_BUDGET },
    })
  }
  const filled = solution
  const sums = runs.map((run) =>
    run.cells.reduce((total, cell) => total + filled[cell], 0),
  )
  let givens = new Set(whites)
  for (const cell of shuffled({ items: whites, random })) {
    const fewer = new Set(givens)
    fewer.delete(cell)
    const start = isWhite.map((_, it) => (fewer.has(it) ? filled[it] : 0))
    if (
      solveHex({ start, whites, runs, sums, runsOf })?.join('') ===
      filled.join('')
    ) {
      givens = fewer
    }
  }
  const hidden = whites.filter((cell) => !givens.has(cell))
  for (const cell of shuffled({ items: hidden, random }).slice(
    0,
    HEX_EXTRA_GIVENS[size],
  )) {
    givens.add(cell)
  }
  return createPuzzle({
    size: HEX_COLUMNS,
    solution: filled,
    givens,
    hex: true,
  })
}

export function hexRuns({
  size,
  isWhite,
}: {
  size: number
  isWhite: boolean[]
}): Omit<Run, 'sum'>[] {
  const runs: Omit<Run, 'sum'>[] = []
  HEX_STEPS.forEach((step, index) => {
    for (let cell = 0; cell < isWhite.length; cell++) {
      const row = Math.floor(cell / size)
      const axial = (cell % size) - Math.floor(row / 2)
      const before = cellAt({
        size,
        count: isWhite.length,
        row: row - step.row,
        axial: axial - step.axial,
      })
      if (!isWhite[cell] || (before !== -1 && isWhite[before])) {
        continue
      }
      const cells: number[] = []
      let next = cell
      while (next !== -1 && isWhite[next]) {
        cells.push(next)
        next = cellAt({
          size,
          count: isWhite.length,
          row: row + cells.length * step.row,
          axial: axial + cells.length * step.axial,
        })
      }
      if (cells.length > 1) {
        runs.push({
          cells,
          isAcross: index === 0,
          direction: HEX_DIRECTIONS[index],
          clueCell: before,
        })
      }
    }
  })
  return runs
}

function cellAt({
  size,
  count,
  row,
  axial,
}: {
  size: number
  count: number
  row: number
  axial: number
}): number {
  const col = axial + Math.floor(row / 2)
  return row < 0 || row >= count / size || col < 0 || col >= size
    ? -1
    : row * size + col
}

function fill({
  values,
  index,
  whites,
  runsOf,
  random,
  budget,
}: {
  values: number[]
  index: number
  whites: number[]
  runsOf: number[][][]
  random: Random
  budget: { left: number }
}): number[] | null {
  budget.left--
  if (index === whites.length) {
    return values
  }
  const cell = whites[index]
  for (const digit of shuffled({ items: DIGITS, random })) {
    if (budget.left < 0) {
      return null
    }
    if (
      runsOf[cell].every((cells) => !cells.some((it) => values[it] === digit))
    ) {
      values[cell] = digit
      const filled = fill({
        values,
        index: index + 1,
        whites,
        runsOf,
        random,
        budget,
      })
      if (filled !== null) {
        return filled
      }
      values[cell] = 0
    }
  }
  return null
}

function fits({
  values,
  cells,
  sum,
  cell,
  digit,
}: {
  values: number[]
  cells: number[]
  sum: number
  cell: number
  digit: number
}): boolean {
  let total = digit
  const used = new Set([digit])
  let missing = 0
  for (const other of cells) {
    if (other === cell) {
      continue
    }
    if (values[other] === 0) {
      missing++
    } else if (used.has(values[other])) {
      return false
    } else {
      used.add(values[other])
      total += values[other]
    }
  }
  const free = DIGITS.filter((it) => !used.has(it))
  const low = free.slice(0, missing).reduce((a, b) => a + b, 0)
  const high = free.slice(free.length - missing).reduce((a, b) => a + b, 0)
  return total + low <= sum && total + (missing === 0 ? 0 : high) >= sum
}

function runsByCell({
  runs,
  cells,
}: {
  runs: Omit<Run, 'sum'>[]
  cells: number
}): number[][][] {
  const of: number[][][] = Array.from({ length: cells }, () => [])
  for (const run of runs) {
    for (const cell of run.cells) {
      of[cell].push(run.cells)
    }
  }
  return of
}

function solveHex({
  start,
  whites,
  runs,
  sums,
  runsOf,
}: {
  start: number[]
  whites: number[]
  runs: Omit<Run, 'sum'>[]
  sums: number[]
  runsOf: number[][][]
}): number[] | null {
  const sumOf = new Map(runs.map((run, index) => [run.cells, sums[index]]))
  const values = [...start]
  let progress = true
  while (progress) {
    progress = false
    for (const cell of whites) {
      if (values[cell] !== 0) {
        continue
      }
      const options = DIGITS.filter((digit) =>
        runsOf[cell].every((cells) =>
          fits({ values, cells, sum: sumOf.get(cells)!, cell, digit }),
        ),
      )
      if (options.length === 0) {
        return null
      }
      if (options.length === 1) {
        values[cell] = options[0]
        progress = true
      }
    }
  }
  return whites.every((cell) => values[cell] !== 0) ? values : null
}
