import { describe, expect, it } from 'vitest'
import { HEX_GRID } from '@/games/sudoku/engine/sudoku.constants'
import {
  generateHexPuzzle,
  solvesBySingles,
} from '@/games/sudoku/engine/sudokuHex.functions'
import { encodePuzzle } from '@/games/sudoku/engine/sudokuPuzzle.functions'

describe('HEX_GRID', () => {
  it('has seven flowers of seven and no house longer than seven', () => {
    expect(HEX_GRID.cells).toBe(49)
    expect(HEX_GRID.boxes.map((box) => box.length)).toEqual([
      7, 7, 7, 7, 7, 7, 7,
    ])
    expect(Math.max(...HEX_GRID.houses.map((house) => house.length))).toBe(7)
  })
})

describe('generateHexPuzzle', () => {
  it('makes a puzzle that singles solve to its solution', () => {
    const puzzle = generateHexPuzzle(1n)
    expect(solvesBySingles(puzzle.givens)).toBe(true)
    expect(encodePuzzle(puzzle)).toBe(
      '0000000000000000100005030000270000100000060030000|2734127275634134127565634127275634134127565634156|',
    )
  })
})
