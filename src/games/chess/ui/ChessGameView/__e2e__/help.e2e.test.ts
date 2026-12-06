import { expect, test } from '@e2e/playwrightExtensions'

const TACTIC =
  '000o3|8/2p1k3/6p1/1p1P1p2/1P3P2/3K2Pp/7P/8 b - - 1 43|e7d6 d3d4 g6g5 f4g5|959|crushing endgame pawnEndgame short zugzwang|https://lichess.org/game/BAY91mF3/black#86'

test('shows the solution and ends the puzzle', async ({
  chessPage,
  assistsPage,
  settingsPage,
}) => {
  await settingsPage.open('chess')
  await settingsPage.toggle('Show solution')
  await chessPage.useBank({ path: 'chess/beginner.txt', lines: [TACTIC] })
  await chessPage.open()
  await chessPage.openDaily('Beginner')

  await assistsPage.showSolution()

  await chessPage.expectStatus('Solved')
  await expect(chessPage.dialog).toBeHidden()
  await expect(
    chessPage.page.getByRole('button', { name: 'Undo the last move' }),
  ).toBeDisabled()
})
