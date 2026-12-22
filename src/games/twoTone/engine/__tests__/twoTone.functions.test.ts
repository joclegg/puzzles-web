import { describe, expect, it } from 'vitest'

import { HINT_KIND, TILE } from '@/games/twoTone/engine/twoTone.constants'
import {
  decodeChanges,
  encodeChanges,
  hintTwin,
  isSolved,
  mistakeCheckOf,
  newGame,
  paint,
  progressPercent,
  replay,
  settledMistakes,
  tap,
  undo,
  withHint,
} from '@/games/twoTone/engine/twoTone.functions'
import {
  MISTAKE_CHECK,
  MISTAKE_CHECK_SETTINGS,
} from '@/games/twoTone/engine/twoToneSaves.constants'
import type { TwoToneGame } from '@/games/twoTone/engine/twoTone.types'
import {
  parseGrid,
  withTile,
} from '@/games/twoTone/engine/twoToneGrid.functions'
import { nextDeduction } from '@/games/twoTone/engine/twoToneSolver.functions'

const SOLUTION = parseGrid({ size: 4, text: 'RBBR BRRB RBRB BRBR' })

const PUZZLE = {
  givens: parseGrid({ size: 4, text: 'R... .... .... ....' }),
  solution: SOLUTION,
}

function tapAll({ game, cells }: { game: TwoToneGame; cells: number[] }) {
  return cells.reduce((state, cell) => tap({ game: state, cell }), game)
}

describe('tap', () => {
  it('cycles an empty tile through red, blue and empty', () => {
    const states = [1, 2, 3].reduce(
      (all) => [...all, tap({ game: all.at(-1)!, cell: 1 })],
      [newGame(PUZZLE)],
    )

    expect(states.map((state) => state.grid.tiles[1])).toEqual([
      TILE.EMPTY,
      TILE.RED,
      TILE.BLUE,
      TILE.EMPTY,
    ])
  })

  it('leaves a starting tile alone', () => {
    expect(tap({ game: newGame(PUZZLE), cell: 0 }).grid.tiles[0]).toBe(TILE.RED)
  })

  it('solves the puzzle when the last tile is filled correctly', () => {
    const game = {
      ...newGame(PUZZLE),
      grid: withTile({ grid: SOLUTION, cell: 1, tile: TILE.EMPTY }),
    }

    const after = tapAll({ game, cells: [1, 1] })

    expect([isSolved(after), progressPercent(after)]).toEqual([true, 100])
  })
})

describe('undo', () => {
  it.each([1, 4, 9])('takes back %i taps to the start', (taps) => {
    const cells = Array.from({ length: taps }, (_, i) => ((i + 1) % 15) + 1)
    const played = tapAll({ game: newGame(PUZZLE), cells })

    const undone = cells.reduce((state) => undo(state), played)

    expect(undone.grid).toEqual(PUZZLE.givens)
  })
})

describe('replay', () => {
  it('rebuilds the grid from saved changes', () => {
    const played = tapAll({ game: newGame(PUZZLE), cells: [1, 1, 5] })

    const replayed = replay({
      puzzle: PUZZLE,
      changes: decodeChanges(encodeChanges(played.changes)),
    })

    expect(replayed.grid).toEqual(played.grid)
  })
})

describe('settledMistakes', () => {
  it.each([
    { name: 'the tile just placed', cells: [1], wrong: [] },
    { name: 'a tile still being cycled', cells: [1, 1, 1, 1], wrong: [] },
    { name: 'a wrong tile once another is placed', cells: [1, 3], wrong: [1] },
    { name: 'a right tile', cells: [3, 4, 4, 1], wrong: [] },
    { name: 'a tile emptied again', cells: [1, 1, 1, 3], wrong: [] },
    { name: 'a wrong tile that was put right', cells: [1, 3, 1, 5], wrong: [] },
  ])('judges $name', ({ cells, wrong }) => {
    expect(settledMistakes(tapAll({ game: newGame(PUZZLE), cells }))).toEqual(
      wrong,
    )
  })

  it('takes back the warning when the next move is undone', () => {
    const game = tapAll({ game: newGame(PUZZLE), cells: [1, 3] })

    expect(settledMistakes(undo(game))).toEqual([])
  })

  it('judges the last tile once the board is full', () => {
    const givens = withTile({ grid: SOLUTION, cell: 1, tile: TILE.EMPTY })
    const game = newGame({ givens, solution: SOLUTION })

    expect(settledMistakes(tap({ game, cell: 1 }))).toEqual([1])
  })
})

describe('mistakeCheckOf', () => {
  it.each(Object.values(MISTAKE_CHECK))('reads back %s', (check) => {
    expect(mistakeCheckOf(MISTAKE_CHECK_SETTINGS[check])).toBe(check)
  })
})

describe('withHint', () => {
  it('points out a wrong tile', () => {
    const game = tap({ game: newGame(PUZZLE), cell: 1 })

    expect(withHint(game).hint).toEqual({
      kind: HINT_KIND.MISTAKE,
      cells: [1],
      deduction: null,
    })
  })

  it('gives the next deduction when there are no mistakes', () => {
    const game = newGame({
      givens: parseGrid({ size: 4, text: 'RR.. .... .... ....' }),
      solution: parseGrid({ size: 4, text: 'RRBB BBRR RBRB BRBR' }),
    })

    const hint = withHint(game).hint

    expect([hint?.kind, hint?.deduction?.cells]).toEqual([HINT_KIND.NEXT, [2]])
  })
})

describe('hintTwin', () => {
  it('outlines both lines of a duplicate-line hint', () => {
    const grid = parseGrid({
      size: 6,
      text: 'RBBRBR ...... ...... ...... ...... R.BRB.',
    })
    const game = newGame({ givens: grid, solution: grid })

    const cells = hintTwin({
      game,
      hint: { kind: HINT_KIND.NEXT, cells: [], deduction: nextDeduction(grid) },
    })

    expect([...cells].sort((a, b) => a - b)).toEqual([
      0, 1, 2, 3, 4, 5, 30, 31, 32, 33, 34, 35,
    ])
  })
})

describe('paint', () => {
  it.each([TILE.RED, TILE.BLUE])(
    'paints an empty spot %s and clears it on a second tap',
    (colour) => {
      const painted = paint({ game: newGame(PUZZLE), cell: 1, colour })
      const cleared = paint({ game: painted, cell: 1, colour })

      expect([painted.grid.tiles[1], cleared.grid.tiles[1]]).toEqual([
        colour,
        TILE.EMPTY,
      ])
    },
  )

  it('switches colour in one undoable change', () => {
    const game = paint({ game: newGame(PUZZLE), cell: 1, colour: TILE.RED })

    const after = paint({ game, cell: 1, colour: TILE.BLUE })

    expect([after.grid.tiles[1], undo(after).grid.tiles[1]]).toEqual([
      TILE.BLUE,
      TILE.RED,
    ])
  })

  it('leaves a starting spot alone', () => {
    const after = paint({ game: newGame(PUZZLE), cell: 0, colour: TILE.BLUE })

    expect(after.grid).toEqual(PUZZLE.givens)
  })
})
