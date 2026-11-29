import { describe, expect, it } from 'vitest'

import { LEVEL_SIZE, LEVELS } from '@/games/mines/engine/mines.constants'
import {
  decodeBoard,
  encodeBoard,
  generateBoard,
  mineCount,
  neighbours,
  openFrom,
} from '@/games/mines/engine/minesBoard.functions'
import { solves } from '@/games/mines/engine/minesSolver.functions'
import { createRandom } from '@/shared/lib/random.functions'

describe('neighbours', () => {
  it.each([
    { cell: 0, expected: [1, 3, 4] },
    { cell: 4, expected: [0, 1, 2, 3, 5, 6, 7, 8] },
    { cell: 8, expected: [4, 5, 7] },
  ])('lists the cells around $cell', ({ cell, expected }) => {
    expect(neighbours({ columns: 3, rows: 3, cell })).toEqual(expected)
  })
})

describe('generateBoard', () => {
  it.each(LEVELS)('makes a %s board that solves without guessing', (level) => {
    const size = LEVEL_SIZE[level]

    const board = generateBoard({ size, random: createRandom(42n) })

    expect(board.mines.filter(Boolean)).toHaveLength(size.mines)
    expect(board.mines).toHaveLength(size.columns * size.rows)
    expect(mineCount({ board, cell: board.start })).toBe(0)
    expect(board.mines[board.start]).toBe(false)
    expect(solves(board)).toBe(true)
  })

  it('makes the same board from the same seed', () => {
    const size = LEVEL_SIZE.medium

    const first = generateBoard({ size, random: createRandom(7n) })
    const second = generateBoard({ size, random: createRandom(7n) })

    expect(encodeBoard(first)).toBe(encodeBoard(second))
  })

  it('keeps hard boards quick to make', () => {
    const started = performance.now()

    for (let seed = 1n; seed <= 10n; seed++) {
      generateBoard({ size: LEVEL_SIZE.hard, random: createRandom(seed) })
    }

    expect(performance.now() - started).toBeLessThan(10_000)
  })
})

describe('encodeBoard', () => {
  it('round trips through decodeBoard', () => {
    const board = generateBoard({
      size: LEVEL_SIZE.easy,
      random: createRandom(3n),
    })

    expect(decodeBoard(encodeBoard(board))).toEqual(board)
  })
})

describe('openFrom', () => {
  it('opens the empty area and its numbered edge', () => {
    const board = decodeBoard('3 3 0 8')
    const none = board.mines.map(() => false)

    const opened = openFrom({ board, opened: none, flagged: none, cell: 0 })

    expect(opened).toEqual([
      true,
      true,
      true,
      true,
      true,
      true,
      true,
      true,
      false,
    ])
  })
})

describe('solves', () => {
  it('rejects a board that needs a guess', () => {
    expect(solves(decodeBoard('2 2 0 1.2'))).toBe(false)
  })
})
