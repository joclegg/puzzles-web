import { useState } from 'react'

import { HexBoard } from '@/app/HexBoard/HexBoard'
import { UNKNOWN } from '@/app/HexBoard/HexBoard.constants'
import {
  clashes,
  DIGITS,
  FLOWER_OF,
  generateSudoku,
  SUDOKU_SHAPE,
} from '@/app/HexSudoku/HexSudoku.functions'
import { HexNumberPad } from '@/app/HexNumberPad/HexNumberPad'
import { Button } from '@/shared/ui/Button/Button'
import { BUTTON_VARIANT } from '@/shared/ui/Button/Button.constants'

const FLOWER_FILL = [
  'fill-amber-100 dark:fill-amber-900',
  'fill-blue-100 dark:fill-blue-900',
  'fill-lime-100 dark:fill-lime-900',
  'fill-fuchsia-100 dark:fill-fuchsia-900',
  'fill-rose-100 dark:fill-rose-900',
  'fill-cyan-100 dark:fill-cyan-900',
  'fill-stone-200 dark:fill-stone-700',
]

export function HexSudoku() {
  const [puzzle, setPuzzle] = useState(generateSudoku)
  const [values, setValues] = useState(() => puzzle.givens)
  const [selected, setSelected] = useState<number | null>(null)
  const won = values.every((value, cell) => value === puzzle.solution[cell])
  const bad = clashes(values)
  return (
    <div className="grid gap-3">
      <p className="text-center text-sm">
        {won
          ? 'Solved!'
          : 'Fill 1–7. Each coloured flower of 7 holds 1–7 once, and no digit repeats along any straight line in the 3 directions.'}
      </p>
      <HexBoard
        shape={SUDOKU_SHAPE}
        selected={selected}
        fill={(cell) => FLOWER_FILL[FLOWER_OF[cell]]}
        label={(cell) =>
          values[cell] === UNKNOWN ? null : (
            <text
              textAnchor="middle"
              dominantBaseline="central"
              fontSize={0.95}
              className={
                puzzle.givens[cell] !== UNKNOWN
                  ? 'pointer-events-none fill-foreground font-bold'
                  : bad.has(cell)
                    ? 'pointer-events-none fill-rose-600'
                    : 'pointer-events-none fill-sky-700 dark:fill-sky-300'
              }
            >
              {values[cell]}
            </text>
          )
        }
        onTap={(cell) =>
          setSelected(puzzle.givens[cell] === UNKNOWN ? cell : null)
        }
      />
      <HexNumberPad
        max={DIGITS}
        onPick={(digit) => {
          if (selected === null || won) {
            return
          }
          setValues(
            values.map((value, it) => (it === selected ? digit : value)),
          )
        }}
      />
      <div className="flex justify-center">
        <Button
          variant={BUTTON_VARIANT.OUTLINE}
          onClick={() => {
            const next = generateSudoku()
            setPuzzle(next)
            setValues(next.givens)
            setSelected(null)
          }}
        >
          New puzzle
        </Button>
      </div>
    </div>
  )
}
