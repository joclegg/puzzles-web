import { cn } from '@/shared/lib/utils.functions'
import {
  MAX_GUESSES,
  WORD_LENGTH,
} from '@/games/fiveLetters/engine/fiveLetters.constants'
import {
  guessLimit,
  guessMarks,
  isOver,
} from '@/games/fiveLetters/engine/fiveLetters.functions'
import type { FiveLettersGame } from '@/games/fiveLetters/engine/fiveLetters.types'
import {
  EMPTY_TILE_CLASS,
  MARK_TILE_CLASS,
  TILE_BASE_CLASS,
  TYPED_TILE_CLASS,
} from '@/games/fiveLetters/ui/FiveLettersBoard/FiveLettersBoard.constants'

export function FiveLettersBoard({
  game,
  selectedSlot,
  onSlot,
}: {
  game: FiveLettersGame
  selectedSlot?: number
  onSlot: (slot: number) => void
}) {
  const marks = guessMarks(game)
  const first = guessLimit(game) - MAX_GUESSES
  const rows = Array.from({ length: MAX_GUESSES }, (_, index) => first + index)
  const current = isOver(game) ? -1 : game.guesses.length

  return (
    <div
      className="grid w-[min(100cqw,calc(100cqh*5/6))] gap-1.5"
      role="grid"
      aria-label="Guesses"
    >
      {rows.map((row) => (
        <div key={row} className="grid grid-cols-5 gap-1.5" role="row">
          {Array.from({ length: WORD_LENGTH }, (_, column) => {
            const letter =
              row === current
                ? (game.draft[column] ?? '')
                : (game.guesses[row]?.[column] ?? '')
            const mark = marks[row]?.[column]
            const selected = row === current && column === selectedSlot
            return (
              <div
                key={column}
                role="gridcell"
                aria-label={mark ? `${letter} ${mark}` : letter || 'empty'}
                aria-selected={row === current ? selected : undefined}
                className={cn(
                  TILE_BASE_CLASS,
                  mark
                    ? MARK_TILE_CLASS[mark]
                    : letter
                      ? TYPED_TILE_CLASS
                      : EMPTY_TILE_CLASS,
                  selected && 'ring-2 ring-foreground',
                )}
              >
                {row === current ? (
                  <button
                    type="button"
                    aria-label={`Square ${column + 1}`}
                    aria-pressed={selected}
                    onClick={() => onSlot(column)}
                    className="flex size-full items-center justify-center"
                  >
                    {letter}
                  </button>
                ) : (
                  letter
                )}
              </div>
            )
          })}
        </div>
      ))}
    </div>
  )
}
