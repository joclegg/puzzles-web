import { expect, test } from '@e2e/playwrightExtensions'

const DAILY_EASY = {
  columns: 9,
  rows: 9,
  mines: [5, 13, 19, 23, 37, 42, 45, 46, 73, 78],
}

test('clears the daily Easy board', async ({ minesPage }) => {
  await minesPage.openDaily('Easy')

  await minesPage.openEveryCellBut(DAILY_EASY)

  await expect(minesPage.dialog).toContainText('Cleared!')
})

test('loses on a mine and hides Restart', async ({ minesPage }) => {
  await minesPage.openDaily('Easy')

  await minesPage.openCell({ row: 1, column: 6 })

  await expect(minesPage.gameOver).toContainText('Boom!')
  await minesPage.expectCell({ row: 1, column: 6, state: 'mine' })
  await minesPage.expectMenuItemHidden('Restart this board')
})

test('shares how many squares were opened in a lost daily', async ({
  minesPage,
}) => {
  const { page } = minesPage
  await page.context().grantPermissions(['clipboard-read', 'clipboard-write'])
  await minesPage.openDaily('Easy')
  const opened = await minesPage.board
    .getByRole('button', { name: /, (open|[1-8])$/ })
    .count()
  expect(opened).toBeGreaterThan(0)

  await minesPage.openCell({ row: 1, column: 6 })
  await minesPage.gameOver.getByRole('button', { name: 'Home' }).click()
  await page.getByRole('button', { name: 'Daily calendar' }).click()
  const share = page.getByRole('button', { name: "Share today's dailies" })
  await share.click()

  await expect(share).toHaveText('Copied')
  const text = await page.evaluate(() => navigator.clipboard.readText())
  expect(text.split('\n')).toContain(`Easy ${opened}/71`)
})

test('keeps the board after Try again and counts the retry in the share', async ({
  minesPage,
}) => {
  const { page } = minesPage
  await page.context().grantPermissions(['clipboard-read', 'clipboard-write'])
  await minesPage.openDaily('Easy')
  await minesPage.openCell({ row: 9, column: 9 })
  await minesPage.openCell({ row: 1, column: 6 })
  await minesPage.expectCell({ row: 2, column: 5, state: 'hidden' })

  await minesPage.gameOver.getByRole('button', { name: 'Try again' }).click()

  await expect(minesPage.gameOver).toBeHidden()
  await minesPage.expectCell({ row: 1, column: 6, state: 'hidden' })
  await expect(minesPage.cell({ row: 9, column: 9 })).not.toHaveAccessibleName(
    /hidden$/,
  )
  await minesPage.openEveryCellBut(DAILY_EASY)
  await expect(minesPage.dialog).toContainText('Cleared!')
  const share = minesPage.dialog.getByRole('button', {
    name: "Share today's dailies",
  })
  await share.click()
  await expect(share).toHaveText('Copied')
  const text = await page.evaluate(() => navigator.clipboard.readText())
  expect(text).toMatch(/\nEasy \d+:\d\d · 1 retry/u)
})

test('flags a cell with a right click', async ({ minesPage }) => {
  await minesPage.openDaily('Easy')

  await minesPage.flagCell({ row: 1, column: 6 })

  await minesPage.expectCell({ row: 1, column: 6, state: 'flagged' })
  await expect(minesPage.minesLeft).toContainText('9')
})

test('removes a flag with a tap outside flag mode', async ({ minesPage }) => {
  await minesPage.openDaily('Easy')
  await minesPage.flagCell({ row: 1, column: 6 })

  await minesPage.openCell({ row: 1, column: 6 })

  await minesPage.expectCell({ row: 1, column: 6, state: 'hidden' })
  await expect(minesPage.minesLeft).toContainText('10')
  await expect(minesPage.gameOver).toBeHidden()
})

test('tapping a number gives one flag to place next to it', async ({
  minesPage,
}) => {
  await minesPage.openDaily('Easy')

  await minesPage.openCell({ row: 1, column: 7 })
  await minesPage.openCell({ row: 1, column: 6 })

  await minesPage.expectCell({ row: 1, column: 6, state: 'flagged' })
  await expect(minesPage.minesLeft).toContainText('9')
})

test('opens around a fully flagged number in flag mode', async ({
  minesPage,
  page,
}) => {
  await minesPage.openDaily('Easy')
  await page
    .getByRole('button', { name: 'Flag mode', exact: true })
    .first()
    .click()

  await minesPage.openCell({ row: 1, column: 6 })
  await minesPage.openCell({ row: 1, column: 7 })

  await minesPage.expectCell({ row: 1, column: 6, state: 'flagged' })
  await expect(minesPage.cell({ row: 2, column: 6 })).not.toHaveAccessibleName(
    /hidden$/,
  )
})

test('zooms a Hard board in and out', async ({ minesPage }) => {
  await minesPage.openDaily('Hard')

  await minesPage.toggleZoom('Zoom in')

  await expect(
    minesPage.page.getByRole('button', { name: 'Zoom out' }),
  ).toBeVisible()
})

test(
  'pinches a Hard board in and out without making a move',
  { tag: '@mobile' },
  async ({ minesPage }) => {
    await minesPage.openDaily('Hard')

    await minesPage.pinch({ from: 35, to: 80 })
    await minesPage.expectZoom('Zoom out')

    await minesPage.pinch({ from: 80, to: 35 })
    await minesPage.expectZoom('Zoom in')
  },
)
