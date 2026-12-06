import { expect, test } from '@e2e/playwrightExtensions'

const MATE_IN_ONE =
  '0000H|r4rk1/pp3ppp/8/2bqp2b/3N4/P2Bn2P/1PPN1P2/R1BQ1RK1 w - - 1 15|d1h5 d5g2|916|mate mateIn1 middlegame oneMove|https://lichess.org/game/EwHRkfas#29'

const TACTIC =
  '000o3|8/2p1k3/6p1/1p1P1p2/1P3P2/3K2Pp/7P/8 b - - 1 43|e7d6 d3d4 g6g5 f4g5|959|crushing endgame pawnEndgame short zugzwang|https://lichess.org/game/BAY91mF3/black#86'

const PROMOTION = 'promo|4k3/1P6/8/8/8/8/8/4K2r b - - 0 1|h1h2 b7b8q|900|mate|'

test('solves a mate in one with the black pieces', async ({ chessPage }) => {
  await chessPage.useBank({ path: 'chess/beginner.txt', lines: [MATE_IN_ONE] })
  await chessPage.openDaily('Beginner')
  await chessPage.expectStatus('Black to play, mate in 1')
  await chessPage.expectTopLeft('h1')

  await chessPage.move('d5g2')

  await expect(chessPage.dialog).toContainText('Solved!')
  await expect(chessPage.dialog).toContainText('None, first try!')
})

test('plays the opponent’s reply after a right move', async ({ chessPage }) => {
  await chessPage.useBank({ path: 'chess/beginner.txt', lines: [TACTIC] })
  await chessPage.openDaily('Beginner')
  await chessPage.expectTopLeft('a8')

  await chessPage.move('d3d4')

  await chessPage.expectStatus('Correct! Keep going.')
  await chessPage.expectSquare({ name: 'g5', label: /^g5, black pawn/ })
})

test('takes back a wrong move and counts it', async ({ chessPage }) => {
  await chessPage.useBank({ path: 'chess/beginner.txt', lines: [TACTIC] })
  await chessPage.openDaily('Beginner')

  await chessPage.move('d3e3')

  await chessPage.expectStatus('Not the best move. Try again.')
  await chessPage.expectSquare({ name: 'd3', label: /^d3, white king/ })
  await chessPage.move('d3d4')
  await chessPage.expectStatus('Correct! Keep going.')
  await chessPage.move('f4g5')
  await expect(chessPage.dialog).toContainText('Mistakes1')
})

test('promotes a pawn to the chosen piece', async ({ chessPage }) => {
  await chessPage.useBank({ path: 'chess/beginner.txt', lines: [PROMOTION] })
  await chessPage.openDaily('Beginner')

  await chessPage.move('b7b8')
  await chessPage.promoteTo('queen')

  await expect(chessPage.dialog).toContainText('Solved!')
})

test('undoes a move and the reply', async ({ chessPage }) => {
  await chessPage.useBank({ path: 'chess/beginner.txt', lines: [TACTIC] })
  await chessPage.openDaily('Beginner')
  await chessPage.move('d3d4')
  await chessPage.expectSquare({ name: 'g5', label: /^g5, black pawn/ })

  await chessPage.undo()

  await chessPage.expectSquare({ name: 'd3', label: /^d3, white king/ })
  await chessPage.expectSquare({ name: 'g6', label: /^g6, black pawn/ })
})

test('keeps progress after a reload', async ({ chessPage }) => {
  await chessPage.useBank({ path: 'chess/beginner.txt', lines: [TACTIC] })
  await chessPage.openDaily('Beginner')
  await chessPage.move('d3d4')
  await chessPage.expectSquare({ name: 'g5', label: /^g5, black pawn/ })

  await chessPage.reload()

  await chessPage.expectSquare({ name: 'd4', label: /^d4, white king/ })
  await chessPage.expectStatus('Correct! Keep going.')
})

test('shows the piece to move, then where it goes', async ({
  chessPage,
  settingsPage,
}) => {
  await settingsPage.open('chess')
  await settingsPage.toggle('Hints')
  await chessPage.useBank({ path: 'chess/beginner.txt', lines: [TACTIC] })
  await chessPage.open()
  await chessPage.openDaily('Beginner')

  await chessPage.hint()
  await chessPage.expectSquare({ name: 'd3', label: /, hint$/ })
  await chessPage.hint()

  await chessPage.expectSquare({ name: 'd4', label: /, hint/ })
  await chessPage.expectScreenshot('hint')
})
