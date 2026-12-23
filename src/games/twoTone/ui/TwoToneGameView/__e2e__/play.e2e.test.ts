import { expect, test } from '@e2e/playwrightExtensions'

const DAILY_4 = { givens: '...B..RB.B....R.', solution: 'RRBBBRRBRBBRBBRR' }

test('solves the daily 4 x 4 puzzle', async ({ twoTonePage }) => {
  await twoTonePage.openDaily(4)

  await twoTonePage.fillTiles(DAILY_4)

  await expect(twoTonePage.dialog).toContainText('Solved!')
})

test('compares the time with the one in a shared link', async ({
  twoTonePage,
}) => {
  await twoTonePage.openChallenge({ size: 4, query: 'd=2026-10-25&t=600000' })

  await twoTonePage.fillTiles(DAILY_4)

  await expect(twoTonePage.dialog).toContainText('Time to beat: 10:00')
  await expect(twoTonePage.dialog).toContainText('You won by')
})

test('shares the dailies after solving a daily', async ({ twoTonePage }) => {
  await twoTonePage.openDaily(4)
  await twoTonePage.fillTiles(DAILY_4)

  await twoTonePage.share("Share today's dailies")

  await twoTonePage.expectShareCopied("Share today's dailies")
})

test('cycles a tile through red, blue and empty and undoes it', async ({
  twoTonePage,
}) => {
  await twoTonePage.openDaily(4)

  await twoTonePage.tapTile({ row: 1, column: 1 })
  await twoTonePage.expectTile({ row: 1, column: 1, state: /, red/ })
  await twoTonePage.tapTile({ row: 1, column: 1 })
  await twoTonePage.expectTile({ row: 1, column: 1, state: /, blue/ })
  await twoTonePage.undo()

  await twoTonePage.expectTile({ row: 1, column: 1, state: /, red/ })
})

test('marks three in a row as breaking a rule', async ({ twoTonePage }) => {
  await twoTonePage.openDaily(4)

  await twoTonePage.tapTile({ row: 2, column: 1 })
  await twoTonePage.tapTile({ row: 2, column: 2 })

  await twoTonePage.expectTile({ row: 2, column: 3, state: /breaks a rule/ })
  await twoTonePage.expectScreenshot('broken-rule')
})

test('points out a wrong tile after the next move', async ({ twoTonePage }) => {
  await twoTonePage.openFromHome('Settings')
  await twoTonePage.chooseMistakeCheck('After next move')
  await twoTonePage.back()
  await twoTonePage.openDaily(4)
  await twoTonePage.tapTile({ row: 1, column: 1 })
  await twoTonePage.tapTile({ row: 1, column: 1 })
  await twoTonePage.expectTile({ row: 1, column: 1, state: /, blue$/ })

  await twoTonePage.tapTile({ row: 1, column: 2 })

  await twoTonePage.expectTile({ row: 1, column: 1, state: /wrong colour/ })
  await expect(twoTonePage.hintMessage).toHaveText(
    'This tile is the wrong colour.',
  )
})

test('points out a wrong tile as a hint', async ({ twoTonePage }) => {
  await twoTonePage.openDaily(4)
  await twoTonePage.tapTile({ row: 1, column: 1 })
  await twoTonePage.tapTile({ row: 1, column: 1 })

  await twoTonePage.hint()

  await expect(twoTonePage.hintMessage).toHaveText(
    'This tile is the wrong colour.',
  )
})

test('explains the next step as a hint', async ({ twoTonePage }) => {
  await twoTonePage.openDaily(4)

  await twoTonePage.hint()

  await expect(twoTonePage.hintMessage).not.toBeEmpty()
})

test('keeps progress after a reload', async ({ twoTonePage }) => {
  await twoTonePage.openDaily(4)
  await twoTonePage.tapTile({ row: 1, column: 1 })

  await twoTonePage.reload()

  await twoTonePage.expectTile({ row: 1, column: 1, state: /, red/ })
})

test('shows the starting tiles only when asked', async ({ twoTonePage }) => {
  await twoTonePage.openDaily(6)
  const toggle = twoTonePage.startingTilesToggle
  await expect(toggle).toHaveAccessibleName('Show the starting tiles')

  await toggle.click()

  await expect(toggle).toHaveAccessibleName('Hide the starting tiles')
})

test('shares a daily before playing it', async ({ twoTonePage }) => {
  await twoTonePage.share("Share today's 4 x 4 puzzle")

  await twoTonePage.expectShareCopied("Share today's 4 x 4 puzzle")
})

test(
  'offers to open a shared link in the app',
  { tag: '@mobile' },
  async ({ twoTonePage }) => {
    await twoTonePage.openChallenge({ size: 4, query: 'd=2026-10-25&t=600000' })

    await expect(twoTonePage.openInApp).toHaveAttribute(
      'href',
      'com.joclegg.puzzles://open/two-tone/play/4?d=2026-10-25&t=600000',
    )
  },
)

test("opens friends' times for the game from its home", async ({
  twoTonePage,
  friendsPage,
}) => {
  await twoTonePage.open()

  await twoTonePage.friendsTimes.click()

  await expect(friendsPage.heading).toBeVisible()
  await expect(friendsPage.page).toHaveURL(/#\/friends\?g=two-tone&d=/)
})
