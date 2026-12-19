import type { Grid } from '@/games/sudoku/engine/sudoku.types'
import { HEX_CAGE_INSET } from '@/games/sudoku/ui/SudokuHexBoard/SudokuHexBoard.constants'

export function hexOutline({
  grid,
  cageIndexByCell,
}: {
  grid: Grid
  cageIndexByCell: number[]
}) {
  const height = 1 / Math.cos(Math.PI / 6)
  const flowers: string[] = []
  const cages: string[] = []
  const thin: string[] = []
  grid.slots.forEach((slots, row) => {
    const shift = row % 2
    slots.forEach((cell, col) => {
      if (cell < 0) {
        return
      }
      const x = col + shift * 0.5 + 0.5
      const y = row * 0.75 * height + height / 2
      const corners = [
        [x, y - height / 2],
        [x + 0.5, y - height / 4],
        [x + 0.5, y + height / 4],
        [x, y + height / 2],
        [x - 0.5, y + height / 4],
        [x - 0.5, y - height / 4],
      ]
      const across = [
        slotAt({ grid, row: row - 1, col: col + shift }),
        slotAt({ grid, row, col: col + 1 }),
        slotAt({ grid, row: row + 1, col: col + shift }),
        slotAt({ grid, row: row + 1, col: col + shift - 1 }),
        slotAt({ grid, row, col: col - 1 }),
        slotAt({ grid, row: row - 1, col: col + shift - 1 }),
      ]
      const cage = cageIndexByCell[cell] ?? -1
      across.forEach((other, side) => {
        const [from, to] = [corners[side], corners[(side + 1) % 6]]
        if (cage !== -1 && (other === -1 || cageIndexByCell[other] !== cage)) {
          const [a, b] = [from, to].map(([px, py]) => [
            px + (x - px) * HEX_CAGE_INSET,
            py + (y - py) * HEX_CAGE_INSET,
          ])
          cages.push(segment({ from: a, to: b }))
        }
        if (other !== -1 && other < cell) {
          return
        }
        const path = segment({ from, to })
        if (other === -1 || grid.boxOf[other] !== grid.boxOf[cell]) {
          flowers.push(path)
        } else {
          thin.push(path)
        }
      })
    })
  })
  return {
    width: (grid.slots[0]?.length ?? 0) + 0.5,
    height: ((grid.slots.length - 1) * 0.75 + 1) * height,
    flowers: flowers.join(''),
    cages: cages.join(''),
    thin: thin.join(''),
  }
}

function segment({ from, to }: { from: number[]; to: number[] }) {
  return `M${from[0].toFixed(3)} ${from[1].toFixed(3)}L${to[0].toFixed(3)} ${to[1].toFixed(3)}`
}

function slotAt({ grid, row, col }: { grid: Grid; row: number; col: number }) {
  return grid.slots[row]?.[col] ?? -1
}
