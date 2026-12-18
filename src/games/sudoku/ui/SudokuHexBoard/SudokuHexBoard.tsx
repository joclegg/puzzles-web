import { cn } from '@/shared/lib/utils.functions'
import {
  highlightOf,
  isGiven,
  isNumberHighlighted,
  isWrong,
  noteHighlightDigit,
} from '@/games/sudoku/engine/sudoku.functions'
import type { SudokuGame } from '@/games/sudoku/engine/sudoku.types'
import { digitBit } from '@/games/sudoku/engine/sudokuPuzzle.functions'
import { HIGHLIGHT_CLASS } from '@/games/sudoku/ui/SudokuBoard/SudokuBoard.constants'
import {
  HEX_OVERLAP_CLASS,
  HEX_ROW_CLASS,
  HEX_SHIFT_CLASS,
  HEX_TILE_CLASS,
} from '@/games/sudoku/ui/SudokuHexBoard/SudokuHexBoard.constants'

export function SudokuHexBoard({
  game,
  greyGivenCells,
  boldPlacedDigits,
  onCell,
}: {
  game: SudokuGame
  greyGivenCells: boolean
  boldPlacedDigits: boolean
  onCell: (cell: number) => void
}) {
  const grid = game.puzzle.grid
  const noteDigit = noteHighlightDigit(game)
  const clashes = game.rejected?.clashes ?? new Set<number>()
  const digits = Array.from({ length: grid.size }, (_, i) => i + 1)

  return (
    <div
      role="grid"
      aria-label="Board"
      className="@container flex w-full max-w-md flex-col lg:max-w-[min(100%,calc(100dvh-16rem))]"
    >
      {grid.slots.map((slots, row) => (
        <div
          key={row}
          role="row"
          className={cn(
            HEX_ROW_CLASS,
            row % 2 === 1 && HEX_SHIFT_CLASS,
            row > 0 && HEX_OVERLAP_CLASS,
          )}
        >
          {slots.map((cell, slot) => {
            if (cell < 0) {
              return <span key={slot} aria-hidden className="flex-1" />
            }
            const value = game.values[cell]
            const given = isGiven({ game, cell })
            const wrong = isWrong({ game, cell }) || clashes.has(cell)
            const highlight = highlightOf({ game, cell })
            const label = [
              `Flower ${grid.boxOf[cell] + 1} cell ${grid.boxes[grid.boxOf[cell]].indexOf(cell) + 1}`,
              value !== 0 ? String(value) : 'empty',
              given ? 'given' : null,
              wrong ? 'wrong' : null,
            ]
              .filter(Boolean)
              .join(', ')
            return (
              <button
                key={slot}
                type="button"
                role="gridcell"
                aria-label={label}
                aria-selected={cell === game.selected}
                onClick={() => onCell(cell)}
                className={cn(
                  HEX_TILE_CLASS,
                  grid.boxOf[cell] % 2 === 0
                    ? 'bg-sd-background'
                    : 'bg-sd-given',
                  given && greyGivenCells && 'font-semibold',
                  HIGHLIGHT_CLASS[highlight],
                  wrong && 'text-sd-wrong',
                  !given && boldPlacedDigits && 'font-bold',
                  isNumberHighlighted({ game, cell }) &&
                    !wrong &&
                    'text-sd-highlighted-note',
                )}
              >
                {value !== 0 ? (
                  value
                ) : game.notes[cell] !== 0 ? (
                  <span className="grid size-full grid-cols-3 grid-rows-3 p-[18%] text-[2.2cqw] leading-none text-sd-note">
                    {digits.map((digit) => (
                      <span
                        key={digit}
                        className={cn(
                          'flex items-center justify-center',
                          noteDigit === digit &&
                            'font-bold text-sd-highlighted-note',
                        )}
                      >
                        {(game.notes[cell] & digitBit(digit)) !== 0
                          ? digit
                          : ''}
                      </span>
                    ))}
                  </span>
                ) : null}
              </button>
            )
          })}
        </div>
      ))}
    </div>
  )
}
