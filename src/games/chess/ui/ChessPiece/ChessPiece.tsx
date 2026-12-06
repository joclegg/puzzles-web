import { PIECE_IMAGE } from '@/games/chess/ui/ChessPiece/ChessPiece.constants'
import { cn } from '@/shared/lib/utils.functions'

export function ChessPiece({
  piece,
  className,
}: {
  piece: string
  className?: string
}) {
  return (
    <img
      src={PIECE_IMAGE[piece]}
      alt=""
      draggable={false}
      className={cn('pointer-events-none size-full select-none', className)}
    />
  )
}
