import type { Hint, Position, Side } from '@/games/chess/engine/chess.types'
import { moveFromUci } from '@/games/chess/engine/chessBoard.functions'
import {
  boardSquares,
  isLightSquare,
  squareLabel,
} from '@/games/chess/ui/ChessBoard/ChessBoard.functions'
import { ChessPiece } from '@/games/chess/ui/ChessPiece/ChessPiece'
import { cn } from '@/shared/lib/utils.functions'

const FILES = 'abcdefgh'

export function ChessBoard({
  position,
  orientation,
  selected,
  targets,
  lastMove,
  wrong,
  hint,
  showCoordinates,
  disabled,
  onSquare,
}: {
  position: Position
  orientation: Side
  selected: number | null
  targets: number[]
  lastMove: string | null
  wrong: string | null
  hint: Hint | null
  showCoordinates: boolean
  disabled: boolean
  onSquare: (square: number) => void
}) {
  const last = lastMove === null ? null : moveFromUci(lastMove)
  const mistake = wrong === null ? null : moveFromUci(wrong)
  const squares = boardSquares(orientation)

  return (
    <div
      role="group"
      aria-label="Board"
      className="grid aspect-square w-full max-w-md touch-manipulation grid-cols-8 grid-rows-8 overflow-hidden rounded-lg shadow-md select-none lg:max-w-[min(100%,calc(100dvh-16rem))]"
    >
      {squares.map((square, index) => {
        const piece = position.board[square]
        const light = isLightSquare(square)
        const isHint =
          hint !== null && (hint.from === square || hint.to === square)
        const isTarget = targets.includes(square)
        return (
          <button
            key={square}
            type="button"
            disabled={disabled}
            aria-label={`${squareLabel({ square, piece })}${
              selected === square ? ', selected' : ''
            }${isHint ? ', hint' : ''}${isTarget ? ', can move here' : ''}`}
            aria-pressed={selected === square}
            onClick={() => onSquare(square)}
            className={cn(
              'relative outline-none focus-visible:z-10 focus-visible:ring-3 focus-visible:ring-ring focus-visible:ring-inset',
              light ? 'bg-ch-light' : 'bg-ch-dark',
            )}
          >
            {last !== null && (last.from === square || last.to === square) && (
              <span className="absolute inset-0 bg-ch-last/60" />
            )}
            {mistake !== null &&
              (mistake.from === square || mistake.to === square) && (
                <span className="absolute inset-0 bg-ch-wrong/70" />
              )}
            {selected === square && (
              <span className="absolute inset-0 bg-ch-selected/70" />
            )}
            {isHint && (
              <span className="absolute inset-0 ring-4 ring-ch-hint ring-inset" />
            )}
            {piece !== null && (
              <ChessPiece piece={piece} className="relative p-[6%]" />
            )}
            {isTarget &&
              (piece === null ? (
                <span className="absolute top-1/2 left-1/2 size-[30%] -translate-1/2 rounded-full bg-ch-move" />
              ) : (
                <span className="absolute inset-[4%] rounded-full border-[0.35rem] border-ch-move" />
              ))}
            {showCoordinates && index % 8 === 0 && (
              <span
                aria-hidden
                className={cn(
                  'absolute top-0.5 left-1 text-[0.6rem] leading-none font-semibold sm:text-xs',
                  light ? 'text-ch-dark' : 'text-ch-light',
                )}
              >
                {Math.floor(square / 8) + 1}
              </span>
            )}
            {showCoordinates && index >= 56 && (
              <span
                aria-hidden
                className={cn(
                  'absolute right-1 bottom-0.5 text-[0.6rem] leading-none font-semibold sm:text-xs',
                  light ? 'text-ch-dark' : 'text-ch-light',
                )}
              >
                {FILES[square % 8]}
              </span>
            )}
          </button>
        )
      })}
    </div>
  )
}
