import { describe, expect, it } from 'vitest'
import { HEX_SIZE } from '@/games/sightlines/engine/sightlines.constants'
import { generatePuzzle } from '@/games/sightlines/engine/sightlinesGenerator.functions'
import {
  decodePuzzle,
  encodePuzzle,
  givensOf,
} from '@/games/sightlines/engine/sightlinesPuzzle.functions'
import { ray } from '@/games/sightlines/engine/sightlinesGrid.functions'
import { solveLogically } from '@/games/sightlines/engine/sightlinesSolver.functions'

describe('hex sightlines', () => {
  it('looks along six lines of hexagons', () => {
    const grid = { size: 7, dots: '.'.repeat(84), hex: true }
    expect(
      ray({ grid, cell: 3 * 7 + 3, direction: { rowStep: -1, colStep: 1 } }),
    ).toEqual([2 * 7 + 4, 1 * 7 + 4, 5])
  })

  it('makes a 7 by 12 board that solves without guessing', () => {
    for (const seed of [1n, 2n, 3n]) {
      const puzzle = generatePuzzle({ size: HEX_SIZE, seed })
      expect(puzzle.solution.dots).toHaveLength(84)
      const solved = solveLogically({
        start: givensOf(puzzle),
        numbers: puzzle.numbers,
      })
      expect(solved?.dots).toBe(puzzle.solution.dots)
      expect(decodePuzzle(encodePuzzle(puzzle))).toEqual(puzzle)
    }
  })
})
