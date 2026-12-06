import { ChessPiece } from '@/games/chess/ui/ChessPiece/ChessPiece'

export function ChessIcon() {
  return (
    <span
      className="grid size-11 grid-cols-2 grid-rows-2 overflow-hidden rounded-md"
      aria-hidden
    >
      <span className="bg-ch-light" />
      <span className="bg-ch-dark p-0.5">
        <ChessPiece piece="n" />
      </span>
      <span className="bg-ch-dark p-0.5">
        <ChessPiece piece="N" />
      </span>
      <span className="bg-ch-light" />
    </span>
  )
}
