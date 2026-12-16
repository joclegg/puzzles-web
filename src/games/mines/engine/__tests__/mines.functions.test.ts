import { describe, expect, it } from 'vitest'

import { HINT_KIND } from '@/games/mines/engine/mines.constants'
import {
  decodeMoves,
  encodeMoves,
  flag,
  flagTargets,
  flagsLeft,
  isLost,
  isSolved,
  newGame,
  open,
  replay,
  retry,
  undo,
  withHint,
} from '@/games/mines/engine/mines.functions'
import { decodeBoard } from '@/games/mines/engine/minesBoard.functions'

const BOARD = decodeBoard('4 3 0 3.11')

describe('newGame', () => {
  it('opens the area around the start', () => {
    const game = newGame(BOARD)

    expect(game.opened).toEqual([
      true,
      true,
      true,
      false,
      true,
      true,
      true,
      false,
      true,
      true,
      true,
      false,
    ])
  })
})

describe('open', () => {
  it('loses on a mine', () => {
    const game = open({ game: newGame(BOARD), cell: 3 })

    expect(isLost(game)).toBe(true)
    expect(game.exploded).toBe(3)
  })

  it('wins when every safe cell is open', () => {
    const game = open({ game: newGame(BOARD), cell: 7 })

    expect(isSolved(game)).toBe(true)
  })

  it('ignores a flagged cell', () => {
    const flagged = flag({ game: newGame(BOARD), cell: 3 })

    expect(open({ game: flagged, cell: 3 }).exploded).toBeNull()
  })

  it('opens around a number whose mines are flagged', () => {
    const flagged = flag({
      game: flag({ game: newGame(BOARD), cell: 3 }),
      cell: 11,
    })

    const game = open({ game: flagged, cell: 6 })

    expect(game.opened[7]).toBe(true)
  })

  it('does nothing on a number missing flags', () => {
    const game = open({ game: newGame(BOARD), cell: 6 })

    expect(game.moves).toEqual([])
  })
})

describe('flag', () => {
  it('toggles a flag and counts what is left', () => {
    const once = flag({ game: newGame(BOARD), cell: 3 })
    const twice = flag({ game: once, cell: 3 })

    expect(flagsLeft(once)).toBe(1)
    expect(flagsLeft(twice)).toBe(2)
  })
})

describe('undo', () => {
  it('takes back the last move', () => {
    const game = flag({ game: newGame(BOARD), cell: 3 })

    expect(undo(game).flagged[3]).toBe(false)
  })
})

describe('retry', () => {
  it('takes back the move that hit a mine and keeps the rest', () => {
    const lost = open({
      game: flag({ game: newGame(BOARD), cell: 7 }),
      cell: 3,
    })

    const again = retry(lost)

    expect([isLost(lost), isLost(again)]).toEqual([true, false])
    expect(again.flagged[7]).toBe(true)
    expect(again.moves).toEqual(lost.moves.slice(0, -1))
  })
})

describe('withHint', () => {
  it('points at wrong flags first', () => {
    const game = withHint(flag({ game: newGame(BOARD), cell: 7 }))

    expect(game.hint).toEqual({ kind: HINT_KIND.WRONG_FLAG, cells: [7] })
  })

  it('points at a mine the numbers decide', () => {
    const game = withHint(newGame(BOARD))

    expect(game.hint).toEqual({ kind: HINT_KIND.MINE, cells: [3] })
  })

  it('points at a safe cell once the mines are flagged', () => {
    const flagged = flag({
      game: flag({ game: newGame(BOARD), cell: 3 }),
      cell: 11,
    })

    expect(withHint(flagged).hint).toEqual({ kind: HINT_KIND.SAFE, cells: [7] })
  })
})

describe('moves', () => {
  it('replays the saved moves', () => {
    const game = open({
      game: flag({ game: newGame(BOARD), cell: 3 }),
      cell: 6,
    })

    const restored = replay({
      board: BOARD,
      moves: decodeMoves(encodeMoves(game.moves)),
    })

    expect(restored).toEqual(game)
  })
})

describe('flagTargets', () => {
  it('offers the hidden neighbours of a number still missing flags', () => {
    expect(flagTargets({ game: newGame(BOARD), cell: 2 })).toEqual([3, 7])
  })

  it('offers nothing once a number has all its flags', () => {
    const flagged = flag({ game: newGame(BOARD), cell: 3 })

    expect(flagTargets({ game: flagged, cell: 2 })).toEqual([])
  })

  it('offers nothing for an empty or hidden cell', () => {
    expect(flagTargets({ game: newGame(BOARD), cell: 0 })).toEqual([])
    expect(flagTargets({ game: newGame(BOARD), cell: 3 })).toEqual([])
  })
})
