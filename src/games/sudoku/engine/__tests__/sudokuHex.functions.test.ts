import { describe, expect, it } from 'vitest'
import {
  DIFFICULTY,
  HEX_ADJACENT,
  HEX_GRID,
} from '@/games/sudoku/engine/sudoku.constants'
import {
  generateHexPuzzle,
  generateKillerHexPuzzle,
  solvesBySingles,
} from '@/games/sudoku/engine/sudokuHex.functions'
import { encodePuzzle } from '@/games/sudoku/engine/sudokuPuzzle.functions'
import { countSolutions } from '@/games/sudoku/engine/sudokuSolver.functions'

describe('HEX_GRID', () => {
  it('has seven flowers of seven and no house longer than seven', () => {
    expect(HEX_GRID.cells).toBe(49)
    expect(HEX_GRID.boxes.map((box) => box.length)).toEqual([
      7, 7, 7, 7, 7, 7, 7,
    ])
    expect(Math.max(...HEX_GRID.houses.map((house) => house.length))).toBe(7)
  })

  it('gives every cell between three and six neighbours', () => {
    expect(Math.min(...HEX_ADJACENT.map((cells) => cells.length))).toBe(3)
    expect(Math.max(...HEX_ADJACENT.map((cells) => cells.length))).toBe(6)
  })
})

describe('generateHexPuzzle', () => {
  it('makes a puzzle that singles solve, with more givens when easier', () => {
    const easy = generateHexPuzzle({ seed: 1n, difficulty: DIFFICULTY.EASY })
    const hard = generateHexPuzzle({ seed: 1n, difficulty: DIFFICULTY.HARD })
    expect(solvesBySingles(hard.givens)).toBe(true)
    expect(easy.givens.filter((value) => value !== 0).length).toBe(
      hard.givens.filter((value) => value !== 0).length + 10,
    )
    expect(encodePuzzle(hard)).toBe(
      '0000000000000000100005030000270000100000060030000|2734127275634134127565634127275634134127565634156|',
    )
  })
})

describe('generateKillerHexPuzzle', () => {
  it('makes a killer puzzle with exactly one solution', () => {
    const puzzle = generateKillerHexPuzzle({
      seed: 1n,
      difficulty: DIFFICULTY.MEDIUM,
    })
    expect(countSolutions({ givens: puzzle.givens, cages: puzzle.cages })).toBe(
      1,
    )
    expect(encodePuzzle(puzzle)).toBe(
      '0000000000000000000000000000000000000000000000000|2734127275634134127565634127275634134127565634156|12:37,42,43;12:23,24,30;10:16,17,18;9:26,32,33;15:15,21,22;17:39,45,48;7:5,12,13;11:31,38,44;7:0,3,4;12:7,8,14;12:19,20,25;7:6;14:2,9,10;5:47;3:11;12:40,41,46;8:27,34;13:28,29,36;3:35;7:1',
    )
  })
})
