import { describe, expect, it } from 'vitest'
import {
  HEX_EASY_SIZE,
  HEX_HARD_SIZE,
  HEX_SIZE,
} from '@/games/sightlines/engine/sightlines.constants'
import { generatePuzzle } from '@/games/sightlines/engine/sightlinesGenerator.functions'
import {
  decodePuzzle,
  encodePuzzle,
  givensOf,
} from '@/games/sightlines/engine/sightlinesPuzzle.functions'
import { ray } from '@/games/sightlines/engine/sightlinesGrid.functions'
import { solveLogically } from '@/games/sightlines/engine/sightlinesSolver.functions'

describe('hex sightlines', { timeout: 10_000 }, () => {
  it('looks along six lines of hexagons', () => {
    const grid = { size: 7, dots: '.'.repeat(84), hex: true }
    expect(
      ray({ grid, cell: 3 * 7 + 3, direction: { rowStep: -1, colStep: 1 } }),
    ).toEqual([2 * 7 + 4, 1 * 7 + 4, 5])
  })

  it('makes a 7 by 12 board that solves without guessing', () => {
    const puzzle = generatePuzzle({ size: HEX_SIZE, seed: 1n })
    expect(puzzle.solution.dots).toHaveLength(84)
    const solved = solveLogically({
      start: givensOf(puzzle),
      numbers: puzzle.numbers,
    })
    expect(solved?.dots).toBe(puzzle.solution.dots)
    expect(decodePuzzle(encodePuzzle(puzzle))).toEqual(puzzle)
  })

  it.each([
    [HEX_EASY_SIZE, 40],
    [HEX_HARD_SIZE, 126],
  ])('makes the size %i board with %i cells', (size, cells) => {
    const puzzle = generatePuzzle({ size, seed: 1n })
    expect(puzzle.solution.dots).toHaveLength(cells)
    expect(
      solveLogically({ start: givensOf(puzzle), numbers: puzzle.numbers })
        ?.dots,
    ).toBe(puzzle.solution.dots)
  })
})
