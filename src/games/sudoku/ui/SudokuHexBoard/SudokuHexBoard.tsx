import { hexNoteSpots } from '@/shared/lib/hexNotes.functions'
import { cn } from '@/shared/lib/utils.functions'
import {
  highlightOf,
  isCageWrong,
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
import { hexOutline } from '@/games/sudoku/ui/SudokuHexBoard/SudokuHexBoard.functions'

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
  const puzzle = game.puzzle
  const outline = hexOutline({ grid, cageIndexByCell: puzzle.cageIndexByCell })
  const sumCells = new Map(
    puzzle.cages.map((cage, index) => [Math.min(...cage.cells), index]),
  )

  return (
    <div
      role="grid"
      aria-label="Board"
      className="@container relative flex w-full max-w-md flex-col lg:max-w-[min(100%,calc(100dvh-16rem))]"
    >
      <svg
        aria-hidden
        viewBox={`0 0 ${outline.width} ${outline.height}`}
        preserveAspectRatio="none"
        className="pointer-events-none absolute inset-0 z-10 size-full"
      >
        <path
          d={outline.thin}
          fill="none"
          vectorEffect="non-scaling-stroke"
          className="stroke-sd-thin stroke-1"
        />
        <path
          d={outline.cages}
          fill="none"
          strokeDasharray="3 3"
          vectorEffect="non-scaling-stroke"
          className="stroke-sd-cage stroke-1"
        />
        <path
          d={outline.flowers}
          fill="none"
          strokeLinecap="round"
          vectorEffect="non-scaling-stroke"
          className="stroke-sd-thick stroke-2"
        />
      </svg>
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
            const sumCage = sumCells.get(cell)
            const label = [
              `Flower ${grid.boxOf[cell] + 1} cell ${grid.boxes[grid.boxOf[cell]].indexOf(cell) + 1}`,
              value !== 0 ? String(value) : 'empty',
              given ? 'given' : null,
              wrong ? 'wrong' : null,
              game.marked.has(cell) ? 'marked' : null,
              sumCage !== undefined
                ? `cage ${puzzle.cages[sumCage].sum}`
                : null,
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
                  'bg-sd-background',
                  given && greyGivenCells && 'bg-sd-given',
                  HIGHLIGHT_CLASS[highlight],
                  wrong && 'text-sd-wrong',
                  !given && boldPlacedDigits && 'font-bold',
                  isNumberHighlighted({ game, cell }) &&
                    !wrong &&
                    'text-sd-highlighted-note',
                )}
              >
                {game.marked.has(cell) && (
                  <svg
                    aria-hidden
                    viewBox="0 0 100 100"
                    preserveAspectRatio="none"
                    className="pointer-events-none absolute inset-0 size-full"
                  >
                    <polygon
                      points="50,0 100,25 100,75 50,100 0,75 0,25"
                      fill="none"
                      strokeWidth={5}
                      vectorEffect="non-scaling-stroke"
                      className="stroke-sd-trial-mark"
                    />
                  </svg>
                )}
                {sumCage !== undefined && (
                  <span
                    aria-hidden
                    className={cn(
                      'absolute top-[24%] left-[24%] text-[2.4cqw] leading-none font-semibold text-sd-cage-sum',
                      isCageWrong({ game, cage: puzzle.cages[sumCage] }) &&
                        'text-sd-wrong',
                    )}
                  >
                    {puzzle.cages[sumCage].sum}
                  </span>
                )}
                {value !== 0 ? (
                  value
                ) : game.notes[cell] !== 0 ? (
                  <span
                    aria-hidden
                    className="absolute inset-0 text-[2.6cqw] leading-none text-sd-note"
                  >
                    {hexNoteSpots(grid.size).map(({ digit, x, y }) =>
                      (game.notes[cell] & digitBit(digit)) !== 0 ? (
                        <span
                          key={digit}
                          style={{ left: `${x * 100}%`, top: `${y * 100}%` }}
                          className={cn(
                            'absolute -translate-x-1/2 -translate-y-1/2',
                            noteDigit === digit &&
                              'font-bold text-sd-highlighted-note',
                          )}
                        >
                          {digit}
                        </span>
                      ) : null,
                    )}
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
