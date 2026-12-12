import { expect, type Locator, type Page } from '@playwright/test'

const TAPS_FOR = { R: 1, B: 2 } as const

export class TwoTonePage {
  readonly page: Page
  readonly board: Locator
  readonly dialog: Locator
  readonly hintMessage: Locator
  readonly timer: Locator
  readonly startingTilesToggle: Locator

  constructor(page: Page) {
    this.page = page
    this.board = page.getByRole('grid', { name: 'Board' })
    this.dialog = page.getByRole('dialog')
    this.hintMessage = page.getByRole('status')
    this.startingTilesToggle = page.getByRole('button', {
      name: /^(Show|Hide) the starting tiles$/,
    })
    this.timer = page.getByRole('timer')
  }

  get hintButton() {
    return this.page.getByRole('button', { name: 'Show a hint' })
  }

  async customiseHelpers() {
    await this.page.getByRole('link', { name: 'Customise helpers' }).click()
  }

  async expectOnSettings() {
    await expect(
      this.page.getByRole('heading', { name: 'Settings' }),
    ).toBeVisible()
  }

  get colourToggle() {
    return this.page.getByRole('button', {
      name: /^(Pick a colour|Tap to cycle)$/,
    })
  }

  get friendsTimes() {
    return this.page.getByRole('button', { name: "Friends' times" })
  }

  get openInApp() {
    return this.page.getByRole('link', { name: 'Open in app' })
  }

  async openCalendarDay(date: string) {
    await this.page
      .getByRole('button', { name: new RegExp(`^${date},`) })
      .click()
  }

  async open() {
    await this.page.goto('./#/two-tone')
    await expect(
      this.page.getByRole('heading', { name: 'Two Tone' }),
    ).toBeVisible()
  }

  async openChallenge({ size, query }: { size: number; query: string }) {
    await this.page.goto(`./#/two-tone/play/${size}?${query}`)
    await expect(this.board).toBeVisible()
  }

  async openDaily(size: number) {
    await this.page
      .getByRole('button', { name: `Daily ${size} x ${size}` })
      .click()
    await expect(this.board).toBeVisible()
  }

  sizeTile(size: number) {
    return this.page.getByRole('button', {
      name: new RegExp(`^${size} x ${size}`),
    })
  }

  async tapSize(size: number) {
    await this.sizeTile(size).click()
  }

  async startSize(size: number) {
    await this.tapSize(size)
    await expect(this.board).toBeVisible()
  }

  tile({ row, column }: { row: number; column: number }) {
    return this.board.getByRole('gridcell', {
      name: new RegExp(`^Row ${row} column ${column},`),
    })
  }

  async tapTile({ row, column }: { row: number; column: number }) {
    await this.tile({ row, column }).click()
  }

  async fillTiles({ givens, solution }: { givens: string; solution: string }) {
    const size = Math.sqrt(solution.length)
    for (const [cell, tile] of [...solution].entries()) {
      if (givens[cell] !== '.') {
        continue
      }
      const taps = TAPS_FOR[tile as keyof typeof TAPS_FOR]
      for (let i = 0; i < taps; i++) {
        await this.tapTile({
          row: Math.floor(cell / size) + 1,
          column: (cell % size) + 1,
        })
      }
    }
  }

  async closeDialog() {
    await this.page.keyboard.press('Escape')
    await expect(this.dialog).toBeHidden()
  }

  async reload() {
    await this.page.reload()
  }

  async undo() {
    await this.page.getByRole('button', { name: 'Undo the last tap' }).click()
  }

  async hint() {
    await this.page.getByRole('button', { name: 'Show a hint' }).click()
  }

  async answerResume(choice: string) {
    await expect(this.dialog).toContainText('in progress')
    await this.dialog.getByRole('button', { name: choice }).click()
  }

  async back() {
    await this.page.getByRole('button', { name: 'Back' }).click()
  }

  async openFromHome(name: 'Stats' | 'History' | 'Settings') {
    await this.page.getByRole('button', { name, exact: true }).click()
  }

  async chooseInputMode(name: string) {
    await this.page.getByRole('radio', { name }).click()
  }

  async pickColour(name: string) {
    await this.page.getByRole('radio', { name }).click()
  }

  async expectTile({
    row,
    column,
    state,
  }: {
    row: number
    column: number
    state: RegExp
  }) {
    await expect(this.tile({ row, column })).toHaveAccessibleName(state)
  }

  async expectStatsRow({ size, text }: { size: number; text: RegExp }) {
    await expect(
      this.page.getByRole('row', { name: new RegExp(`^${size} x ${size}`) }),
    ).toHaveText(text)
  }

  shareButton(name: string) {
    return this.page.getByRole('button', { name })
  }

  async share(name: string) {
    await this.page
      .context()
      .grantPermissions(['clipboard-read', 'clipboard-write'])
    await this.shareButton(name).click()
  }

  async expectShareCopied(name: string) {
    await expect(this.shareButton(name)).toHaveText('Copied')
  }

  async openScreen(screen: 'stats' | 'daily') {
    await this.page.goto(`./#/two-tone/${screen}`)
  }

  async expectScreenshot(name: string) {
    await expect(this.page).toHaveScreenshot(`${name}.png`, {
      fullPage: true,
      mask: [this.timer],
    })
  }
}
