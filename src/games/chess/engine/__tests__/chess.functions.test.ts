import { describe, expect, it } from 'vitest'

import {
  decodePuzzle,
  isPromotion,
  isSolved,
  mateIn,
  newGame,
  play,
  playerSide,
  revealSolution,
  tapSquare,
  undo,
  withHint,
  withoutReply,
} from '@/games/chess/engine/chess.functions'
import { squareFromName } from '@/games/chess/engine/chessBoard.functions'

const MATE_IN_ONE =
  '0000H|r4rk1/pp3ppp/8/2bqp2b/3N4/P2Bn2P/1PPN1P2/R1BQ1RK1 w - - 1 15|d1h5 d5g2|916|mate mateIn1 middlegame oneMove|https://lichess.org/game/EwHRkfas#29'

const TACTIC =
  '000o3|8/2p1k3/6p1/1p1P1p2/1P3P2/3K2Pp/7P/8 b - - 1 43|e7d6 d3d4 g6g5 f4g5|959|crushing endgame pawnEndgame short zugzwang|https://lichess.org/game/BAY91mF3/black#86'

const TWO_MATES =
  'two|6k1/5ppp/8/8/8/8/1Q6/R3K3 b - - 0 1|g8h8 a1a8|900|mate mateIn1|'

describe('decodePuzzle', () => {
  it('plays the setup move and gives the solver the other side', () => {
    const puzzle = decodePuzzle(MATE_IN_ONE)

    expect(puzzle.setup).toBe('d1h5')
    expect(puzzle.solution).toEqual(['d5g2'])
    expect(playerSide(puzzle)).toBe('b')
    expect(mateIn(puzzle)).toBe(1)
  })

  it('has no mate count for a tactic', () => {
    expect(mateIn(decodePuzzle(TACTIC))).toBeNull()
  })
})

describe('play', () => {
  it('answers a correct move with the opponent’s reply', () => {
    const game = play({
      game: newGame({ puzzle: decodePuzzle(TACTIC) }),
      move: 'd3d4',
    })

    expect(game.moves).toEqual(['d3d4', 'g6g5'])
    expect(game.wrong).toBeNull()
  })

  it('marks a legal wrong move without playing it', () => {
    const game = play({
      game: newGame({ puzzle: decodePuzzle(TACTIC) }),
      move: 'd3e3',
    })

    expect(game.moves).toEqual([])
    expect(game.wrong).toBe('d3e3')
  })

  it('ignores an illegal move', () => {
    const start = newGame({ puzzle: decodePuzzle(TACTIC) })

    expect(play({ game: start, move: 'd3d6' })).toBe(start)
  })

  it('solves the puzzle with its last move', () => {
    const first = play({
      game: newGame({ puzzle: decodePuzzle(TACTIC) }),
      move: 'd3d4',
    })

    const game = play({ game: first, move: 'f4g5' })

    expect(isSolved(game)).toBe(true)
  })

  it('accepts any move that mates', () => {
    const game = play({
      game: newGame({ puzzle: decodePuzzle(TWO_MATES) }),
      move: 'b2b8',
    })

    expect(isSolved(game)).toBe(true)
  })
})

describe('withHint', () => {
  it('shows the piece first, then where it goes', () => {
    const once = withHint(newGame({ puzzle: decodePuzzle(TACTIC) }))
    const twice = withHint(once)

    expect(once.hint).toEqual({ from: squareFromName('d3'), to: null })
    expect(twice.hint).toEqual({
      from: squareFromName('d3'),
      to: squareFromName('d4'),
    })
  })
})

describe('undo', () => {
  it('takes back the player’s move and the reply', () => {
    const game = play({
      game: newGame({ puzzle: decodePuzzle(TACTIC) }),
      move: 'd3d4',
    })

    expect(undo(game).moves).toEqual([])
  })
})

describe('revealSolution', () => {
  it('plays the whole line and solves the puzzle', () => {
    const game = revealSolution(newGame({ puzzle: decodePuzzle(TACTIC) }))

    expect(game.moves).toEqual(['d3d4', 'g6g5', 'f4g5'])
    expect(isSolved(game)).toBe(true)
  })
})

describe('tapSquare', () => {
  it('selects one of the player’s pieces, then moves it to a legal square', () => {
    const game = newGame({ puzzle: decodePuzzle(TACTIC) })
    const king = squareFromName('d3')

    const first = tapSquare({ game, selected: null, square: king })
    const second = tapSquare({
      game,
      selected: king,
      square: squareFromName('d4'),
    })

    expect(first).toEqual({ selected: king, move: null })
    expect(second).toEqual({
      selected: null,
      move: { from: king, to: squareFromName('d4') },
    })
  })

  it('does not select the opponent’s pieces', () => {
    const game = newGame({ puzzle: decodePuzzle(TACTIC) })

    expect(
      tapSquare({ game, selected: null, square: squareFromName('d6') }),
    ).toEqual({
      selected: null,
      move: null,
    })
  })

  it('switches to another of the player’s pieces', () => {
    const game = newGame({ puzzle: decodePuzzle(TACTIC) })

    expect(
      tapSquare({
        game,
        selected: squareFromName('d3'),
        square: squareFromName('g3'),
      }).selected,
    ).toBe(squareFromName('g3'))
  })
})

describe('isPromotion', () => {
  it('knows when a pawn reaches the last rank', () => {
    const game = newGame({
      puzzle: decodePuzzle(
        'p|4k3/1P6/8/8/8/8/8/4K2r b - - 0 1|h1h2 b7b8q|900||',
      ),
    })

    expect(
      isPromotion({
        game,
        from: squareFromName('b7'),
        to: squareFromName('b8'),
      }),
    ).toBe(true)
    expect(
      isPromotion({
        game,
        from: squareFromName('e1'),
        to: squareFromName('d1'),
      }),
    ).toBe(false)
  })
})

describe('withoutReply', () => {
  it('holds back the opponent’s reply to show the player’s move first', () => {
    const game = play({
      game: newGame({ puzzle: decodePuzzle(TACTIC) }),
      move: 'd3d4',
    })

    expect(withoutReply(game).moves).toEqual(['d3d4'])
  })
})
