import { describe, expect, it } from 'vitest'

import {
  alternativeNames,
  oopsquaresText,
  renameGameText,
} from '@/shared/game/alternativeNames.functions'
import { createRandom } from '@/shared/lib/random.functions'

describe('alternativeNames', () => {
  it('assigns one distinct name to each game and uses every name in each shared pool', () => {
    const names = alternativeNames(createRandom(42))

    expect(new Set(Object.values(names)).size).toBe(12)
    expect(
      [names['Two Tone'], names.Sightlines].map(withoutHex).sort(),
    ).toEqual(['Blocks', 'Squares'])
    expect([names.Sudoku, names.Kakuro].map(withoutHex).sort()).toEqual([
      'Number Blocks',
      'Number Squares',
    ])
    expect(
      [names['Five Letters'], names['Word Wheel'], names.Crossword].sort(),
    ).toEqual(['Words 1', 'Words 2', 'Words 3'])
    expect(['Oopsquares', 'Noopsquares']).toContain(withoutHex(names.Mines))
    expect(names.Chess).toBe('Horse Squares')
    expect(names['Code Breaker']).toBe('Colour Words')
    expect(names['Slide Out']).toBe('Rectangles')
    expect(names.Solitaire).toBe('Card Stacks')
  })

  it('can give the games with a hex mode a Hex name', () => {
    const seen = new Set(
      Array.from({ length: 40 }, (_, seed) =>
        alternativeNames(createRandom(seed))['Two Tone'].startsWith('Hex '),
      ),
    )

    expect(seen).toEqual(new Set([true, false]))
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

function withoutHex(name: string) {
  return name.replace(/^Hex /, '')
}
