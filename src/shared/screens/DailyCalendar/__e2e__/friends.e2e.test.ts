import { expect, test } from '@e2e/playwrightExtensions'

test("opens friends' times for a day", async ({ twoTonePage, friendsPage }) => {
  await twoTonePage.openScreen('daily')

  await twoTonePage.openCalendarDay('2026-10-20')
  await twoTonePage.friendsTimes.click()

  await expect(friendsPage.heading).toBeVisible()
  await expect(friendsPage.page).toHaveURL(/g=two-tone&d=2026-10-20/)
})
