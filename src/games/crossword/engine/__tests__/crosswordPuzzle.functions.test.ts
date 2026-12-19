import { describe, expect, it } from 'vitest'

import { DIRECTION } from '@/games/crossword/engine/crossword.constants'
import {
  clueLabel,
  createPuzzle,
  decodePuzzle,
  parseClues,
} from '@/games/crossword/engine/crosswordPuzzle.functions'

const HEX = 'h4;T#UP#PAL#A###C#ASKPEEK#CS###R#IA#E####KNEW##F#NE##DUE#S##RAGS'

const SMALL =
  '11;SIDLE#FIFTHO#O#X#O#E#YBEE#AUSTEREE###M#T#L#NRATE#RETINA##W#J#R#N##PREFAB#UGLYL#L#B#H###OAFFABLE#WOKZ#T#E#R#A#EABHOR#BAGEL'

const MEDIUM =
  '13;TRY#WEARINESSR#O#H#B#N#M#OACUTELY#FRAUDN#R#N#S#O#N##SUSPENSE#CARPP###V###J#T#EINN#EERIE#ERRR#O#R###T###SEMIT#SUITABLE##S#M#T#I#E#VALIBI#ESSENCEM#L#N#R#O#C#RPHYSICIAN#HUE'

const LARGE =
  '15;LANDLOCKED#BOILO#I#O#L#A#S#S#UWRESTLING#UTTERB#C#S#E#L#B#R#IREEF#UNDERSTANDO###D#T###T#C#LWEBSITE#SHAKILY##R#S#L#I#N#S##REISSUE#DECIMALA#E#E###E#E###EINFINITELY#IDEAN#C#T#I#I#F#A#RBRAKE#MANNEQUINO#S#R#E#E#A#N#EWHEW#FRUSTRATED'

const SMALL_CLUES = parseClues(
  [
    'ABHOR;Loathe',
    'AFFABLE;Genial',
    'AUSTERE;Severe',
    'BAGEL;Ring-shaped roll',
    'BEE;Honey maker',
    'DOE;Female deer',
    'EXAM;Test',
    'FEELING;Sensation',
    'FIFTH;After fourth',
    'FOSTER;Nurture',
    'HERB;Thyme or sage',
    'HYENA;Laughing scavenger',
    'JABBER;Chatter',
    'PLAZA;Square',
    'PREFAB;Kit-built house',
    'RATE;Speed',
    'RETINA;Part of the eye',
    'SIDLE;Edge furtively',
    'SOBER;Not drunk',
    'TWELFTH;Ordinal after eleventh',
    'UGLY;Unsightly',
    'WAG;Joker',
    'WOK;Chinese pan',
    'YOKEL;Bumpkin',
  ].join('\n'),
)

describe('createPuzzle', () => {
  it('numbers the words in reading order, across then down', () => {
    const puzzle = createPuzzle({ size: 3, solution: [...'CATO#OWIP'] })

    expect(puzzle.words).toEqual([
      {
        number: 1,
        direction: DIRECTION.ACROSS,
        cells: [0, 1, 2],
        answer: 'CAT',
      },
      {
        number: 3,
        direction: DIRECTION.ACROSS,
        cells: [6, 7, 8],
        answer: 'WIP',
      },
      { number: 1, direction: DIRECTION.DOWN, cells: [0, 3, 6], answer: 'COW' },
      { number: 2, direction: DIRECTION.DOWN, cells: [2, 5, 8], answer: 'TOP' },
    ])
    expect([...puzzle.numbers]).toEqual([
      [0, 1],
      [2, 2],
      [6, 3],
    ])
  })
})

describe('decodePuzzle', () => {
  it.each([
    ['small', SMALL, 11],
    ['medium', MEDIUM, 13],
    ['large', LARGE, 15],
  ])('reads a %s grid', (_, line, size) => {
    const puzzle = decodePuzzle(line)

    expect(puzzle.size).toBe(size)
    expect(puzzle.solution).toHaveLength(size * size)
    expect(puzzle.words.every((word) => word.cells.length >= 2)).toBe(true)
  })

  it('finds a clue for every answer in a grid', () => {
    const answers = decodePuzzle(SMALL).words.map((word) => word.answer)

    expect(answers.filter((answer) => !SMALL_CLUES.has(answer))).toEqual([])
  })
})

describe('hex puzzles', () => {
  it('reads a hex line and finds its words in three directions', () => {
    const puzzle = decodePuzzle(HEX)

    expect(puzzle.isHex).toBe(true)
    expect(puzzle.size).toBe(4)
    expect(puzzle.solution).toHaveLength(61)
    expect(puzzle.words.map((word) => word.answer)).toEqual([
      'PAL',
      'ASK',
      'PEEK',
      'KNEW',
      'DUE',
      'RAGS',
      'TACKINESS',
      'PASSE',
      'FUR',
      'ULCER',
      'SCANNER',
    ])
  })

  it('reads each word along its own line of hexes', () => {
    const words = decodePuzzle(HEX).words

    expect(words.find((word) => word.answer === 'TACKINESS')).toEqual({
      number: 1,
      direction: DIRECTION.DOWN,
      cells: [0, 6, 13, 21, 30, 39, 47, 54, 60],
      answer: 'TACKINESS',
    })
    expect(words.find((word) => word.answer === 'SCANNER')?.direction).toBe(
      DIRECTION.DOWN_LEFT,
    )
  })

  it('does not count two touching letters as a word', () => {
    const words = decodePuzzle(HEX).words

    expect(words.every((word) => word.cells.length >= 3)).toBe(true)
  })
})

describe('clueLabel', () => {
  it('adds the enumeration', () => {
    const puzzle = createPuzzle({ size: 3, solution: [...'CATO#OWIP'] })

    expect(
      clueLabel({
        clues: new Map([['CAT', 'Pet that purrs']]),
        word: puzzle.words[0],
      }),
    ).toBe('Pet that purrs (3)')
  })
})

describe('parseClues', () => {
  it('reads WORD;clue lines', () => {
    expect([...parseClues('ABACK;Taken ___, surprised\nCAT;A; pet\n')]).toEqual(
      [
        ['ABACK', 'Taken ___, surprised'],
        ['CAT', 'A; pet'],
      ],
    )
  })
})
