import type { Board } from '@/games/mines/engine/mines.types'
import {
  mineCount,
  neighbours,
  openFrom,
} from '@/games/mines/engine/minesBoard.functions'

export function deductionRounds({
  board,
  opened,
}: {
  board: Board
  opened: boolean[]
}): { safe: number[]; mines: number[] }[] {
  const none: boolean[] = board.mines.map(() => false)
  let open = [...opened]
  const known = [...none]
  const rounds: { safe: number[]; mines: number[] }[] = []
  for (;;) {
    const found = deduce({ board, opened: open, known })
    if (found.safe.length === 0 && found.mines.length === 0) {
      return rounds
    }
    rounds.push(found)
    for (const cell of found.mines) {
      known[cell] = true
    }
    for (const cell of found.safe) {
      open = openFrom({ board, opened: open, flagged: none, cell })
    }
  }
}

export function solves(board: Board): boolean {
  const none: boolean[] = board.mines.map(() => false)
  const opened = openFrom({
    board,
    opened: none,
    flagged: none,
    cell: board.start,
  })
  const rounds = deductionRounds({ board, opened })
  const final = rounds.reduce(
    (open, round) =>
      round.safe.reduce(
        (current, cell) =>
          openFrom({ board, opened: current, flagged: none, cell }),
        open,
      ),
    opened,
  )
  return board.mines.every((mine, cell) => mine || final[cell])
}

function deduce({
  board,
  opened,
  known,
}: {
  board: Board
  opened: boolean[]
  known: boolean[]
}): { safe: number[]; mines: number[] } {
  const safe = new Set<number>()
  const mines = new Set<number>()
  const constraints = new Map<number, { cells: number[]; mines: number }>()
  opened.forEach((isOpen, cell) => {
    if (!isOpen) {
      return
    }
    const around = neighbours({ ...board, cell })
    const unknown = around.filter((it) => !opened[it] && !known[it])
    if (unknown.length === 0) {
      return
    }
    const left =
      mineCount({ board, cell }) - around.filter((it) => known[it]).length
    constraints.set(cell, { cells: unknown, mines: left })
  })
  for (const { cells, mines: left } of constraints.values()) {
    if (left === 0) {
      cells.forEach((it) => safe.add(it))
    } else if (left === cells.length) {
      cells.forEach((it) => mines.add(it))
    }
  }
  for (const [cell, outer] of constraints) {
    const inside = new Set(outer.cells)
    for (const other of nearby({ board, cell })) {
      const inner = constraints.get(other)
      if (
        inner === undefined ||
        inner.cells.length >= outer.cells.length ||
        !inner.cells.every((it) => inside.has(it))
      ) {
        continue
      }
      const rest = outer.cells.filter((it) => !inner.cells.includes(it))
      const left = outer.mines - inner.mines
      if (left === 0) {
        rest.forEach((it) => safe.add(it))
      } else if (left === rest.length) {
        rest.forEach((it) => mines.add(it))
      }
    }
  }
  const unknown = board.mines.flatMap((_, cell) =>
    !opened[cell] && !known[cell] ? [cell] : [],
  )
  const total = board.mines.filter(Boolean).length
  const left = total - known.filter(Boolean).length
  if (unknown.length > 0 && left === 0) {
    unknown.forEach((it) => safe.add(it))
  } else if (unknown.length > 0 && left === unknown.length) {
    unknown.forEach((it) => mines.add(it))
  }
  return {
    safe: [...safe].sort((a, b) => a - b),
    mines: [...mines].sort((a, b) => a - b),
  }
}

function nearby({ board, cell }: { board: Board; cell: number }): number[] {
  if (!board.hex) {
    return squareNearby({ board, cell })
  }
  const result = new Set<number>()
  for (const next of neighbours({ ...board, cell })) {
    result.add(next)
    for (const far of neighbours({ ...board, cell: next })) {
      result.add(far)
    }
  }
  result.delete(cell)
  return [...result]
}

function squareNearby({ board, cell }: { board: Board; cell: number }) {
  const row = Math.floor(cell / board.columns)
  const column = cell % board.columns
  const result: number[] = []
  for (let dr = -2; dr <= 2; dr++) {
    for (let dc = -2; dc <= 2; dc++) {
      const r = row + dr
      const c = column + dc
      if (
        (dr !== 0 || dc !== 0) &&
        r >= 0 &&
        r < board.rows &&
        c >= 0 &&
        c < board.columns
      ) {
        result.push(r * board.columns + c)
      }
    }
  }
  return result
}
