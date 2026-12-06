import { expect, type Locator, type Page } from '@playwright/test'
import { serveBank } from '@e2e/banks'

export class ChessPage {
  readonly page: Page
  readonly board: Locator
  readonly dialog: Locator
  readonly status: Locator

  constructor(page: Page) {
    this.page = page
    this.board = page.getByRole('group', { name: 'Board' })
    this.dialog = page.getByRole('dialog')
    this.status = page.getByTestId('chess-status')
  }

  async useBank({ path, lines }: { path: string; lines: string[] }) {
    await serveBank({ page: this.page, path, lines })
  }

  async open() {
    await this.page.goto('./#/chess')
    await expect(
      this.page.getByRole('heading', { name: 'Chess' }),
    ).toBeVisible()
  }

  async openDaily(level: string) {
    await this.page.getByRole('button', { name: `Daily ${level}` }).click()
    await expect(this.board).toBeVisible()
  }

  square(name: string) {
    return this.board.getByRole('button', {
      name: new RegExp(`^${name}(,|$)`),
    })
  }

  async move(uci: string) {
    await this.square(uci.slice(0, 2)).click()
    await this.square(uci.slice(2, 4)).click()
  }

  async promoteTo(piece: string) {
    await this.dialog.getByRole('button', { name: piece }).click()
  }

  async undo() {
    await this.page.getByRole('button', { name: 'Undo the last move' }).click()
  }

  async hint() {
    await this.page.getByRole('button', { name: 'Show a hint' }).click()
  }

  async back() {
    await this.page.getByRole('button', { name: 'Back' }).click()
  }

  async reload() {
    await this.page.reload()
    await expect(this.board).toBeVisible()
  }

  async closeDialog() {
    await this.page.keyboard.press('Escape')
    await expect(this.dialog).toBeHidden()
  }

  async openFromHome(name: 'Stats' | 'History' | 'Settings') {
    await this.page.getByRole('button', { name, exact: true }).click()
  }

  async expectStatus(text: string | RegExp) {
    await expect(this.status).toHaveText(text)
  }

  async expectSquare({ name, label }: { name: string; label: RegExp }) {
    await expect(this.square(name)).toHaveAccessibleName(label)
  }

  async expectTopLeft(name: string) {
    await expect(this.board.getByRole('button').first()).toHaveAccessibleName(
      new RegExp(`^${name}(,|$)`),
    )
  }

  async expectStatsRow({ level, text }: { level: string; text: RegExp }) {
    await expect(
      this.page.getByRole('row', { name: new RegExp(`^${level}`) }),
    ).toHaveText(text)
  }

  async expectScreenshot(name: string) {
    await expect(this.page).toHaveScreenshot(`${name}.png`, {
      fullPage: true,
      mask: [this.page.getByRole('heading', { level: 1 }).locator('+ p')],
    })
  }
}
