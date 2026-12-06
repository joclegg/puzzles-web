import BLACK_BISHOP from '@/games/chess/ui/ChessPiece/pieces/bB.svg'
import BLACK_KING from '@/games/chess/ui/ChessPiece/pieces/bK.svg'
import BLACK_KNIGHT from '@/games/chess/ui/ChessPiece/pieces/bN.svg'
import BLACK_PAWN from '@/games/chess/ui/ChessPiece/pieces/bP.svg'
import BLACK_QUEEN from '@/games/chess/ui/ChessPiece/pieces/bQ.svg'
import BLACK_ROOK from '@/games/chess/ui/ChessPiece/pieces/bR.svg'
import WHITE_BISHOP from '@/games/chess/ui/ChessPiece/pieces/wB.svg'
import WHITE_KING from '@/games/chess/ui/ChessPiece/pieces/wK.svg'
import WHITE_KNIGHT from '@/games/chess/ui/ChessPiece/pieces/wN.svg'
import WHITE_PAWN from '@/games/chess/ui/ChessPiece/pieces/wP.svg'
import WHITE_QUEEN from '@/games/chess/ui/ChessPiece/pieces/wQ.svg'
import WHITE_ROOK from '@/games/chess/ui/ChessPiece/pieces/wR.svg'

export const PIECE_IMAGE: Record<string, string> = {
  K: WHITE_KING,
  Q: WHITE_QUEEN,
  R: WHITE_ROOK,
  B: WHITE_BISHOP,
  N: WHITE_KNIGHT,
  P: WHITE_PAWN,
  k: BLACK_KING,
  q: BLACK_QUEEN,
  r: BLACK_ROOK,
  b: BLACK_BISHOP,
  n: BLACK_KNIGHT,
  p: BLACK_PAWN,
}
