import { useState } from 'react'

import { HexBoard } from '@/app/HexBoard/HexBoard'
import { UNKNOWN } from '@/app/HexBoard/HexBoard.constants'
import {
  brokenCells,
  generateTwoTone,
  TONE_BLUE,
  TONE_RED,
  TWO_TONE_SHAPE,
} from '@/app/HexTwoTone/HexTwoTone.functions'
import { Button } from '@/shared/ui/Button/Button'
import { BUTTON_VARIANT } from '@/shared/ui/Button/Button.constants'

const NEXT: Record<number, number> = {
  [UNKNOWN]: TONE_RED,
  [TONE_RED]: TONE_BLUE,
  [TONE_BLUE]: UNKNOWN,
}

export function HexTwoTone() {
  const [puzzle, setPuzzle] = useState(generateTwoTone)
  const [values, setValues] = useState(() => puzzle.givens)
  const won = values.every((value, cell) => value === puzzle.solution[cell])
  const broken = brokenCells(values)
  return (
    <div className="grid gap-3">
      <p className="text-center text-sm">
        {won
          ? 'Solved!'
          : 'Tap a tile: red, blue, empty. No three of a colour in a row along any of the 3 directions, and every line is half and half (odd lines differ by one).'}
      </p>
      <HexBoard
        shape={TWO_TONE_SHAPE}
        fill={(cell) =>
          values[cell] === TONE_RED
            ? 'fill-rose-500'
            : values[cell] === TONE_BLUE
              ? 'fill-sky-500'
              : 'fill-muted'
        }
        label={(cell) =>
          puzzle.givens[cell] !== UNKNOWN || broken.has(cell) ? (
            <circle
              r={0.18}
              className={
                broken.has(cell)
                  ? 'pointer-events-none fill-yellow-300'
                  : 'pointer-events-none fill-white/70'
              }
            />
          ) : null
        }
        onTap={(cell) => {
          if (puzzle.givens[cell] !== UNKNOWN || won) {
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
            const next = generateTwoTone()
            setPuzzle(next)
            setValues(next.givens)
          }}
        >
          New puzzle
        </Button>
      </div>
    </div>
  )
}
