import { describe, expect, it } from 'vitest'
import {
  HEX_EASY_SIZE,
  HEX_HARD_SIZE,
} from '@/games/kakuro/engine/kakuro.constants'
import { generateHexPuzzle } from '@/games/kakuro/engine/kakuroHex.functions'
import {
  decodePuzzle,
  encodePuzzle,
} from '@/games/kakuro/engine/kakuroPuzzle.functions'

describe('hex kakuro', () => {
  it('makes runs in three directions of two to nine cells', () => {
    const puzzle = generateHexPuzzle({ size: HEX_HARD_SIZE, seed: 1n })
    expect(puzzle.runs).toHaveLength(37)
    expect(
      puzzle.runs.every(
        (run) => run.cells.length >= 2 && run.cells.length <= 9,
      ),
    ).toBe(true)
    expect(new Set(puzzle.runs.map((run) => run.direction)).size).toBe(3)
  })

  it('makes a fixed puzzle for its seed that round-trips', () => {
    const puzzle = generateHexPuzzle({ size: HEX_HARD_SIZE, seed: 1n })
    expect(decodePuzzle(encodePuzzle(puzzle))).toEqual(puzzle)
    expect(encodePuzzle(puzzle)).toBe(
      '8h;00000000081962000162375008546970074958200324758007100620056049100735168005687230071943500431960000000000;13,17,21,28,29,36,37,41,53,68,83,86',
    )
  })

  it('gives twelve more cells on easy than on hard', () => {
    const easy = generateHexPuzzle({ size: HEX_EASY_SIZE, seed: 1n })
    const hard = generateHexPuzzle({ size: HEX_HARD_SIZE, seed: 1n })
    expect(easy.solution).toEqual(hard.solution)
    expect(easy.givens.size - hard.givens.size).toBe(12)
  })
})
