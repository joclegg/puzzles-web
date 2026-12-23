import { expect, test } from '@e2e/playwrightExtensions'

test('starts a new player with the helpers on', async ({ twoTonePage }) => {
  await twoTonePage.openDaily(4)

  await expect(twoTonePage.hintButton).toBeVisible()
})
