import { expect, type Locator, type Page } from '@playwright/test'

export class MinesPage {
  readonly page: Page
  readonly board: Locator
  readonly minesLeft: Locator
  readonly dialog: Locator
  readonly gameOver: Locator

  constructor(page: Page) {
    this.page = page
    this.board = page.getByRole('group', { name: 'Board' })
    this.minesLeft = page.getByLabel('Mines left')
    this.dialog = page.getByRole('dialog')
    this.gameOver = page.getByRole('region', { name: 'Game over' })
  }

  async open() {
    await this.page.goto('./#/mines')
    await expect(
      this.page.getByRole('heading', { name: 'Mines' }),
    ).toBeVisible()
  }

  async openDaily(level: string) {
    await this.page.getByRole('button', { name: `Daily ${level}` }).click()
    await expect(this.board).toBeVisible()
  }

  cell({ row, column }: { row: number; column: number }) {
    return this.board.getByRole('button', {
      name: new RegExp(`^Row ${row}, column ${column},`),
    })
  }

  async openCell(at: { row: number; column: number }) {
    await this.cell(at).click()
  }

  async flagCell(at: { row: number; column: number }) {
    await this.cell(at).click({ button: 'right' })
  }

  async openEveryCellBut({
    columns,
    rows,
    mines,
  }: {
    columns: number
    rows: number
    mines: number[]
  }) {
    for (let cell = 0; cell < columns * rows; cell++) {
      if (await this.dialog.isVisible()) {
        return
      }
      const at = {
        row: Math.floor(cell / columns) + 1,
        column: (cell % columns) + 1,
      }
      const hidden = (await this.cell(at).getAttribute('aria-label'))?.endsWith(
        'hidden',
      )
      if (!mines.includes(cell) && hidden) {
        await this.openCell(at)
      }
    }
  }

  async expectCell({
    row,
    column,
    state,
  }: {
    row: number
    column: number
    state: string
  }) {
    await expect(this.cell({ row, column })).toHaveAccessibleName(
      `Row ${row}, column ${column}, ${state}`,
    )
  }

  async pinch({ from, to }: { from: number; to: number }) {
    const area = await this.page.getByLabel('Board area').boundingBox()
    if (!area) {
      throw new Error('Mines board area is missing')
    }

    const x = Math.round(area.x + area.width / 2)
    const y = Math.round(area.y + 50)
    const session = await this.page.context().newCDPSession(this.page)
    await session.send('Input.dispatchTouchEvent', {
      type: 'touchStart',
      touchPoints: [{ x: x - from, y, id: 0 }],
    })
    await session.send('Input.dispatchTouchEvent', {
      type: 'touchStart',
      touchPoints: [
        { x: x - from, y, id: 0 },
        { x: x + from, y, id: 1 },
      ],
    })
    await session.send('Input.dispatchTouchEvent', {
      type: 'touchMove',
      touchPoints: [
        { x: x - to, y, id: 0 },
        { x: x + to, y, id: 1 },
      ],
    })
    await session.send('Input.dispatchTouchEvent', {
      type: 'touchEnd',
      touchPoints: [],
    })
    await session.detach()
  }

  async expectZoom(name: 'Zoom in' | 'Zoom out') {
    await expect(this.page.getByRole('button', { name })).toBeVisible()
    await expect(
      this.page.getByRole('button', { name: 'Undo the last move' }),
    ).toBeDisabled()
  }

  async toggleZoom(name: 'Zoom in' | 'Zoom out') {
    await this.page.getByRole('button', { name }).click()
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
