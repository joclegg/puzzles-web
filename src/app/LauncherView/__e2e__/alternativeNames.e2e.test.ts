import { expect, test } from '@e2e/playwrightExtensions'

test('General settings remembers alternative game names across launches', async ({
  launcherPage,
  settingsPage,
}) => {
  await launcherPage.open()
  await expect(launcherPage.gameLink('Code Breaker')).toBeVisible()
  await launcherPage.openSettings()
  await settingsPage.expectSetting({
    name: 'Alternative names',
    checked: false,
  })
  await settingsPage.toggle('Alternative names')
  await settingsPage.back()

  await expect(launcherPage.gameLink('Colour Words')).toBeVisible()
  await expect(launcherPage.gameLink('Card Stacks')).toBeVisible()
  await expect(launcherPage.gameLink('Rectangles')).toBeVisible()
  await expect(launcherPage.gameLink('Words [1-3]')).toHaveCount(3)

  await launcherPage.open()
  await expect(launcherPage.gameLink('Colour Words')).toBeVisible()
  await launcherPage.openSettings()
  await settingsPage.expectSetting({ name: 'Alternative names', checked: true })
  await settingsPage.toggle('Alternative names')
  await settingsPage.back()
  await expect(launcherPage.gameLink('Code Breaker')).toBeVisible()
})
