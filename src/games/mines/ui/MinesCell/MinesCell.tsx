import { Bomb, Flag } from 'lucide-react'
import { useRef } from 'react'

import {
  HEX_EDGE_CLASS,
  HEX_FACE_CLASS,
  HEX_HINT_LAYER_CLASS,
  HEX_LAYER_CLASS,
  LONG_PRESS_MS,
  NUMBER_CLASS,
} from '@/games/mines/ui/MinesCell/MinesCell.constants'
import { cn } from '@/shared/lib/utils.functions'

export function MinesCell({
  row,
  column,
  columns,
  opened,
  flagged,
  mine,
  exploded,
  number,
  showMine,
  hinted,
  hex = false,
  className,
  onOpen,
  onFlag,
}: {
  row: number
  column: number
  columns: number
  opened: boolean
  flagged: boolean
  mine: boolean
  exploded: boolean
  number: number
  showMine: boolean
  hinted: boolean
  hex?: boolean
  className: string
  onOpen: () => void
  onFlag: () => void
}) {
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null)
  const pressed = useRef(false)
  const state = opened
    ? number === 0
      ? 'open'
      : String(number)
    : flagged
      ? 'flagged'
      : showMine && mine
        ? 'mine'
        : 'hidden'

  function cancel() {
    if (timer.current !== null) {
      clearTimeout(timer.current)
      timer.current = null
    }
  }

  return (
    <button
      type="button"
      data-cell={row * columns + column}
      aria-label={`Row ${row + 1}, column ${column + 1}, ${state}`}
      className={cn(
        'flex touch-manipulation items-center justify-center font-bold select-none',
        hex && 'relative',
        hex && (hinted ? 'bg-mn-hint' : 'bg-mn-line'),
        !hex &&
          (opened
            ? 'bg-mn-open ring-1 ring-mn-line ring-inset'
            : 'rounded-[3px] bg-mn-hidden shadow-[inset_-2px_-2px_0_var(--mn-hidden-edge)]'),
        !hex && exploded && 'bg-mn-exploded',
        !hex && flagged && showMine && !mine && 'bg-mn-wrong/40',
        !hex && hinted && 'ring-3 ring-mn-hint ring-inset',
        opened && NUMBER_CLASS[number],
        className,
      )}
      onPointerDown={() => {
        pressed.current = false
        cancel()
        timer.current = setTimeout(() => {
          pressed.current = true
          onFlag()
        }, LONG_PRESS_MS)
      }}
      onPointerUp={cancel}
      onPointerLeave={cancel}
      onPointerCancel={cancel}
      onContextMenu={(event) => {
        event.preventDefault()
        cancel()
        if (!pressed.current) {
          onFlag()
        }
        pressed.current = false
      }}
      onClick={() => {
        if (pressed.current) {
          pressed.current = false
          return
        }
        onOpen()
      }}
    >
      {hex && (
        <span
          aria-hidden
          className={cn(
            hinted ? HEX_HINT_LAYER_CLASS : HEX_LAYER_CLASS,
            opened
              ? exploded
                ? 'bg-mn-exploded'
                : 'bg-mn-open'
              : flagged && showMine && !mine
                ? 'bg-mn-wrong'
                : HEX_EDGE_CLASS,
          )}
        >
          {!opened && <span className={HEX_FACE_CLASS} />}
        </span>
      )}
      {opened && number > 0 && <span className="relative">{number}</span>}
      {!opened && flagged && (
        <Flag
          aria-hidden
          className="relative size-[60%] fill-mn-flag text-mn-flag"
        />
      )}
      {!opened && !flagged && showMine && mine && (
        <Bomb aria-hidden className="relative size-[60%] text-mn-mine" />
      )}
    </button>
  )
}
