import { describe, expect, it } from 'vitest'
import {
  HEX_EASY_SIZE,
  HEX_HARD_SIZE,
  HEX_SIZE,
  TILE,
  WHY,
} from '@/games/twoTone/engine/twoTone.constants'
import {
  decodePuzzle,
  encodePuzzle,
} from '@/games/twoTone/engine/twoToneGenerator.functions'
import {
  generateHexPuzzle,
  hexBroken,
  hexLines,
  hexRuledOut,
} from '@/games/twoTone/engine/twoToneHex.functions'

const HEX_FIXED =
  '..YRRB..YY..B....BBY..R....RB.R.BY....R.B.....R....R.........Y.Y..B......B.Y.B....Y.'

describe('hex two tone', () => {
  it('has lines along three directions covering every cell three times', () => {
    const grid = { size: 7, tiles: '.'.repeat(84), hex: true }
    const lines = hexLines(grid)
    expect(lines.flat()).toHaveLength(84 * 3)
    expect(lines[0]).toEqual([0, 1, 2, 3, 4, 5, 6])
  })

  it('makes a full board that breaks no rule', () => {
    const puzzle = generateHexPuzzle({ size: HEX_SIZE, seed: 1n })
    expect(puzzle.solution.tiles).toHaveLength(84)
    expect(hexBroken(puzzle.solution).size).toBe(0)
    expect(puzzle.givens.tiles).toBe(HEX_FIXED)
    expect(decodePuzzle(encodePuzzle(puzzle))).toEqual(puzzle)
  })

  it.each([
    [HEX_EASY_SIZE, 40],
    [HEX_HARD_SIZE, 126],
  ])('makes the size %i board with %i cells', (size, cells) => {
    const puzzle = generateHexPuzzle({ size, seed: 1n })
    expect(puzzle.solution.tiles).toHaveLength(cells)
    expect(hexBroken(puzzle.solution).size).toBe(0)
  })
})

describe('hexRuledOut', () => {
  it.each([
    { tiles: 'RR...', cell: 2, why: WHY.RUN },
    { tiles: 'R.R..', cell: 4, why: WHY.MANY },
  ])('rules red out of $tiles at $cell for $why', ({ tiles, cell, why }) => {
    const ruledOut = hexRuledOut({
      grid: { size: 5, tiles, hex: true },
      cell,
      answer: TILE.BLUE,
    })

    expect(ruledOut.map((it) => [it.tile, it.why])).toEqual([[TILE.RED, why]])
  })
})
