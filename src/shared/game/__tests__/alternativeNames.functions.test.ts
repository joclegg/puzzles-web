import { describe, expect, it } from 'vitest'

import {
  alternativeNames,
  renameGameText,
} from '@/shared/game/alternativeNames.functions'
import { createRandom } from '@/shared/lib/random.functions'

describe('alternativeNames', () => {
  it('assigns one distinct name to each game and uses every name in each shared pool', () => {
    const names = alternativeNames(createRandom(42))

    expect(new Set(Object.values(names)).size).toBe(12)
    expect([names['Two Tone'], names.Sightlines].sort()).toEqual([
      'Blocks',
      'Squares',
    ])
    expect([names.Sudoku, names.Kakuro].sort()).toEqual([
      'Number Blocks',
      'Number Squares',
    ])
    expect(
      [names['Five Letters'], names['Word Wheel'], names.Crossword].sort(),
    ).toEqual(['Words 1', 'Words 2', 'Words 3'])
    expect(['Shortsightedlines', 'Oopsquares']).toContain(names.Mines)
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
