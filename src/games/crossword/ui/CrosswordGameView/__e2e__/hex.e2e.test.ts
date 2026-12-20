import { expect, test } from '@e2e/playwrightExtensions'

const HEX = 'h4;T#UP#PAL#A###C#ASKPEEK#CS###R#IA#E####KNEW##F#NE##DUE#S##RAGS'
const CLUES = [
  'ASK;Enquire',
  'DUE;Owed',
  'FUR;Animal coat',
  'KNEW;Was aware of',
  'PAL;Friend',
  'PASSE;Out of date',
  'PEEK;Quick look',
  'RAGS;Tatters',
  'SCANNER;Reading device',
  'TACKINESS;Stickiness',
  'ULCER;Sore',
]

test('shows the clues of a hex grid in three directions', async ({
  crosswordPage,
}) => {
  await crosswordPage.useBank({ path: 'crossword/hex-small.txt', lines: [HEX] })
  await crosswordPage.useBank({ path: 'crossword/clues.txt', lines: CLUES })
  await crosswordPage.chooseMode('Hex')
  await crosswordPage.openDaily('Hex easy')

  await expect(
    crosswordPage.page.getByRole('region', { name: 'Across' }),
  ).toContainText('Friend')
  await expect(
    crosswordPage.page.getByRole('region', { name: 'Down right' }),
  ).toContainText('Stickiness')
  await expect(
    crosswordPage.page.getByRole('region', { name: 'Down left' }),
  ).toContainText('Reading device')
})

test('switches through three directions on one hex', async ({
  crosswordPage,
}) => {
  await crosswordPage.useBank({ path: 'crossword/hex-small.txt', lines: [HEX] })
  await crosswordPage.useBank({ path: 'crossword/clues.txt', lines: CLUES })
  await crosswordPage.chooseMode('Hex')
  await crosswordPage.openDaily('Hex easy')
  await crosswordPage.tapClue({ list: 'Across', clue: 'Was aware of' })
  await crosswordPage.tapCell({ row: 6, column: 10 })
  await crosswordPage.expectClue('Across')

  await crosswordPage.tapCell({ row: 6, column: 10 })
  await crosswordPage.expectClue('Down right')
  await crosswordPage.tapCell({ row: 6, column: 10 })
  await crosswordPage.expectClue('Down left')
})

test('solves the daily hex easy crossword', async ({ crosswordPage }) => {
  await crosswordPage.useBank({ path: 'crossword/hex-small.txt', lines: [HEX] })
  await crosswordPage.useBank({ path: 'crossword/clues.txt', lines: CLUES })
  await crosswordPage.chooseMode('Hex')
  await crosswordPage.openDaily('Hex easy')

  await crosswordPage.solveHex({ radius: 4, solution: HEX.split(';')[1] })

  await expect(crosswordPage.dialog).toContainText('Solved!')
})
