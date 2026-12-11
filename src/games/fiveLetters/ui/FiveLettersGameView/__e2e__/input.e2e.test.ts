import { expect, test } from '@e2e/playwrightExtensions'

const ANSWERS = ['tempo']
const GUESSES = ['crane', 'topic']

test('types into a chosen square and clears a tapped letter', async ({
  fiveLettersPage,
}) => {
  await fiveLettersPage.useBank({ path: 'words/answers.txt', lines: ANSWERS })
  await fiveLettersPage.useBank({ path: 'words/guesses.txt', lines: GUESSES })
  await fiveLettersPage.open()
  await fiveLettersPage.openDaily()

  await fiveLettersPage.square(5).click()
  await fiveLettersPage.key('E').click()
  await fiveLettersPage.key('C').click()

  await fiveLettersPage.expectSquare({ column: 1, letter: 'C' })
  await fiveLettersPage.expectSquare({ column: 5, letter: 'E' })
  await fiveLettersPage.square(1).click()
  await fiveLettersPage.expectSquare({ column: 1, letter: '' })
})

test('places a chosen letter in each tapped square', async ({
  fiveLettersPage,
}) => {
  await fiveLettersPage.useBank({ path: 'words/answers.txt', lines: ANSWERS })
  await fiveLettersPage.useBank({ path: 'words/guesses.txt', lines: GUESSES })
  await fiveLettersPage.open()
  await fiveLettersPage.openSettings()
  await fiveLettersPage.chooseOption('Letter first')
  await fiveLettersPage.back()
  await fiveLettersPage.openDaily()

  await fiveLettersPage.key('E').click()
  await expect(fiveLettersPage.key('E')).toHaveAttribute('aria-pressed', 'true')
  await fiveLettersPage.square(2).click()
  await fiveLettersPage.square(4).click()

  await fiveLettersPage.expectSquare({ column: 1, letter: '' })
  await fiveLettersPage.expectSquare({ column: 2, letter: 'E' })
  await fiveLettersPage.expectSquare({ column: 4, letter: 'E' })
})
