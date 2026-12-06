import {
  PIECE_NAME,
  PROMOTIONS,
  SIDE,
} from '@/games/chess/engine/chess.constants'
import type { Side } from '@/games/chess/engine/chess.types'
import { ChessPiece } from '@/games/chess/ui/ChessPiece/ChessPiece'
import { AppDialog } from '@/shared/ui/AppDialog/AppDialog'
import { Button } from '@/shared/ui/Button/Button'

export function ChessPromotion({
  side,
  open,
  onChoose,
  onClose,
}: {
  side: Side
  open: boolean
  onChoose: (piece: string) => void
  onClose: () => void
}) {
  return (
    <AppDialog
      open={open}
      title="Promote to"
      onClose={onClose}
      actions={<Button onClick={onClose}>Cancel</Button>}
    >
      <div className="grid grid-cols-4 gap-2">
        {PROMOTIONS.map((piece) => (
          <button
            key={piece}
            type="button"
            aria-label={PIECE_NAME[piece]}
            onClick={() => onChoose(piece)}
            className="aspect-square rounded-lg bg-ch-light p-1 outline-none focus-visible:ring-3 focus-visible:ring-ring"
          >
            <ChessPiece
              piece={side === SIDE.WHITE ? piece.toUpperCase() : piece}
            />
          </button>
        ))}
      </div>
    </AppDialog>
  )
}
