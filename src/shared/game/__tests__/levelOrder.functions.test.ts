import { describe, expect, it } from 'vitest'

import { SIZES as CROSSWORD_SIZES } from '@/games/crossword/engine/crossword.constants'
import { SIZES as KAKURO_SIZES } from '@/games/kakuro/engine/kakuro.constants'
import {
  LEVELS,
  LEVELS_BY_DIFFICULTY,
} from '@/games/mines/engine/mines.constants'
import { SIZES as SIGHTLINES_SIZES } from '@/games/sightlines/engine/sightlines.constants'
import { SIZES as TWO_TONE_SIZES } from '@/games/twoTone/engine/twoTone.constants'

import { sizeStats } from '@/shared/game/puzzleSaves.functions'

describe('stats order', () => {
  it.each([
    {
      game: 'Two Tone',
      sizes: TWO_TONE_SIZES,
      order: [4, 6, 8, 10, 12, 5, 7, 9],
    },
    {
      game: 'Sightlines',
      sizes: SIGHTLINES_SIZES,
      order: [4, 5, 6, 7, 8, 9, 11, 10, 12],
    },
    { game: 'Kakuro', sizes: KAKURO_SIZES, order: [6, 8, 10, 12, 5, 7, 9] },
    { game: 'Crossword', sizes: CROSSWORD_SIZES, order: [11, 13, 15, 4, 5, 6] },
  ])('lists $game squares then hex, easiest first', ({ sizes, order }) => {
    expect(sizeStats({ games: [], sizes }).map((row) => row.size)).toEqual(
      order,
    )
  })

  it('lists Mines squares then hex, easiest first', () => {
    expect(LEVELS_BY_DIFFICULTY).toEqual([
      'easy',
      'medium',
      'hard',
      'hexEasy',
      'hex',
      'hexHard',
    ])
  })

  it('keeps the Mines order that saved games store', () => {
    expect(LEVELS).toEqual([
      'easy',
      'medium',
      'hard',
      'hex',
      'hexEasy',
      'hexHard',
    ])
  })
})
