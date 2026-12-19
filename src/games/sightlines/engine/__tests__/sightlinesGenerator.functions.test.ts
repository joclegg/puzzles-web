import { describe, expect, it } from 'vitest'

import { epochDay } from '@/shared/lib/date.functions'
import {
  DAILY_SEED_SPREAD,
  HEX_SIZE,
  SQUARE_SIZES,
} from '@/games/sightlines/engine/sightlines.constants'
import { generatePuzzle } from '@/games/sightlines/engine/sightlinesGenerator.functions'
import { seenAll } from '@/games/sightlines/engine/sightlinesGrid.functions'
import {
  decodePuzzle,
  encodePuzzle,
  givensOf,
} from '@/games/sightlines/engine/sightlinesPuzzle.functions'
import { solveLogically } from '@/games/sightlines/engine/sightlinesSolver.functions'

const EXPECTED: Record<number, string> = {
  4: '4;.2..12.....X.XX.;RBBRBBRRRRRRRRRR',
  5: '5;4..4X....1.2.......2X.XXX;BBBBRBBRBBRBRRRRRBBBRRRRR',
  6: '6;.1....2..1...23........6....3.434.X4;BBRRRRBRBBRBBBBRBBRRRBBBBRBRBBBBBBRB',
  7: '7;..6..35.3...4......3.........X.3....X1..1.4..25..;BBBBRBBRBBRBBBBBBBRBBBRBBBRBBRRBBRBBRBRBBRBRBBBRR',
  8: '8;3..3X.X..2X5.3......3.XX...........3...X2.85.6...X....5..3....41;BRBBRRRRBBRBBBBRBBRBBRRRBRBRBRRRRBBBRBBRBRBBBBBRBRBRBBBRBBBBRRBB',
  9: '9;X.......7...5.4..1X.5....X.X...53....5X..X5....7.....2...5...3...65....1..5..6...;RRBBBBBBBRRBBBBRRBRBBBRRRRRRRBRBBBBRBBRRBRBRRBBBBBRBBBBBBBRBBBRBBBBRBBRBBBBRBBBBB',
  10: '7h;X.X.....XX.5.21.X..3X......12..53......2..X.57....7..X.31....4.5654..4....4...2.....;RRRRRBRRRRRBBBBRRRRBRBRRRRBBBRBBBRRBRBRBBRRRBBRRRRBBBRRBBRBRRBBBBBBRBBBRRRBBBRBBBRBB',
}

describe('generatePuzzle', { timeout: 10_000 }, () => {
  it.each([...SQUARE_SIZES, HEX_SIZE])(
    'makes a %i grid whose numbers are right and logic solves',
    (size) => {
      const puzzle = generatePuzzle({ size, seed: BigInt(size) })

      for (const [cell, number] of puzzle.numbers) {
        expect(number).toBe(seenAll({ grid: puzzle.solution, cell }))
        expect(number).toBeLessThanOrEqual(size)
      }
      expect(
        solveLogically({ start: givensOf(puzzle), numbers: puzzle.numbers }),
      ).toEqual(puzzle.solution)
    },
  )

  it.each([...SQUARE_SIZES, HEX_SIZE])(
    'makes the fixed %i grid for its seed',
    (size) => {
      expect(encodePuzzle(generatePuzzle({ size, seed: BigInt(size) }))).toBe(
        EXPECTED[size],
      )
    },
  )

  it.each([
    [4, '4;..X...X.44.24..X;BBRBBBRBBBRBBBRR'],
    [
      6,
      '6;.4......4.43..2...11.2.X..X..X.X....;BBBBRBBBBRBBRRBRBBBBRBBRRRRBBRRRRRRR',
    ],
  ])('makes the fixed daily %i puzzle for a date', (size, expected) => {
    const seed =
      BigInt(epochDay('2026-10-25')) * DAILY_SEED_SPREAD + BigInt(size)

    expect(encodePuzzle(generatePuzzle({ size, seed }))).toBe(expected)
  })

  it.each([1n, 2n, 3n])('round-trips seed %i through its encoding', (seed) => {
    const puzzle = generatePuzzle({ size: 6, seed })

    expect(encodePuzzle(decodePuzzle(encodePuzzle(puzzle)))).toBe(
      encodePuzzle(puzzle),
    )
  })
})
