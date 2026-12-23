import { expect, test } from '@e2e/playwrightExtensions'

test('General settings remembers alternative game names across launches', async ({
  launcherPage,
  settingsPage,
}) => {
  await launcherPage.open()
  await expect(launcherPage.gameLink('Code Breaker')).toBeVisible()
  await launcherPage.openSettings()
  await settingsPage.expectSetting({
    name: 'Correct names',
    checked: false,
  })
  await settingsPage.toggle('Correct names')
  await settingsPage.back()

  await expect(launcherPage.gameLink('Colour Words')).toBeVisible()
  await expect(launcherPage.gameLink('Card Stacks')).toBeVisible()
  await expect(launcherPage.gameLink('Rectangles')).toBeVisible()
  await expect(launcherPage.gameLink('Words [1-3]')).toHaveCount(3)

  await launcherPage.open()
  await expect(launcherPage.gameLink('Colour Words')).toBeVisible()
  await launcherPage.openSettings()
  await settingsPage.expectSetting({ name: 'Correct names', checked: true })
  await settingsPage.toggle('Correct names')
  await settingsPage.back()
  await expect(launcherPage.gameLink('Code Breaker')).toBeVisible()
})

for (const { seed, shape, number } of [
  { seed: 8, shape: 'Two Tone', number: 'Sudoku' },
  { seed: 4, shape: 'Sightlines', number: 'Kakuro' },
]) {
  test(`${shape} and ${number} show hex icons only while they have hex names`, async ({
    launcherPage,
    settingsPage,
  }) => {
    await launcherPage.pinAlternativeNames(seed)
    await launcherPage.open()
    await expect(launcherPage.hexIcons).toHaveCount(0)

    await launcherPage.openSettings()
    await settingsPage.toggle('Correct names')
    await settingsPage.back()
    await expect(launcherPage.hexIconIn('Hexes')).toBeVisible()
    await expect(launcherPage.hexIconIn('Number Hexes')).toBeVisible()
    await expect(launcherPage.hexIcons).toHaveCount(2)

    await launcherPage.openSettings()
    await settingsPage.toggle('Correct names')
    await settingsPage.back()
    await expect(launcherPage.gameLink(shape)).toBeVisible()
    await expect(launcherPage.gameLink(number)).toBeVisible()
    await expect(launcherPage.hexIcons).toHaveCount(0)
  })
}
