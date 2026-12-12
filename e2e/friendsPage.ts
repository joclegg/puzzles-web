import { expect, type Locator, type Page } from '@playwright/test'

export class FriendsPage {
  readonly page: Page
  readonly heading: Locator
  readonly signIn: Locator

  constructor(page: Page) {
    this.page = page
    this.heading = page.getByRole('heading', { name: 'Friends' })
    this.signIn = page.getByRole('button', { name: 'Sign in to sync' })
  }

  async expectText(text: string, { exact = false } = {}) {
    await expect(this.page.getByText(text, { exact })).toBeVisible()
  }

  async openInvite(code: string) {
    await this.page.goto(`./#/friends/${code}`)
    await expect(this.heading).toBeVisible()
  }
}
