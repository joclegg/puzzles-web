import type { Level, MinesGame } from '@/games/mines/engine/mines.types'
import { numberAt } from '@/games/mines/engine/mines.functions'
import {
  CELL_CLASS,
  GRID_CLASS,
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
  cellClass,
}: {
  game: MinesGame
  level: Level
  showMines: boolean
  zoomed: boolean
  flagTargets: readonly number[]
  onOpen: (cell: number) => void
  onFlag: (cell: number) => void
  cellClass?: (cell: number) => string | undefined
}) {
  const hinted = new Set([...(game.hint?.cells ?? []), ...flagTargets])
  return (
    <div
      aria-label="Board"
      role="group"
      className={cn(
        'grid w-max gap-px rounded-lg bg-mn-line p-1',
        GRID_CLASS[level],
      )}
    >
      {game.board.mines.map((mine, cell) => (
        <MinesCell
          key={cell}
          row={Math.floor(cell / game.board.columns)}
          column={cell % game.board.columns}
          columns={game.board.columns}
          opened={game.opened[cell]}
          flagged={game.flagged[cell]}
          mine={mine}
          exploded={game.exploded === cell}
          number={numberAt({ game, cell })}
          showMine={showMines || game.exploded === cell}
          hinted={hinted.has(cell)}
          className={cn(
            zoomed ? ZOOMED_CELL_CLASS : CELL_CLASS[level],
            cellClass?.(cell),
          )}
          onOpen={() => onOpen(cell)}
          onFlag={() => onFlag(cell)}
        />
      ))}
    </div>
  )
}
