import type { Board, Size } from '@/games/mines/engine/mines.types'
import { HEX_SHAPE, HEX_STEPS } from '@/games/mines/engine/mines.constants'
import { solves } from '@/games/mines/engine/minesSolver.functions'
import { shuffled } from '@/shared/lib/random.functions'
import type { Random } from '@/shared/lib/random.types'

export function decodeBoard(text: string): Board {
  const [columns, rows, start, mines = '', shape = ''] = text.split(' ')
  const cells = Number(columns) * Number(rows)
  const placed = new Set(
    mines
      .split('.')
      .filter((it) => it.length > 0)
      .map(Number),
  )
  return {
    columns: Number(columns),
    rows: Number(rows),
    start: Number(start),
    mines: Array.from({ length: cells }, (_, cell) => placed.has(cell)),
    ...(shape === HEX_SHAPE ? { hex: true } : {}),
  }
}

export function encodeBoard(board: Board): string {
  const mines = board.mines.flatMap((mine, cell) => (mine ? [cell] : []))
  return [
    board.columns,
    board.rows,
    board.start,
    mines.join('.'),
    ...(board.hex ? [HEX_SHAPE] : []),
  ].join(' ')
}

export function generateBoard({
  size,
  random,
}: {
  size: Size
  random: Random
}): Board {
  const cells = size.columns * size.rows
  const start = random.nextIntBelow(cells)
  const shape = {
    columns: size.columns,
    rows: size.rows,
    ...(size.hex ? { hex: true } : {}),
  }
  const clear = new Set([start, ...neighbours({ ...shape, cell: start })])
  const candidates = Array.from({ length: cells }, (_, cell) => cell).filter(
    (cell) => !clear.has(cell),
  )
  for (;;) {
    const placed = new Set(
      shuffled({ items: candidates, random }).slice(0, size.mines),
    )
    const board = {
      ...shape,
      start,
      mines: Array.from({ length: cells }, (_, cell) => placed.has(cell)),
    }
    if (solves(board)) {
      return board
    }
  }
}

export function mineCount({ board, cell }: { board: Board; cell: number }) {
  return neighbours({ ...board, cell }).filter((it) => board.mines[it]).length
}

export function neighbours({
  columns,
  rows,
  cell,
  hex = false,
}: {
  columns: number
  rows: number
  cell: number
  hex?: boolean
}): number[] {
  const row = Math.floor(cell / columns)
  const column = cell % columns
  const result: number[] = []
  if (hex) {
    const shift = row % 2
    for (const [dr, dc] of HEX_STEPS) {
      const r = row + dr
      const c = column + dc + (dr === 0 ? 0 : shift)
      if (r >= 0 && r < rows && c >= 0 && c < columns) {
        result.push(r * columns + c)
      }
    }
    return result
  }
  for (let dr = -1; dr <= 1; dr++) {
    for (let dc = -1; dc <= 1; dc++) {
      const r = row + dr
      const c = column + dc
      if (
        (dr !== 0 || dc !== 0) &&
        r >= 0 &&
        r < rows &&
        c >= 0 &&
        c < columns
      ) {
        result.push(r * columns + c)
      }
    }
  }
  return result
}

export function openFrom({
  board,
  opened,
  flagged,
  cell,
}: {
  board: Board
  opened: boolean[]
  flagged: boolean[]
  cell: number
}): boolean[] {
  const next = [...opened]
  const queue = [cell]
  while (queue.length > 0) {
    const current = queue.pop()!
    if (next[current] || flagged[current] || board.mines[current]) {
      continue
    }
    next[current] = true
    if (mineCount({ board, cell: current }) === 0) {
      queue.push(...neighbours({ ...board, cell: current }))
    }
  }
  return next
}
