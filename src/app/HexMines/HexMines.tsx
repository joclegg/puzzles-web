import { useState } from 'react'

import { HexBoard } from '@/app/HexBoard/HexBoard'
import {
  countAround,
  MINE_COUNT,
  MINES_SHAPE,
  minesWon,
  newMines,
  openCell,
  toggleFlag,
} from '@/app/HexMines/HexMines.functions'
import { cn } from '@/shared/lib/utils.functions'
import { Button } from '@/shared/ui/Button/Button'
import { BUTTON_VARIANT } from '@/shared/ui/Button/Button.constants'

export function HexMines() {
  const [state, setState] = useState(newMines)
  const [flagMode, setFlagMode] = useState(false)
  const won = minesWon(state)
  const status = state.lost
    ? 'Boom. You hit a mine.'
    : won
      ? 'Cleared!'
      : `${MINE_COUNT - state.flags.size} mines left. Each number counts the 6 cells around it.`
  return (
    <div className="grid gap-3">
      <p className="text-center text-sm">{status}</p>
      <HexBoard
        shape={MINES_SHAPE}
        fill={(cell) =>
          state.open.has(cell)
            ? state.mines?.has(cell)
              ? 'fill-rose-500'
              : 'fill-zinc-100 dark:fill-zinc-900'
            : state.lost && state.mines?.has(cell)
              ? 'fill-rose-300'
              : 'fill-zinc-400 dark:fill-zinc-600'
        }
        label={(cell) => {
          const text = state.flags.has(cell)
            ? '⚑'
            : state.open.has(cell) && state.mines && !state.mines.has(cell)
              ? countAround(state.mines, cell) || ''
              : ''
          return (
            <text
              textAnchor="middle"
              dominantBaseline="central"
              fontSize={0.9}
              className="pointer-events-none fill-foreground font-semibold"
            >
              {text}
            </text>
          )
        }}
        onTap={(cell) =>
          setState((current) =>
            flagMode ? toggleFlag(current, cell) : openCell(current, cell),
          )
        }
        onAltTap={(cell) => setState((current) => toggleFlag(current, cell))}
      />
      <div className="flex justify-center gap-2">
        <Button
          variant={BUTTON_VARIANT.OUTLINE}
          className={cn(flagMode && 'bg-primary text-primary-foreground')}
          onClick={() => setFlagMode(!flagMode)}
        >
          Flag mode {flagMode ? 'on' : 'off'}
        </Button>
        <Button
          variant={BUTTON_VARIANT.OUTLINE}
          onClick={() => setState(newMines())}
        >
          New board
        </Button>
      </div>
    </div>
  )
}
