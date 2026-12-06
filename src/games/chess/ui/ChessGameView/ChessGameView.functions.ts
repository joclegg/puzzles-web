import { SIDE } from '@/games/chess/engine/chess.constants'
import {
  isSolved,
  mateIn,
  playerSide,
} from '@/games/chess/engine/chess.functions'
import type { ChessGame } from '@/games/chess/engine/chess.types'

export function chessStatus({
  game,
  settling,
}: {
  game: ChessGame
  settling: boolean
}): string {
  if (isSolved(game)) {
    return 'Solved'
  }
  if (game.wrong !== null) {
    return 'Not the best move. Try again.'
  }
  if (settling) {
    return 'Correct'
  }
  if (game.moves.length > 0) {
    return 'Correct! Keep going.'
  }
  const side = playerSide(game.puzzle) === SIDE.WHITE ? 'White' : 'Black'
  const mate = mateIn(game.puzzle)
  return mate === null ? `${side} to play` : `${side} to play, mate in ${mate}`
}
