import { describe, expect, it } from 'vitest'

import {
  applyMove,
  isCheck,
  isCheckmate,
  legalMoves,
  moveFromUci,
  moveToUci,
  parseFen,
  squareFromName,
  squareName,
} from '@/games/chess/engine/chessBoard.functions'
import type { Position } from '@/games/chess/engine/chess.types'

const START = 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1'

const KIWIPETE =
  'r3k2r/p1ppqpb1/bn2pnp1/3PN3/1p2P3/2N2Q1p/PPPBBPPP/R3K2R w KQkq - 0 1'

const ENDGAME = '8/2p5/3p4/KP5r/1R3p1k/8/4P1P1/8 w - - 0 1'

const PROMOTING =
  'r3k2r/Pppp1ppp/1b3nbN/nP6/BBP1P3/q4N2/Pp1P2PP/R2Q1RK1 w kq - 0 1'

function movesFrom({ fen, square }: { fen: string; square: string }) {
  return legalMoves(parseFen(fen))
    .filter((move) => move.from === squareFromName(square))
    .map(moveToUci)
    .sort()
}

function perft({
  position,
  depth,
}: {
  position: Position
  depth: number
}): number {
  if (depth === 0) {
    return 1
  }
  return legalMoves(position).reduce(
    (total, move) =>
      total +
      perft({ position: applyMove({ position, move }), depth: depth - 1 }),
    0,
  )
}

describe('legalMoves', () => {
  it.each([
    [START, 1, 20],
    [START, 2, 400],
    [START, 3, 8902],
    [KIWIPETE, 1, 48],
    [KIWIPETE, 2, 2039],
    [ENDGAME, 1, 14],
    [ENDGAME, 2, 191],
    [ENDGAME, 3, 2812],
    [PROMOTING, 1, 6],
    [PROMOTING, 2, 264],
    [PROMOTING, 3, 9467],
  ])('counts the positions from %s to depth %i', (fen, depth, count) => {
    expect(perft({ position: parseFen(fen), depth })).toBe(count)
  })

  it('lets the king castle on both sides when the way is clear', () => {
    expect(
      movesFrom({ fen: 'r3k2r/8/8/8/8/8/8/R3K2R w KQkq - 0 1', square: 'e1' }),
    ).toContain('e1g1')
    expect(
      movesFrom({ fen: 'r3k2r/8/8/8/8/8/8/R3K2R w KQkq - 0 1', square: 'e1' }),
    ).toContain('e1c1')
  })

  it('does not let the king castle through an attacked square', () => {
    expect(
      movesFrom({ fen: '4k3/8/8/8/8/8/5r2/R3K2R w KQ - 0 1', square: 'e1' }),
    ).not.toContain('e1g1')
  })

  it('takes en passant only straight after the double step', () => {
    expect(
      movesFrom({ fen: '4k3/8/8/3pP3/8/8/8/4K3 w - d6 0 1', square: 'e5' }),
    ).toContain('e5d6')
    expect(
      movesFrom({ fen: '4k3/8/8/3pP3/8/8/8/4K3 w - - 0 1', square: 'e5' }),
    ).not.toContain('e5d6')
  })

  it('offers every promotion piece', () => {
    expect(
      movesFrom({ fen: '4k3/1P6/8/8/8/8/8/4K3 w - - 0 1', square: 'b7' }),
    ).toEqual(['b7b8b', 'b7b8n', 'b7b8q', 'b7b8r'])
  })

  it('keeps a pinned piece on its line', () => {
    expect(
      movesFrom({ fen: '4r1k1/8/8/8/8/8/4B3/4K3 w - - 0 1', square: 'e2' }),
    ).toEqual([])
  })
})

describe('applyMove', () => {
  it('moves the rook when the king castles', () => {
    const position = applyMove({
      position: parseFen('4k3/8/8/8/8/8/8/4K2R w K - 0 1'),
      move: moveFromUci('e1g1'),
    })

    expect(position.board[squareFromName('f1')]).toBe('R')
    expect(position.board[squareFromName('h1')]).toBeNull()
    expect(position.castling).toBe('')
  })

  it('removes the pawn taken en passant', () => {
    const position = applyMove({
      position: parseFen('4k3/8/8/3pP3/8/8/8/4K3 w - d6 0 1'),
      move: moveFromUci('e5d6'),
    })

    expect(position.board[squareFromName('d5')]).toBeNull()
  })

  it('promotes to the chosen piece in the mover’s colour', () => {
    const position = applyMove({
      position: parseFen('8/8/8/8/8/8/1p2k3/4K3 b - - 0 1'),
      move: moveFromUci('b2b1n'),
    })

    expect(position.board[squareFromName('b1')]).toBe('n')
  })
})

describe('isCheckmate', () => {
  it.each([
    ['rnb1kbnr/pppp1ppp/8/4p3/6Pq/5P2/PPPPP2P/RNBQKBNR w KQkq - 1 3', true],
    ['6k1/5ppp/8/8/8/8/8/R5K1 w - - 0 1', false],
    ['R5k1/5ppp/8/8/8/8/8/6K1 b - - 0 1', true],
    ['7k/5Q2/6K1/8/8/8/8/8 b - - 0 1', false],
  ])('tells whether %s is mate', (fen, mate) => {
    expect(isCheckmate(parseFen(fen))).toBe(mate)
  })

  it('does not call stalemate check', () => {
    expect(isCheck(parseFen('7k/5Q2/6K1/8/8/8/8/8 b - - 0 1'))).toBe(false)
  })
})

describe('squareName', () => {
  it.each([
    ['a1', 0],
    ['h1', 7],
    ['e4', 28],
    ['h8', 63],
  ])('names %s', (name, square) => {
    expect(squareFromName(name)).toBe(square)
    expect(squareName(square)).toBe(name)
  })
})
