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

test('flags a cell with a right click', async ({ minesPage }) => {
  await minesPage.openDaily('Easy')

  await minesPage.flagCell({ row: 1, column: 6 })

  await minesPage.expectCell({ row: 1, column: 6, state: 'flagged' })
  await expect(minesPage.minesLeft).toContainText('9')
})

test('zooms a Hard board in and out', async ({ minesPage }) => {
  await minesPage.openDaily('Hard')

  await minesPage.toggleZoom('Zoom in')

  await expect(
    minesPage.page.getByRole('button', { name: 'Zoom out' }),
  ).toBeVisible()
})
