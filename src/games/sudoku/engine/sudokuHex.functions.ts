import { createRandom, shuffled } from '@/shared/lib/random.functions'
import type { Random } from '@/shared/lib/random.types'
import {
  GAME_MODE,
  HEX_ADJACENT,
  HEX_CAGE_SIZE,
  HEX_EXTRA_GIVENS,
  HEX_FILL_BUDGET,
  HEX_GRID,
} from '@/games/sudoku/engine/sudoku.constants'
import { countSolutions } from '@/games/sudoku/engine/sudokuSolver.functions'
import {
  bitCount,
  createPuzzle,
  digitBit,
  singleDigit,
} from '@/games/sudoku/engine/sudokuPuzzle.functions'
import type {
  Difficulty,
  GameMode,
  Puzzle,
} from '@/games/sudoku/engine/sudoku.types'

export function generateHexPuzzle({
  seed,
  difficulty,
}: {
  seed: bigint
  difficulty: Difficulty
}): Puzzle {
  const random = createRandom(seed)
  const solution = fillHex(random)
  const givens = [...solution]
  for (const cell of shuffled({
    items: solution.map((_, index) => index),
    random,
  })) {
    givens[cell] = 0
    if (!solvesBySingles(givens)) {
      givens[cell] = solution[cell]
    }
  }
  const empty = givens.flatMap((value, cell) => (value === 0 ? [cell] : []))
  for (const cell of shuffled({ items: empty, random }).slice(
    0,
    HEX_EXTRA_GIVENS[difficulty],
  )) {
    givens[cell] = solution[cell]
  }
  return createPuzzle({ givens, solution })
}

export function generateKillerHexPuzzle({
  seed,
  difficulty,
}: {
  seed: bigint
  difficulty: Difficulty
}): Puzzle {
  const random = createRandom(seed)
  const solution = fillHex(random)
  const cells = solution.map((_, index) => index)
  const cageOf = cells.map(() => -1)
  const groups: number[][] = []
  for (const start of shuffled({ items: cells, random })) {
    if (cageOf[start] !== -1) {
      continue
    }
    const group = [start]
    cageOf[start] = groups.length
    while (group.length < HEX_CAGE_SIZE[difficulty]) {
      const options = [...new Set(group.flatMap((cell) => HEX_ADJACENT[cell]))]
        .filter(
          (cell) =>
            cageOf[cell] === -1 &&
            group.every((member) => solution[member] !== solution[cell]),
        )
        .toSorted((a, b) => a - b)
      if (options.length === 0) {
        break
      }
      const pick = options[random.nextIntBelow(options.length)]
      group.push(pick)
      cageOf[pick] = groups.length
    }
    groups.push(group)
  }
  const cages = groups.map((group) => ({
    cells: group.toSorted((a, b) => a - b),
    sum: group.reduce((total, cell) => total + solution[cell], 0),
  }))
  const givens = cells.map(() => 0)
  for (const cell of shuffled({ items: cells, random })) {
    if (countSolutions({ givens, cages }) === 1) {
      break
    }
    givens[cell] = solution[cell]
  }
  return createPuzzle({ givens, solution, cages })
}

export function hexPuzzle({
  mode,
  difficulty,
  seed,
}: {
  mode: GameMode
  difficulty: Difficulty
  seed: bigint
}): Puzzle | null {
  if (mode === GAME_MODE.HEX) {
    return generateHexPuzzle({ seed, difficulty })
  }
  if (mode === GAME_MODE.KILLER_HEX) {
    return generateKillerHexPuzzle({ seed, difficulty })
  }
  return null
}

export function solvesBySingles(givens: readonly number[]): boolean {
  const values = [...givens]
  let progress = true
  while (progress) {
    progress = false
    for (let cell = 0; cell < values.length; cell++) {
      if (values[cell] !== 0) {
        continue
      }
      const mask = candidatesOf({ values, cell })
      if (bitCount(mask) === 1) {
        values[cell] = singleDigit(mask)
        progress = true
      }
    }
    for (const house of HEX_GRID.houses) {
      for (let digit = 1; digit <= HEX_GRID.size; digit++) {
        if (house.some((cell) => values[cell] === digit)) {
          continue
        }
        const spots = house.filter(
          (cell) =>
            values[cell] === 0 &&
            (candidatesOf({ values, cell }) & digitBit(digit)) !== 0,
        )
        if (spots.length === 1 && house.length === HEX_GRID.size) {
          values[spots[0]] = digit
          progress = true
        }
      }
    }
  }
  return values.every((value) => value !== 0)
}

function candidatesOf({
  values,
  cell,
}: {
  values: readonly number[]
  cell: number
}): number {
  let mask = HEX_GRID.allDigits
  for (const peer of HEX_GRID.peers[cell]) {
    mask &= ~digitBit(values[peer])
  }
  return mask
}

function fillFrom({
  values,
  cell,
  random,
  budget,
}: {
  values: number[]
  cell: number
  random: Random
  budget: { left: number }
}): boolean {
  if (cell === values.length) {
    return true
  }
  const mask = candidatesOf({ values, cell })
  for (const digit of shuffled({
    items: [1, 2, 3, 4, 5, 6, 7],
    random,
  })) {
    if ((mask & digitBit(digit)) === 0) {
      continue
    }
    if (budget.left <= 0) {
      return false
    }
    budget.left--
    values[cell] = digit
    if (fillFrom({ values, cell: cell + 1, random, budget })) {
      return true
    }
    values[cell] = 0
  }
  return false
}

function fillHex(random: Random): number[] {
  for (;;) {
    const values = Array.from({ length: HEX_GRID.cells }, () => 0)
    const budget = { left: HEX_FILL_BUDGET }
    if (fillFrom({ values, cell: 0, random, budget })) {
      return values
    }
  }
}
