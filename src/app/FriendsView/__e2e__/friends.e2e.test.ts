import { expect, test } from '@e2e/playwrightExtensions'

test('opens Friends from the launcher and asks to sign in', async ({
  launcherPage,
  friendsPage,
}) => {
  await launcherPage.openFriends()

  await expect(friendsPage.heading).toBeVisible()
  await friendsPage.expectText('Compare daily puzzle times with your friends.')
  await expect(friendsPage.signIn).toBeVisible()
})

test('an invite link says a friend wants to compare times', async ({
  friendsPage,
}) => {
  await friendsPage.openInvite('JO7K2Q')

  await friendsPage.expectText(
    'A friend wants to compare puzzle times with you.',
  )
})
