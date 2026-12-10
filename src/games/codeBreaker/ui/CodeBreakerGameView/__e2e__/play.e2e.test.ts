import { expect, test } from '@e2e/playwrightExtensions'

test('cracks the daily Easy code', async ({ codeBreakerPage }) => {
  await codeBreakerPage.openDaily('Easy')

  await codeBreakerPage.guess(['Green', 'Orange', 'Yellow', 'Red'])

  await expect(codeBreakerPage.dialog).toContainText('Cracked it!')
})

test('scores a guess with right and misplaced pegs', async ({
  codeBreakerPage,
}) => {
  await codeBreakerPage.openDaily('Easy')

  await codeBreakerPage.guess(['Red', 'Orange', 'Yellow', 'Green'])

  await codeBreakerPage.expectGuess({ row: 1, text: '2 right, 2 wrong place' })
  await expect(codeBreakerPage.guessesLeft).toHaveText('9 guesses left')
})

test('fills the third slot before the first two', async ({
  codeBreakerPage,
}) => {
  await codeBreakerPage.openDaily('Easy')
  await codeBreakerPage.peg(3).click()
  await expect(codeBreakerPage.peg(3)).toHaveAttribute('aria-pressed', 'true')

  await codeBreakerPage.page
    .getByRole('group', { name: 'Colours' })
    .getByRole('button', { name: 'Yellow' })
    .click()

  await expect(codeBreakerPage.peg(1)).toContainText('Empty')
  await expect(codeBreakerPage.peg(2)).toContainText('Empty')
  await expect(codeBreakerPage.peg(3)).toContainText('Yellow')
  await codeBreakerPage.guess(['Green', 'Orange', 'Red'])
  await expect(codeBreakerPage.dialog).toContainText('Cracked it!')
})

test('keeps a colour selected for multiple slots', async ({
  codeBreakerPage,
}) => {
  const { page } = codeBreakerPage
  await codeBreakerPage.openDaily('Easy')
  await codeBreakerPage.openFromMenu('Settings')
  await page.getByRole('radio', { name: 'Colour first' }).click()
  await page.goBack()
  await expect(codeBreakerPage.board).toBeVisible()

  const yellow = page
    .getByRole('group', { name: 'Colours' })
    .getByRole('button', { name: 'Yellow' })
  await yellow.click()
  await expect(yellow).toHaveAttribute('aria-pressed', 'true')
  await expect(codeBreakerPage.peg(1)).toContainText('Empty')
  await yellow.click()
  await expect(yellow).toHaveAttribute('aria-pressed', 'false')
  await yellow.click()

  await codeBreakerPage.peg(3).click()
  await expect(codeBreakerPage.peg(1)).toContainText('Empty')
  await expect(codeBreakerPage.peg(2)).toContainText('Empty')
  await expect(codeBreakerPage.peg(3)).toContainText('Yellow')
  await expect(yellow).toHaveAttribute('aria-pressed', 'true')
  await codeBreakerPage.peg(4).click()
  await expect(codeBreakerPage.peg(4)).toContainText('Yellow')
  await expect(yellow).toHaveAttribute('aria-pressed', 'true')
})

test('takes a peg back out of the guess', async ({ codeBreakerPage }) => {
  await codeBreakerPage.openDaily('Easy')
  await codeBreakerPage.page
    .getByRole('group', { name: 'Colours' })
    .getByRole('button', { name: 'Blue' })
    .click()

  await codeBreakerPage.peg(1).click()

  await expect(codeBreakerPage.peg(1)).toContainText('Empty')
  await expect(codeBreakerPage.checkButton).toBeDisabled()
})

test('hides the daily code after the last guess misses until asked', async ({
  codeBreakerPage,
}) => {
  await codeBreakerPage.openDaily('Easy')

  for (let guess = 0; guess < 10; guess++) {
    await codeBreakerPage.guess(['Purple', 'Purple', 'Purple', 'Purple'])
  }

  await expect(codeBreakerPage.outOfGuesses).toBeVisible()
  await expect(codeBreakerPage.answer).toBeHidden()
  await codeBreakerPage.outOfGuesses
    .getByRole('button', { name: 'Show the code' })
    .click()
  await expect(codeBreakerPage.answer).toContainText('Out of guesses')
  await codeBreakerPage.expectMenuItemHidden('Restart this code')
})

test('keeps the guesses and adds one more after Try again', async ({
  codeBreakerPage,
}) => {
  await codeBreakerPage.openDaily('Easy')
  for (let guess = 0; guess < 10; guess++) {
    await codeBreakerPage.guess(['Purple', 'Purple', 'Purple', 'Purple'])
  }

  await codeBreakerPage.outOfGuesses
    .getByRole('button', { name: 'Try again' })
    .click()

  await expect(codeBreakerPage.outOfGuesses).toBeHidden()
  await expect(codeBreakerPage.board.getByRole('listitem')).toHaveCount(11)
  await expect(
    codeBreakerPage.board.getByRole('listitem', { name: /^Guess 10:/ }),
  ).toBeVisible()
  await codeBreakerPage.guess(['Purple', 'Purple', 'Purple', 'Purple'])
  await expect(codeBreakerPage.outOfGuesses).toBeVisible()
})

test('starts a Hard code with six pegs', async ({ codeBreakerPage }) => {
  await codeBreakerPage.startLevel('Hard')

  await expect(codeBreakerPage.peg(6)).toBeVisible()
})
