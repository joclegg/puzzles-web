import { expect, test } from '@e2e/playwrightExtensions'

const MATE_IN_ONE =
  '0000H|r4rk1/pp3ppp/8/2bqp2b/3N4/P2Bn2P/1PPN1P2/R1BQ1RK1 w - - 1 15|d1h5 d5g2|916|mate mateIn1 middlegame oneMove|https://lichess.org/game/EwHRkfas#29'

test('shows the levels and today’s puzzles', async ({ chessPage }) => {
  for (const level of ['Beginner', 'Easy', 'Medium', 'Hard', 'Expert']) {
    await expect(
      chessPage.page.getByRole('button', { name: `Daily ${level}` }),
    ).toBeVisible()
  }
})

test('counts a puzzle solved first time in the stats', async ({
  chessPage,
}) => {
  await chessPage.useBank({ path: 'chess/beginner.txt', lines: [MATE_IN_ONE] })
  await chessPage.openDaily('Beginner')
  await chessPage.move('d5g2')
  await chessPage.closeDialog()
  await chessPage.back()

  await chessPage.openFromHome('Stats')

  await chessPage.expectStatsRow({ level: 'Beginner', text: /Beginner1\/11/ })
})
