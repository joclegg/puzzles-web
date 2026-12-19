import { NOTE_COLOURS } from '@/games/mines/ui/MinesNotesLayer/MinesNotesLayer.constants'
import type { Level } from '@/games/mines/engine/mines.types'
import {
  CELL_CLASS,
  GRID_CLASS,
  ZOOMED_CELL_CLASS,
} from '@/games/mines/ui/MinesBoard/MinesBoard.constants'
import { cn } from '@/shared/lib/utils.functions'

export function MinesNotesLayer({
  columns,
  cells,
  level,
  zoomed,
  marks,
  cages,
}: {
  columns: number
  cells: number
  level: Level
  zoomed: boolean
  marks: ReadonlySet<string>
  cages: ReadonlySet<string>
}) {
  return (
    <div
      aria-hidden
      className={cn(
        'pointer-events-none absolute top-0 left-0 grid w-max gap-px p-1',
        GRID_CLASS[level],
      )}
    >
      {Array.from({ length: cells }, (_, cell) => {
        const column = cell % columns
        const first = NOTE_COLOURS.findIndex((_, colour) =>
          marks.has(`${colour}:${cell}`),
        )
        const present = NOTE_COLOURS.flatMap((_, colour) =>
          marks.has(`${colour}:${cell}`) || cages.has(`${colour}:${cell}`)
            ? [colour]
            : [],
        )
        return (
          <div
            key={cell}
            className={cn(
              'relative',
              zoomed ? ZOOMED_CELL_CLASS : CELL_CLASS[level],
            )}
          >
            {NOTE_COLOURS.map((it, colour) => {
              const inset = { inset: `${present.indexOf(colour) * 3}px` }
              if (marks.has(`${colour}:${cell}`)) {
                return (
                  <div
                    key={it.id}
                    style={inset}
                    className={cn(
                      'absolute rounded-[3px] border-[3px]',
                      it.edge,
                      colour === first && it.tint,
                    )}
                  />
                )
              }
              if (!cages.has(`${colour}:${cell}`)) {
                return null
              }
              return (
                <div
                  key={it.id}
                  style={inset}
                  className={cn(
                    'absolute border-0 border-dashed',
                    it.edge,
                    !cages.has(`${colour}:` + (cell - columns)) &&
                      'border-t-[3px]',
                    !cages.has(`${colour}:` + (cell + columns)) &&
                      'border-b-[3px]',
                    (column === 0 || !cages.has(`${colour}:` + (cell - 1))) &&
                      'border-l-[3px]',
                    (column === columns - 1 ||
                      !cages.has(`${colour}:` + (cell + 1))) &&
                      'border-r-[3px]',
                  )}
                />
              )
            })}
          </div>
        )
      })}
    </div>
  )
}
