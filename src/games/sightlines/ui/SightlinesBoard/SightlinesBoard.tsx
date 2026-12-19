import { cn } from '@/shared/lib/utils.functions'
import { DOT } from '@/games/sightlines/engine/sightlines.constants'
import type { Dot } from '@/games/sightlines/engine/sightlines.types'
import {
  DOT_CLASS,
  DOT_NAME,
  GRID_COLUMNS_CLASS,
  HEX_BOARD_CLASS,
  HEX_CELL_CLASS,
  HEX_ROW_CLASS,
  HEX_SHIFT_CLASS,
  HEX_TEXT_CLASS,
} from '@/games/sightlines/ui/SightlinesBoard/SightlinesBoard.constants'

export function SightlinesBoard({
  size,
  dots,
  hex = false,
  numbers,
  walls,
  seen,
  broken,
  hintLine,
  hintTargets,
  onDot,
}: {
  size: number
  dots: string
  hex?: boolean
  numbers: Map<number, number>
  walls: Set<number>
  seen: Map<number, number> | null
  broken: Set<number>
  hintLine: Set<number>
  hintTargets: Set<number>
  onDot: (cell: number) => void
}) {
  function renderDot({ value, cell }: { value: string; cell: number }) {
    const dot = value as Dot
    const number = numbers.get(cell)
    const hinted = hintTargets.has(cell)
    const label = [
      `Row ${Math.floor(cell / size) + 1} column ${(cell % size) + 1}`,
      DOT_NAME[dot],
      number !== undefined ? `number ${number}` : null,
      walls.has(cell) ? 'given' : null,
      broken.has(cell) ? 'breaks a rule' : null,
      hinted ? 'hint' : null,
    ]
      .filter(Boolean)
      .join(', ')
    return (
      <button
        key={cell}
        type="button"
        role="gridcell"
        aria-label={label}
        onClick={() => onDot(cell)}
        className={cn(
          'relative flex aspect-square w-full items-center justify-center rounded-full border-b-4 font-bold text-sl-number transition-colors',
          hex ? cn('leading-none', HEX_TEXT_CLASS[size]) : 'text-xl',
          DOT_CLASS[dot],
          dot === DOT.EMPTY &&
            hintLine.has(cell) &&
            'border-b-sl-hint-line bg-sl-hint-line',
          hinted
            ? 'ring-3 ring-sl-hint-target'
            : broken.has(cell) && 'ring-3 ring-sl-broken',
        )}
      >
        {number}
        {number !== undefined && seen && (
          <span className="absolute right-1 bottom-0 text-[0.6rem] font-medium opacity-80">
            {seen.get(cell)}
          </span>
        )}
      </button>
    )
  }
  if (hex) {
    const rows = Array.from({ length: dots.length / size }, (_, row) => row)
    const columns = Array.from({ length: size }, (_, col) => col)
    return (
      <div role="grid" aria-label="Board" className={HEX_BOARD_CLASS}>
        {rows.map((row) => (
          <div
            key={row}
            role="row"
            className={cn(
              HEX_ROW_CLASS[size],
              row % 2 === 1 && HEX_SHIFT_CLASS[size],
            )}
          >
            {columns.map((col) => (
              <div key={col} className={HEX_CELL_CLASS}>
                {renderDot({
                  value: dots[row * size + col],
                  cell: row * size + col,
                })}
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
        'grid w-full max-w-md gap-1.5 lg:max-w-[min(100%,calc(100dvh-16rem))]',
        GRID_COLUMNS_CLASS[size],
      )}
    >
      {[...dots].map((value, cell) => renderDot({ value, cell }))}
    </div>
  )
}
