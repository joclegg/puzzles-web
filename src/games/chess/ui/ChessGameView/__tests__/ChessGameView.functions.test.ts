import { describe, expect, it } from 'vitest'

import {
  decodePuzzle,
  newGame,
  play,
} from '@/games/chess/engine/chess.functions'
import { chessStatus } from '@/games/chess/ui/ChessGameView/ChessGameView.functions'

const MATE_IN_ONE =
  '0000H|r4rk1/pp3ppp/8/2bqp2b/3N4/P2Bn2P/1PPN1P2/R1BQ1RK1 w - - 1 15|d1h5 d5g2|916|mate mateIn1|'

const TACTIC =
  '000o3|8/2p1k3/6p1/1p1P1p2/1P3P2/3K2Pp/7P/8 b - - 1 43|e7d6 d3d4 g6g5 f4g5|959|crushing endgame|'

describe('chessStatus', () => {
  it('says whose move it is and how many moves to mate', () => {
    const game = newGame({ puzzle: decodePuzzle(MATE_IN_ONE) })

    expect(chessStatus({ game, settling: false })).toBe(
      'Black to play, mate in 1',
    )
  })

  it('says whose move it is in a tactic', () => {
    const game = newGame({ puzzle: decodePuzzle(TACTIC) })

    expect(chessStatus({ game, settling: false })).toBe('White to play')
  })

  it('asks for another try after a wrong move', () => {
    const game = play({
      game: newGame({ puzzle: decodePuzzle(TACTIC) }),
      move: 'd3e3',
    })

    expect(chessStatus({ game, settling: false })).toBe(
      'Not the best move. Try again.',
    )
  })

  it('encourages the player after a right move', () => {
    const game = play({
      game: newGame({ puzzle: decodePuzzle(TACTIC) }),
      move: 'd3d4',
    })

    expect(chessStatus({ game, settling: false })).toBe('Correct! Keep going.')
  })

  it('says solved at the end', () => {
    const game = play({
      game: newGame({ puzzle: decodePuzzle(MATE_IN_ONE) }),
      move: 'd5g2',
    })

    expect(chessStatus({ game, settling: false })).toBe('Solved')
  })
})
