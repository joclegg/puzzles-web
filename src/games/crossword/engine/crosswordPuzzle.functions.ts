import {
  BLOCK,
  DIRECTION,
  DIRECTION_NAME,
  HEX_DIRECTION_NAME,
  HEX_MIN_WORD,
  HEX_PREFIX,
  SQUARE_MIN_WORD,
} from '@/games/crossword/engine/crossword.constants'
import type {
  Coord,
  Direction,
  Puzzle,
  Word,
} from '@/games/crossword/engine/crossword.types'

export function clueLabel({
  clues,
  word,
}: {
  clues: Map<string, string>
  word: Word
}): string {
  const clue = clues.get(word.answer) ?? ''
  return `${clue} (${word.cells.length})`.trim()
}

export function createPuzzle({
  size,
  solution,
  isHex = false,
}: {
  size: number
  solution: string[]
  isHex?: boolean
}): Puzzle {
  const geometry = isHex ? hexGeometry(size) : squareGeometry(size)
  const directions: Direction[] = isHex
    ? [DIRECTION.ACROSS, DIRECTION.DOWN, DIRECTION.DOWN_LEFT]
    : [DIRECTION.ACROSS, DIRECTION.DOWN]
  const minLength = isHex ? HEX_MIN_WORD : SQUARE_MIN_WORD
  const isWhite = solution.map((letter) => letter !== BLOCK)
  const numbers = new Map<number, number>()
  const byDirection = directions.map((): Word[] => [])
  for (const [cell, white] of isWhite.entries()) {
    if (!white) {
      continue
    }
    const starts = directions.filter((direction) => {
      const before = geometry.previous[direction][cell]
      if (before !== -1 && isWhite[before]) {
        return false
      }
      return (
        run({ next: geometry.next[direction], isWhite, start: cell }).length >=
        minLength
      )
    })
    if (starts.length === 0) {
      continue
    }
    const number = numbers.size + 1
    numbers.set(cell, number)
    for (const direction of starts) {
      const cells = run({
        next: geometry.next[direction],
        isWhite,
        start: cell,
      })
      byDirection[direction].push({
        number,
        direction,
        cells,
        answer: cells.map((it) => solution[it]).join(''),
      })
    }
  }
  return {
    size,
    isHex,
    solution,
    isWhite,
    numbers,
    words: byDirection.flat(),
    directions,
    ...geometry,
  }
}

export function decodePuzzle(text: string): Puzzle {
  const [size, solution] = text.split(';')
  const isHex = size.startsWith(HEX_PREFIX)
  return createPuzzle({
    size: Number(isHex ? size.slice(HEX_PREFIX.length) : size),
    solution: [...solution],
    isHex,
  })
}

export function directionName({
  puzzle,
  direction,
}: {
  puzzle: Puzzle
  direction: Direction
}): string {
  return (puzzle.isHex ? HEX_DIRECTION_NAME : DIRECTION_NAME)[direction]
}

export function hexCells(radius: number): { q: number; r: number }[] {
  const cells: { q: number; r: number }[] = []
  for (let r = -radius; r <= radius; r += 1) {
    for (
      let q = Math.max(-radius, -radius - r);
      q <= Math.min(radius, radius - r);
      q += 1
    ) {
      cells.push({ q, r })
    }
  }
  return cells
}

export function parseClues(text: string): Map<string, string> {
  return new Map(
    text
      .split('\n')
      .map((line) => line.trim())
      .filter((line) => line.includes(';'))
      .map((line) => {
        const split = line.indexOf(';')
        return [line.slice(0, split), line.slice(split + 1)]
      }),
  )
}

function hexGeometry(radius: number): {
  next: number[][]
  previous: number[][]
  coords: Coord[]
} {
  const cells = hexCells(radius)
  const index = new Map(cells.map(({ q, r }, cell) => [`${q},${r}`, cell]))
  const steps = [
    [1, 0],
    [0, 1],
    [-1, 1],
  ]
  function at({ q, r }: { q: number; r: number }): number {
    return index.get(`${q},${r}`) ?? -1
  }
  return {
    next: steps.map(([dq, dr]) =>
      cells.map(({ q, r }) => at({ q: q + dq, r: r + dr })),
    ),
    previous: steps.map(([dq, dr]) =>
      cells.map(({ q, r }) => at({ q: q - dq, r: r - dr })),
    ),
    coords: cells.map(({ q, r }) => ({
      row: r + radius,
      column: 2 * q + r + 2 * radius,
    })),
  }
}

function run({
  next,
  isWhite,
  start,
}: {
  next: number[]
  isWhite: boolean[]
  start: number
}): number[] {
  const cells: number[] = []
  for (let cell = start; cell !== -1 && isWhite[cell]; cell = next[cell]) {
    cells.push(cell)
  }
  return cells
}

function squareGeometry(size: number): {
  next: number[][]
  previous: number[][]
  coords: Coord[]
} {
  const cells = Array.from({ length: size * size }, (_, cell) => ({
    row: Math.floor(cell / size),
    column: cell % size,
  }))
  function at({ row, column }: Coord): number {
    return row < 0 || row >= size || column < 0 || column >= size
      ? -1
      : row * size + column
  }
  return {
    next: [
      cells.map(({ row, column }) => at({ row, column: column + 1 })),
      cells.map(({ row, column }) => at({ row: row + 1, column })),
    ],
    previous: [
      cells.map(({ row, column }) => at({ row, column: column - 1 })),
      cells.map(({ row, column }) => at({ row: row - 1, column })),
    ],
    coords: cells,
  }
}
