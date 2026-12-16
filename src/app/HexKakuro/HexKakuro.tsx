import { useState } from 'react'

import { HexBoard } from '@/app/HexBoard/HexBoard'
import { UNKNOWN } from '@/app/HexBoard/HexBoard.constants'
import {
  clashes,
  generateKakuro,
  IS_WHITE,
  KAKURO_SHAPE,
  RUNS,
} from '@/app/HexKakuro/HexKakuro.functions'
import { HexNumberPad } from '@/app/HexNumberPad/HexNumberPad'
import { Button } from '@/shared/ui/Button/Button'
import { BUTTON_VARIANT } from '@/shared/ui/Button/Button.constants'

export function HexKakuro() {
  const [puzzle, setPuzzle] = useState(generateKakuro)
  const [values, setValues] = useState(() => puzzle.givens)
  const [selected, setSelected] = useState<number | null>(null)
  const won = values.every((value, cell) => value === puzzle.solution[cell])
  const bad = clashes(values)
  return (
    <div className="grid gap-3">
      <p className="text-center text-sm">
        {won
          ? 'Solved!'
          : 'Fill 1–9. Each small number on a dark hex is the sum of the run in the direction it sits, with no repeats in a run.'}
      </p>
      <HexBoard
        shape={KAKURO_SHAPE}
        selected={selected}
        fill={(cell) =>
          IS_WHITE[cell]
            ? 'fill-white dark:fill-zinc-800'
            : 'fill-zinc-700 dark:fill-zinc-950'
        }
        label={(cell) =>
          IS_WHITE[cell] ? (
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
          ) : (
            RUNS.map((run, i) =>
              run.clueCell === cell ? (
                <text
                  key={i}
                  x={run.dx}
                  y={run.dy}
                  textAnchor="middle"
                  dominantBaseline="central"
                  fontSize={0.42}
                  className="pointer-events-none fill-white font-semibold"
                >
                  {puzzle.sums[i]}
                </text>
              ) : null,
            )
          )
        }
        onTap={(cell) =>
          setSelected(
            IS_WHITE[cell] && puzzle.givens[cell] === UNKNOWN ? cell : null,
          )
        }
      />
      <HexNumberPad
        max={9}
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
            const next = generateKakuro()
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
