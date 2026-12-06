import { PIECE_NAME, SIDE } from '@/games/chess/engine/chess.constants'
import type { Side } from '@/games/chess/engine/chess.types'
import { sideOf, squareName } from '@/games/chess/engine/chessBoard.functions'

export function boardSquares(orientation: Side): number[] {
  return Array.from({ length: 64 }, (_, index) => {
    const row = Math.floor(index / 8)
    const column = index % 8
    return orientation === SIDE.WHITE
      ? (7 - row) * 8 + column
      : row * 8 + (7 - column)
  })
}

export function isLightSquare(square: number): boolean {
  return (Math.floor(square / 8) + (square % 8)) % 2 === 1
}

export function squareLabel({
  square,
  piece,
}: {
  square: number
  piece: string | null
}): string {
  return piece === null
    ? squareName(square)
    : `${squareName(square)}, ${pieceLabel(piece)}`
}

function pieceLabel(piece: string): string {
  return `${sideOf(piece) === SIDE.WHITE ? 'white' : 'black'} ${PIECE_NAME[piece.toLowerCase()]}`
}
