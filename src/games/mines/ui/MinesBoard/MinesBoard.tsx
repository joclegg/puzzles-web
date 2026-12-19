import type { Level, MinesGame } from '@/games/mines/engine/mines.types'
import { numberAt } from '@/games/mines/engine/mines.functions'
import {
  CELL_CLASS,
  GRID_CLASS,
  HEX_OVERLAP_CLASS,
  HEX_ROW_CLASS,
  HEX_SHIFT_CLASS,
  ZOOMED_CELL_CLASS,
} from '@/games/mines/ui/MinesBoard/MinesBoard.constants'
import { MinesCell } from '@/games/mines/ui/MinesCell/MinesCell'
import { cn } from '@/shared/lib/utils.functions'

export function MinesBoard({
  game,
  level,
  showMines,
  zoomed,
  flagTargets,
  onOpen,
  onFlag,
}: {
  game: MinesGame
  level: Level
  showMines: boolean
  zoomed: boolean
  flagTargets: readonly number[]
  onOpen: (cell: number) => void
  onFlag: (cell: number) => void
}) {
  const hinted = new Set([...(game.hint?.cells ?? []), ...flagTargets])
  const { columns } = game.board
  function cellAt(cell: number) {
    return (
      <MinesCell
        key={cell}
        row={Math.floor(cell / columns)}
        column={cell % columns}
        columns={columns}
        opened={game.opened[cell]}
        flagged={game.flagged[cell]}
        mine={game.board.mines[cell]}
        exploded={game.exploded === cell}
        number={numberAt({ game, cell })}
        showMine={showMines || game.exploded === cell}
        hinted={hinted.has(cell)}
        hex={game.board.hex}
        className={
          zoomed && !game.board.hex ? ZOOMED_CELL_CLASS : CELL_CLASS[level]
        }
        onOpen={() => onOpen(cell)}
        onFlag={() => onFlag(cell)}
      />
    )
  }
  if (game.board.hex) {
    return (
      <div
        aria-label="Board"
        role="group"
        className={cn('w-max rounded-lg bg-mn-line p-1', GRID_CLASS[level])}
      >
        {Array.from({ length: game.board.rows }, (_, row) => (
          <div
            key={row}
            className={cn(
              HEX_ROW_CLASS,
              row > 0 && HEX_OVERLAP_CLASS[level],
              row % 2 === 1 && HEX_SHIFT_CLASS[level],
            )}
          >
            {Array.from({ length: columns }, (_, column) =>
              cellAt(row * columns + column),
            )}
          </div>
        ))}
      </div>
    )
  }
  return (
    <div
      aria-label="Board"
      role="group"
      className={cn(
        'grid w-max gap-px rounded-lg bg-mn-line p-1',
        GRID_CLASS[level],
      )}
    >
      {game.board.mines.map((_, cell) => cellAt(cell))}
    </div>
  )
}
