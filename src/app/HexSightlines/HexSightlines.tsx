import { useState } from 'react'

import { HexBoard } from '@/app/HexBoard/HexBoard'
import { UNKNOWN } from '@/app/HexBoard/HexBoard.constants'
import {
  BLUE,
  generateSightlines,
  givens,
  RED,
  seenFrom,
  SIGHTLINES_SHAPE,
} from '@/app/HexSightlines/HexSightlines.functions'
import { Button } from '@/shared/ui/Button/Button'
import { BUTTON_VARIANT } from '@/shared/ui/Button/Button.constants'

const NEXT: Record<number, number> = {
  [UNKNOWN]: BLUE,
  [BLUE]: RED,
  [RED]: UNKNOWN,
}

export function HexSightlines() {
  const [puzzle, setPuzzle] = useState(generateSightlines)
  const [values, setValues] = useState(() => givens(puzzle))
  const won = values.every((value, cell) => value === puzzle.solution[cell])
  const fixed = (cell: number) =>
    puzzle.numbers.has(cell) || puzzle.walls.has(cell)
  return (
    <div className="grid gap-3">
      <p className="text-center text-sm">
        {won
          ? 'Solved!'
          : 'Tap a dot: blue, red, empty. A number counts the blue dots it sees along all 6 directions; red blocks the view.'}
      </p>
      <HexBoard
        shape={SIGHTLINES_SHAPE}
        fill={(cell) =>
          values[cell] === BLUE
            ? 'fill-sky-500'
            : values[cell] === RED
              ? fixed(cell)
                ? 'fill-rose-700'
                : 'fill-rose-500'
              : 'fill-muted'
        }
        label={(cell) => {
          const number = puzzle.numbers.get(cell)
          if (number === undefined) {
            return null
          }
          const over =
            values.every((it) => it !== UNKNOWN) &&
            seenFrom(values, cell) !== number
          return (
            <text
              textAnchor="middle"
              dominantBaseline="central"
              fontSize={1}
              className={
                over
                  ? 'pointer-events-none fill-yellow-200 font-bold'
                  : 'pointer-events-none fill-white font-bold'
              }
            >
              {number}
            </text>
          )
        }}
        onTap={(cell) => {
          if (fixed(cell) || won) {
            return
          }
          setValues(
            values.map((value, it) => (it === cell ? NEXT[value] : value)),
          )
        }}
      />
      <div className="flex justify-center">
        <Button
          variant={BUTTON_VARIANT.OUTLINE}
          onClick={() => {
            const next = generateSightlines()
            setPuzzle(next)
            setValues(givens(next))
          }}
        >
          New puzzle
        </Button>
      </div>
    </div>
  )
}
