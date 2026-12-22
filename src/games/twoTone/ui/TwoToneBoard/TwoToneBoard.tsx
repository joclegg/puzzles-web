import { cn } from '@/shared/lib/utils.functions'
import { TILE } from '@/games/twoTone/engine/twoTone.constants'
import type { Tile } from '@/games/twoTone/engine/twoTone.types'
import {
  GRID_COLUMNS_CLASS,
  HEX_BOARD_CLASS,
  HEX_CELL_CLASS,
  HEX_EDGE_CLASS,
  HEX_FACE_CLASS,
  HEX_FACE_COLOUR_CLASS,
  HEX_LAYER_CLASS,
  HEX_ROW_CLASS,
  HEX_SHIFT_CLASS,
  HEX_TILE_CLASS,
  TILE_CLASS,
  TILE_NAME,
} from '@/games/twoTone/ui/TwoToneBoard/TwoToneBoard.constants'

export function TwoToneBoard({
  size,
  tiles,
  hex = false,
  givens,
  showGivens,
  broken,
  wrong,
  hintLine,
  hintTargets,
  hintTwin,
  onTile,
}: {
  size: number
  tiles: string
  hex?: boolean
  givens: string
  showGivens: boolean
  broken: Set<number>
  wrong: Set<number>
  hintLine: Set<number>
  hintTargets: Set<number>
  hintTwin: Set<number>
  onTile: (cell: number) => void
}) {
  function renderTile({ value, cell }: { value: string; cell: number }) {
    const tile = value as Tile
    const given = givens[cell] !== TILE.EMPTY
    const marked = broken.has(cell) || wrong.has(cell)
    const hinted = hintTargets.has(cell)
    const label = [
      `Row ${Math.floor(cell / size) + 1} column ${(cell % size) + 1}`,
      TILE_NAME[tile],
      given ? 'given' : null,
      broken.has(cell) ? 'breaks a rule' : null,
      wrong.has(cell) ? 'wrong colour' : null,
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
        onClick={() => onTile(cell)}
        className={cn(
          hex ? HEX_TILE_CLASS : 'relative rounded-md border-b-4',
          'transition-colors',
          !hex && TILE_CLASS[tile],
          tile === TILE.EMPTY &&
            hintLine.has(cell) &&
            'border-b-tt-hint-line bg-tt-hint-line',
          !hex &&
            (hinted || hintTwin.has(cell)
              ? 'ring-3 ring-tt-hint-target'
              : marked && 'ring-3 ring-tt-broken'),
          hex &&
            (hinted || hintTwin.has(cell)
              ? 'bg-tt-hint-target'
              : marked && 'bg-tt-broken'),
        )}
      >
        {hex && (
          <>
            <span
              aria-hidden
              className={cn(
                HEX_LAYER_CLASS,
                HEX_EDGE_CLASS[tile],
                tile === TILE.EMPTY && hintLine.has(cell) && 'bg-tt-hint-line',
              )}
            />
            <span
              aria-hidden
              className={cn(
                HEX_FACE_CLASS,
                HEX_FACE_COLOUR_CLASS[tile],
                tile === TILE.EMPTY && hintLine.has(cell) && 'bg-tt-hint-line',
              )}
            />
          </>
        )}
        {given && showGivens && (
          <span className="absolute inset-0 m-auto size-1.5 rounded-full bg-white/60" />
        )}
      </button>
    )
  }
  if (hex) {
    const rows = Array.from({ length: tiles.length / size }, (_, row) => row)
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
                {renderTile({
                  value: tiles[row * size + col],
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
        'grid aspect-square w-full max-w-md gap-1 sm:gap-1.5 lg:max-w-[min(100%,calc(100dvh-16rem))]',
        GRID_COLUMNS_CLASS[size],
      )}
    >
      {[...tiles].map((value, cell) => renderTile({ value, cell }))}
    </div>
  )
}
