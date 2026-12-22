import { describe, expect, it } from 'vitest'

import {
  alternativeNames,
  hasHexName,
  hexGameName,
  oopsquaresText,
  renameGameText,
} from '@/shared/game/alternativeNames.functions'
import { createRandom } from '@/shared/lib/random.functions'

describe('alternativeNames', () => {
  it('assigns one distinct name to each game and uses every name in each shared pool', () => {
    const names = alternativeNames(createRandom(42))

    expect(new Set(Object.values(names)).size).toBe(12)
    expect(['Blocks', 'Squares', 'Hexes']).toEqual(
      expect.arrayContaining([names['Two Tone'], names.Sightlines]),
    )
    expect(['Number Blocks', 'Number Squares', 'Number Hexes']).toEqual(
      expect.arrayContaining([names.Sudoku, names.Kakuro]),
    )
    expect(
      [names['Five Letters'], names['Word Wheel'], names.Crossword].sort(),
    ).toEqual(['Words 1', 'Words 2', 'Words 3'])
    expect(['Oopsquares', 'Noopsquares']).toContain(names.Mines)
    expect(names.Chess).toBe('Horse Squares')
    expect(names['Code Breaker']).toBe('Colour Words')
    expect(names['Slide Out']).toBe('Rectangles')
    expect(names.Solitaire).toBe('Card Stacks')
  })
})

describe('renameGameText', () => {
  it('uses the same name for the share heading and its daily entries', () => {
    expect(
      renameGameText({
        names: { 'Five Letters': 'Words 2' },
        text: 'Five Letters · 4 Dec\nFive Letters #42 3/6\nDaily puzzle 2 #42 4/6\n🟩⬜',
      }),
    ).toBe(
      'Words 2 · 4 Dec\nWords 2 #42 3/6\nWords 2 · Daily puzzle 2 #42 4/6\n🟩⬜',
    )
  })
})

describe('oopsquaresText', () => {
  it('calls mines and flags oopsquares and safe cells noopsquares', () => {
    expect(oopsquaresText('Boom! That was a mine.')).toBe(
      'Oops! That was an oopsquare.',
    )
    expect(oopsquaresText('Open every cell that is not a mine.')).toBe(
      'Open every noopsquare.',
    )
    expect(oopsquaresText('These 3 flags are not on mines.')).toBe(
      'These 3 are not oopsquares.',
    )
    expect(oopsquaresText('Try again')).toBe('Un-oops me')
    expect(oopsquaresText('New board')).toBe('Fresh oopsquares')
    expect(oopsquaresText('Home')).toBe('Noop')
    expect(oopsquaresText('Flag mode')).toBe('Oopsquare mode')
    expect(oopsquaresText('Show the mines')).toBe('Show the oopsquares')
  })
})

describe('hasHexName', () => {
  it.each([
    { given: 'Hexes', expected: true },
    { given: 'Number Hexes', expected: true },
    { given: 'Blocks', expected: false },
    { given: 'Number Squares', expected: false },
    { given: 'Oopsquares', expected: false },
  ])('is $expected for a game named $given', ({ given, expected }) => {
    expect(hasHexName({ name: 'Game', names: { Game: given } })).toBe(expected)
  })
})

describe('hexGameName', () => {
  it('puts Hex before the alternative name', () => {
    expect(
      hexGameName({ name: 'Two Tone', names: { 'Two Tone': 'Blocks' } }),
    ).toBe('Hex Blocks')
  })
})
