import {
  HEX_SHAPE,
  RUN_DIRECTION,
} from '@/games/kakuro/engine/kakuro.constants'
import type {
  Puzzle,
  Run,
  RunDirection,
} from '@/games/kakuro/engine/kakuro.types'
import { hexRuns } from '@/games/kakuro/engine/kakuroHex.functions'

export function createPuzzle({
  size,
  solution,
  givens = new Set(),
  hex = false,
}: {
  size: number
  solution: number[]
  givens?: Set<number>
  hex?: boolean
}): Puzzle {
  const isWhite = solution.map((digit) => digit !== 0)
  const runs = hex
    ? hexRuns({ size, isWhite }).map((run) => ({
        ...run,
        sum: run.cells.reduce((total, cell) => total + solution[cell], 0),
      }))
    : findRuns({ size, solution, isWhite })
  const runsOf = new Map<number, Run[]>()
  for (const run of runs) {
    for (const cell of run.cells) {
      runsOf.set(cell, [...(runsOf.get(cell) ?? []), run])
    }
  }
  return {
    size,
    solution,
    givens,
    isWhite,
    ...(hex ? { hex } : {}),
    runs,
    runsOf,
    acrossClues: cluesOf({ runs, direction: RUN_DIRECTION.ACROSS }),
    downClues: cluesOf({
      runs,
      direction: hex ? RUN_DIRECTION.DOWN_RIGHT : RUN_DIRECTION.DOWN,
    }),
    slantClues: cluesOf({ runs, direction: RUN_DIRECTION.DOWN_LEFT }),
  }
}

export function decodePuzzle(text: string): Puzzle {
  const [size, solution, givens] = text.split(';')
  return createPuzzle({
    size: parseInt(size),
    hex: size.endsWith(HEX_SHAPE),
    solution: [...solution].map(Number),
    givens: new Set(
      givens
        .split(',')
        .filter((it) => it.length > 0)
        .map(Number),
    ),
  })
}

export function encodePuzzle(puzzle: Puzzle): string {
  const givens = [...puzzle.givens].sort((a, b) => a - b).join(',')
  const shape = puzzle.hex ? HEX_SHAPE : ''
  return `${puzzle.size}${shape};${puzzle.solution.join('')};${givens}`
}

function cluesOf({
  runs,
  direction,
}: {
  runs: Run[]
  direction: RunDirection
}) {
  return new Map(
    runs
      .filter((run) => run.direction === direction)
      .map((run) => [run.clueCell, run.sum]),
  )
}

function findRuns({
  size,
  solution,
  isWhite,
}: {
  size: number
  solution: number[]
  isWhite: boolean[]
}): Run[] {
  return [true, false].flatMap((isAcross) =>
    Array.from({ length: size }, (_, line) => {
      const cells = Array.from({ length: size }, (_, position) =>
        isAcross ? line * size + position : position * size + line,
      )
      return segments({ cells, isWhite }).map((run) => ({
        cells: run,
        sum: run.reduce((total, cell) => total + solution[cell], 0),
        isAcross,
        direction: isAcross ? RUN_DIRECTION.ACROSS : RUN_DIRECTION.DOWN,
        clueCell: isAcross ? run[0] - 1 : run[0] - size,
      }))
    }).flat(),
  )
}

function segments({
  cells,
  isWhite,
}: {
  cells: number[]
  isWhite: boolean[]
}): number[][] {
  const found: number[][] = []
  let current: number[] = []
  for (const cell of [...cells, -1]) {
    if (cell >= 0 && isWhite[cell]) {
      current.push(cell)
    } else {
      if (current.length > 1) {
        found.push(current)
      }
      current = []
    }
  }
  return found
}
