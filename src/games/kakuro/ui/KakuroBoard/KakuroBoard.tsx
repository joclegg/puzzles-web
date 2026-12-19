import { hexNoteSpots } from '@/shared/lib/hexNotes.functions'
import { cn } from '@/shared/lib/utils.functions'
import type { Puzzle } from '@/games/kakuro/engine/kakuro.types'
import {
  GRID_COLUMNS_CLASS,
  HEX_ACROSS_CLASS,
  HEX_BOARD_CLASS,
  HEX_CELL_CLASS,
  HEX_DOWN_CLASS,
  HEX_FRAME_CLASS,
  HEX_ROW_CLASS,
  HEX_SHIFT_CLASS,
  HEX_SLANT_CLASS,
  NOTE_POSITIONS,
} from '@/games/kakuro/ui/KakuroBoard/KakuroBoard.constants'
import { bit } from '@/shared/game/combinations.functions'

export function KakuroBoard({
  puzzle,
  values,
  notes,
  selected,
  runCells,
  wrong,
  sameDigit,
  marked,
  onCell,
}: {
  puzzle: Puzzle
  values: number[]
  notes: number[]
  selected: number | null
  runCells: Set<number>
  wrong: Set<number>
  sameDigit: Set<number>
  marked: Set<number>
  onCell: (cell: number) => void
}) {
  function renderCell(cell: number) {
    const row = Math.floor(cell / puzzle.size) + 1
    const column = (cell % puzzle.size) + 1
    if (!puzzle.isWhite[cell]) {
      const across = puzzle.acrossClues.get(cell)
      const down = puzzle.downClues.get(cell)
      const slant = puzzle.slantClues.get(cell)
      const hasClue =
        across !== undefined || down !== undefined || slant !== undefined
      return (
        <div
          key={cell}
          role="gridcell"
          aria-label={
            hasClue
              ? [
                  across !== undefined ? `across ${across}` : null,
                  down !== undefined
                    ? `${puzzle.hex ? 'down right' : 'down'} ${down}`
                    : null,
                  slant !== undefined ? `down left ${slant}` : null,
                ]
                  .filter(Boolean)
                  .join(', ')
              : 'block'
          }
          className={cn(
            puzzle.hex ? HEX_CELL_CLASS : 'aspect-square',
            'relative bg-kk-block text-[2.6cqw] font-semibold text-kk-clue',
            hasClue &&
              !puzzle.hex &&
              'bg-[linear-gradient(to_top_right,transparent_calc(50%-0.5px),var(--kk-line)_50%,transparent_calc(50%+0.5px))]',
          )}
        >
          {across !== undefined && (
            <span
              className={
                puzzle.hex ? HEX_ACROSS_CLASS : 'absolute top-0.5 right-1'
              }
            >
              {across}
            </span>
          )}
          {down !== undefined && (
            <span
              className={
                puzzle.hex ? HEX_DOWN_CLASS : 'absolute bottom-0.5 left-1'
              }
            >
              {down}
            </span>
          )}
          {slant !== undefined && (
            <span className={HEX_SLANT_CLASS}>{slant}</span>
          )}
        </div>
      )
    }
    const value = values[cell]
    const given = puzzle.givens.has(cell)
    const isWrong = wrong.has(cell)
    return (
      <button
        key={cell}
        type="button"
        role="gridcell"
        aria-label={[
          `Row ${row} column ${column}`,
          value !== 0 ? String(value) : 'empty',
          given ? 'given' : null,
          isWrong ? 'wrong' : null,
          marked.has(cell) ? 'marked' : null,
          cell === selected ? 'selected' : null,
        ]
          .filter(Boolean)
          .join(', ')}
        aria-selected={cell === selected}
        onClick={() => onCell(cell)}
        className={cn(
          puzzle.hex ? HEX_CELL_CLASS : 'aspect-square',
          'relative flex items-center justify-center bg-kk-background text-[5cqw] text-kk-digit',
          cell === selected
            ? 'bg-kk-selected'
            : sameDigit.has(cell)
              ? 'bg-kk-same-digit'
              : given
                ? 'bg-kk-given'
                : runCells.has(cell) && 'bg-kk-run',
          isWrong && 'text-kk-wrong',
          marked.has(cell) && 'ring-2 ring-kk-trial-mark ring-inset',
          marked.has(cell) && puzzle.hex && 'bg-kk-trial-mark',
        )}
      >
        {value !== 0 ? (
          value
        ) : notes[cell] !== 0 && puzzle.hex ? (
          <span
            aria-hidden
            className="absolute inset-0 text-[1.8cqw] leading-none text-kk-note"
          >
            {hexNoteSpots(9).map(({ digit, x, y }) =>
              (notes[cell] & bit(digit)) !== 0 ? (
                <span
                  key={digit}
                  style={{ left: `${x * 100}%`, top: `${y * 100}%` }}
                  className="absolute -translate-x-1/2 -translate-y-1/2"
                >
                  {digit}
                </span>
              ) : null,
            )}
          </span>
        ) : notes[cell] !== 0 ? (
          <span className="grid size-full grid-cols-3 p-0.5 text-[1.8cqw] leading-none text-kk-note">
            {NOTE_POSITIONS.map((digit) => (
              <span key={digit} className="flex items-center justify-center">
                {(notes[cell] & bit(digit)) !== 0 ? digit : ''}
              </span>
            ))}
          </span>
        ) : null}
      </button>
    )
  }

  if (puzzle.hex) {
    const rows = Array.from(
      { length: puzzle.solution.length / puzzle.size },
      (_, row) => row,
    )
    const columns = Array.from({ length: puzzle.size }, (_, col) => col)
    return (
      <div role="grid" aria-label="Board" className={HEX_BOARD_CLASS}>
        {rows.map((row) => (
          <div
            key={row}
            role="row"
            className={cn(HEX_ROW_CLASS, row % 2 === 1 && HEX_SHIFT_CLASS)}
          >
            {columns.map((col) => (
              <div key={col} className={cn('flex-1', HEX_FRAME_CLASS)}>
                {renderCell(row * puzzle.size + col)}
              </div>
            ))}
          </div>
        ))}
      </div>
    )
  }
  return (
    <div
      role="grid"
      aria-label="Board"
      className={cn(
        '@container grid w-full max-w-md gap-px border border-kk-line bg-kk-line lg:max-w-[min(100%,calc(100dvh-16rem))]',
        GRID_COLUMNS_CLASS[puzzle.size],
      )}
    >
      {puzzle.solution.map((_, cell) => renderCell(cell))}
    </div>
  )
}
