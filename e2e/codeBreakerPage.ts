import { expect, type Locator, type Page } from '@playwright/test'

export class CodeBreakerPage {
  readonly page: Page
  readonly board: Locator
  readonly checkButton: Locator
  readonly guessesLeft: Locator
  readonly answer: Locator
  readonly outOfGuesses: Locator
  readonly dialog: Locator

  constructor(page: Page) {
    this.page = page
    this.board = page.getByRole('list', { name: 'Board' })
    this.checkButton = page.getByRole('button', { name: 'Check' })
    this.guessesLeft = page.getByLabel('Guesses left')
    this.answer = page.getByRole('region', { name: 'The code' })
    this.outOfGuesses = page.getByRole('region', { name: 'Out of guesses' })
    this.dialog = page.getByRole('dialog')
  }

  async open() {
    await this.page.goto('./#/code-breaker')
    await expect(
      this.page.getByRole('heading', { name: 'Code Breaker' }),
    ).toBeVisible()
  }

  async openDaily(level: string) {
    await this.page.getByRole('button', { name: `Daily ${level}` }).click()
    await expect(this.board).toBeVisible()
  }

  async startLevel(level: string) {
    await this.page
      .getByRole('button', { name: new RegExp(`^${level}`) })
      .last()
      .click()
    await expect(this.board).toBeVisible()
  }

  peg(slot: number) {
    return this.page.getByRole('button', { name: `Peg ${slot}` })
  }

  async guess(colours: string[]) {
    for (const colour of colours) {
      await this.page
        .getByRole('group', { name: 'Colours' })
        .getByRole('button', { name: colour })
        .click()
    }
    await this.checkButton.click()
  }

  async expectGuess({ row, text }: { row: number; text: string }) {
    await expect(
      this.board.getByRole('listitem', {
        name: new RegExp(`^Guess ${row}: ${text}`),
      }),
    ).toBeVisible()
  }

  async openFromMenu(item: string) {
    await this.page.getByRole('button', { name: 'More' }).click()
    await this.page.getByRole('menuitem', { name: item }).click()
  }

  async expectMenuItemHidden(item: string) {
    await this.page.getByRole('button', { name: 'More' }).click()
    await expect(this.page.getByRole('menuitem', { name: item })).toHaveCount(0)
    await this.page.keyboard.press('Escape')
  }
}
