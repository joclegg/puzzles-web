import { EMPTY } from '@/games/crossword/engine/crossword.constants'
import type { Puzzle } from '@/games/crossword/engine/crossword.types'
import {
  HEX_POINTS,
  HEX_RADIUS,
  HEX_WIDTH,
} from '@/games/crossword/ui/CrosswordHexBoard/CrosswordHexBoard.constants'
import { cn } from '@/shared/lib/utils.functions'

export function CrosswordHexBoard({
  puzzle,
  entries,
  selected,
  wordCells,
  wrong,
  onCell,
}: {
  puzzle: Puzzle
  entries: string[]
  selected: number
  wordCells: Set<number>
  wrong: Set<number>
  onCell: (cell: number) => void
}) {
  const width = (2 * puzzle.size + 1) * HEX_WIDTH + 2
  const height = 3 * HEX_RADIUS * puzzle.size + 2 * HEX_RADIUS + 2
  return (
    <svg
      role="grid"
      aria-label="Board"
      viewBox={`-1 -1 ${width} ${height}`}
      className="w-full select-none"
    >
      {puzzle.coords.map((coord, cell) => {
        const x = ((coord.column + 1) * HEX_WIDTH) / 2
        const y = HEX_RADIUS + coord.row * 1.5 * HEX_RADIUS
        if (!puzzle.isWhite[cell]) {
          return (
            <polygon
              key={cell}
              role="gridcell"
              aria-label="empty"
              points={HEX_POINTS}
              transform={`translate(${x} ${y})`}
              className="fill-transparent stroke-cw-line/15 stroke-[0.5]"
            />
          )
        }
        const entry = entries[cell]
        const number = puzzle.numbers.get(cell)
        const isWrong = wrong.has(cell)
        return (
          <g
            key={cell}
            role="gridcell"
            tabIndex={-1}
            data-testid={`cell_r${coord.row + 1}c${coord.column + 1}`}
            aria-label={[
              `Row ${coord.row + 1} column ${coord.column + 1}`,
              entry === EMPTY ? 'empty' : entry,
              isWrong ? 'wrong' : null,
              cell === selected ? 'selected' : null,
            ]
              .filter(Boolean)
              .join(', ')}
            aria-selected={cell === selected}
            transform={`translate(${x} ${y})`}
            onMouseDown={(event) => event.preventDefault()}
            onClick={() => onCell(cell)}
            className="cursor-pointer outline-none"
          >
            <polygon
              points={HEX_POINTS}
              className={cn(
                'fill-cw-background stroke-cw-line stroke-[0.8]',
                cell === selected
                  ? 'fill-cw-selected'
                  : wordCells.has(cell) && 'fill-cw-word',
              )}
            />
            {number !== undefined && (
              <text
                x={-4.2}
                y={-3.2}
                textAnchor="middle"
                className="fill-cw-number text-[4px]"
              >
                {number}
              </text>
            )}
            <text
              y={4}
              textAnchor="middle"
              className={cn(
                'fill-cw-letter text-[10px] font-semibold uppercase',
                isWrong && 'fill-cw-wrong',
              )}
            >
              {entry === EMPTY ? '' : entry}
            </text>
          </g>
        )
      })}
    </svg>
  )
}
