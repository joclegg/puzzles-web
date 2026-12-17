import {
  hexagon,
  hexShape,
  neighbours,
} from '@/app/HexBoard/HexBoard.functions'
import type { HexShape } from '@/app/HexBoard/HexBoard.types'
import { createRandom, newSeed, shuffled } from '@/shared/lib/random.functions'

export const MINES_SHAPE: HexShape = hexShape(hexagon(5))

export const MINE_COUNT = 20

export interface MinesState {
  mines: Set<number> | null
  open: Set<number>
  flags: Set<number>
  lost: boolean
}

export function newMines(): MinesState {
  return { mines: null, open: new Set(), flags: new Set(), lost: false }
}

export function countAround(mines: ReadonlySet<number>, cell: number) {
  return neighbours(MINES_SHAPE, cell).filter((it) => mines.has(it)).length
}

export function openCell(state: MinesState, cell: number): MinesState {
  if (state.lost || state.flags.has(cell) || state.open.has(cell)) {
    return state
  }
  const mines = state.mines ?? placeMines(cell)
  if (mines.has(cell)) {
    return { ...state, mines, lost: true, open: new Set([...state.open, cell]) }
  }
  const open = new Set(state.open)
  const queue = [cell]
  while (queue.length > 0) {
    const current = queue.pop()!
    if (open.has(current) || state.flags.has(current)) {
      continue
    }
    open.add(current)
    if (countAround(mines, current) === 0) {
      queue.push(...neighbours(MINES_SHAPE, current))
    }
  }
  return { ...state, mines, open }
}

export function toggleFlag(state: MinesState, cell: number): MinesState {
  if (state.lost || state.open.has(cell)) {
    return state
  }
  const flags = new Set(state.flags)
  if (!flags.delete(cell)) {
    flags.add(cell)
  }
  return { ...state, flags }
}

export function minesWon(state: MinesState) {
  return (
    !state.lost &&
    state.mines !== null &&
    state.open.size === MINES_SHAPE.cells.length - state.mines.size
  )
}

function placeMines(start: number) {
  const safe = new Set([start, ...neighbours(MINES_SHAPE, start)])
  const choices = MINES_SHAPE.cells
    .map((_, cell) => cell)
    .filter((cell) => !safe.has(cell))
  return new Set(
    shuffled({ items: choices, random: createRandom(newSeed()) }).slice(
      0,
      MINE_COUNT,
    ),
  )
}
