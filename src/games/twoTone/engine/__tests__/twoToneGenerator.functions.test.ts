import { describe, expect, it } from 'vitest'

import {
  DAILY_SEED_SPREAD,
  SQUARE_SIZES,
} from '@/games/twoTone/engine/twoTone.constants'
import {
  decodePuzzle,
  encodePuzzle,
  generatePuzzle,
} from '@/games/twoTone/engine/twoToneGenerator.functions'
import {
  brokenCells,
  isFull,
} from '@/games/twoTone/engine/twoToneGrid.functions'
import { solveLogically } from '@/games/twoTone/engine/twoToneSolver.functions'
import { epochDay } from '@/shared/lib/date.functions'

const EXPECTED_LEGACY: Record<number, string> = {
  4: '4;B.........BB.R.B;BBRRRBBRRRBBBRRB',
  6: '6;B...RRB.R......R....B..R....BB......;BBRBRRBBRRBRRRBRBBBRBBRRRBRRBBRRBBRB',
  8: '8;....R..RBR......B..B..R....BR..........BR.B.R.......R.R...R...B.;RBBRRBBRBRBRBBRRBRRBBRRBRBRBRBBRBRBRBRRBRRBBRRBBBBRBRBRRRBRRBRBB',
  10: '10;.BB....R.R...R......BB....RR......B.......R.B...R.B.....R.R....RR.R...R..R...R.R.B.......R....R.....;RBBRBBRRBRRRBRBRBBRBBBRBRBRRBRRRBRBRBRBBRBRBBRBBRRBRRBRBRBRBBRBRRBRRBBRBBRBRBRBRBBRBRBRBRRBRRBRRBBRB',
  12: '12;...........B...RR..B..B.........RB.R....B..RR..R..B.B.....B......R......B........B..B.R....B.B.B....R...........R...B.R..BB..B......R.BB.B.B.R.R;BBRRBRBRRBRBRRBRRBRBBRBBBRRBRRBBRBBRBBRBBRBRRBRRRRBRBBRRBRBBRRBBRRBBRRBBBBRRBBRRBBRRBBRRBRRBRBRBRRBBRBBRBRBRBBRBRRBRBRRBRBBRBBRBRBRRRRBBRBRBBRBR',
}

const EXPECTED: Record<number, string> = {
  4: '4;B.........BB.R.B;BBRRRBBRRRBBBRRB',
  6: '6;B...RRB.R......R....B..R....BB......;BBRBRRBBRRBRRRBRBBBRBBRRRBRRBBRRBBRB',
  8: '8;...RR....R..B.RRB.....R..............B...R....R......BB.R.R.....;RBBRRBBRBRBRBBRRBRRBBRRBRBRBRRBBBRBRRBBRBRBRBRRBRBRBRBBRRBRBBRRB',
  10: '10;..........RR....B..B...B....R.B...B.R....R.R..B........R.......B.R..RR..R.R....R..R.....R.........R.;RBBRBBRRBRRRBRBRBRBBBBRBRBRBRRBRRBBRRBBRRRBRRBBRBBBBRRBRRBRBBRBBRRBBRRRBRBRBBRBRRBRRBBRBRBBRBBRRBRRB',
  12: '12;..........R.R...R.R.......B.R..B......R....RR.R.....B......B.....R.....BBB........B.B..R.B.B.....B..BB....R..B......B.........R..R....R.B..BB.R.;BBRRBRBRRBRBRRBRRBRBBRBBRRBBRRBBRBBRBBRBBRBRRBRRRRBRBBRRBRBBRRBBRRBBRBRBBBRBRRBRBRBRBRBRBBRBRRBRRBRRBBRRBBRBBBRBRRBRBBRRBRBBRBRBRRBRRBRRBBRBBRRB',
}

describe('generatePuzzle', { timeout: 10_000 }, () => {
  it.each(SQUARE_SIZES)(
    'makes a %i grid that follows every rule and logic alone solves',
    (size) => {
      const puzzle = generatePuzzle({ size, seed: BigInt(size) })

      expect(brokenCells(puzzle.solution).size).toBe(0)
      expect(isFull(puzzle.solution)).toBe(true)
      expect(solveLogically(puzzle.givens)).toEqual(puzzle.solution)
    },
  )

  it.each(SQUARE_SIZES)('makes the fixed %i grid for its seed', (size) => {
    const puzzle = generatePuzzle({ size, seed: BigInt(size) })

    expect(encodePuzzle(puzzle)).toBe(EXPECTED[size])
  })

  it.each(SQUARE_SIZES)(
    'makes the fixed legacy %i grid for its seed',
    (size) => {
      const puzzle = generatePuzzle({ size, seed: BigInt(size), legacy: true })

      expect(encodePuzzle(puzzle)).toBe(EXPECTED_LEGACY[size])
    },
  )

  it('makes the fixed daily puzzle for a date', () => {
    const seed = BigInt(epochDay('2026-12-12')) * DAILY_SEED_SPREAD + 12n

    const puzzle = generatePuzzle({ size: 12, seed })

    expect(encodePuzzle(puzzle)).toBe(
      '12;.BB..BB.....RB.....R.R.......B...R...B..R...............R.B....R.B.....R..R.B...B.B..B...R.....R.....R.R.....BB.......BB..............R....RR.B.;RBBRRBBRBBRRRBRBRRBRBRBBBRBRBBRBRRBRRBRBRBRRBBRBRRBBRRBBRRBBBRBRBBRBRBRRRBRRBBRRBRBBBBRBRRBBRBRRBRBRBRBRBBRRRBBRRBRBRRBBBRRBBRRBBRRBBRRBBRBRRBBR',
    )
  })

  it('makes the fixed legacy daily puzzle for a date', () => {
    const seed = BigInt(epochDay('2026-10-25')) * DAILY_SEED_SPREAD + 6n

    const puzzle = generatePuzzle({ size: 6, seed, legacy: true })

    expect(encodePuzzle(puzzle)).toBe(
      '6;...R....B....R.........BBR.....R..RR;RBRRBBRBBRBRBRRBRBRBRBRBBRBRBRBRBBRR',
    )
  })

  it('round-trips through its encoding', () => {
    const puzzle = generatePuzzle({ size: 6, seed: 1n })

    expect(decodePuzzle(encodePuzzle(puzzle))).toEqual(puzzle)
  })
})
