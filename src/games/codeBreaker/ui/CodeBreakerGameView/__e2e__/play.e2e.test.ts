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

test('shows the code after the last guess misses', async ({
  codeBreakerPage,
}) => {
  await codeBreakerPage.openDaily('Easy')

  for (let guess = 0; guess < 10; guess++) {
    await codeBreakerPage.guess(['Purple', 'Purple', 'Purple', 'Purple'])
  }

  await expect(codeBreakerPage.answer).toContainText('Out of guesses')
  await codeBreakerPage.expectMenuItemHidden('Restart this code')
})

test('starts a Hard code with six pegs', async ({ codeBreakerPage }) => {
  await codeBreakerPage.startLevel('Hard')

  await expect(codeBreakerPage.peg(6)).toBeVisible()
})
