import { describe, expect, it } from 'vitest'
import { HEX_GRID } from '@/games/sudoku/engine/sudoku.constants'
import { hexOutline } from '@/games/sudoku/ui/SudokuHexBoard/SudokuHexBoard.functions'

describe('hexOutline', () => {
  it('draws the flower edges and no cage edges when there are no cages', () => {
    const outline = hexOutline({
      grid: HEX_GRID,
      cageIndexByCell: HEX_GRID.rowOf.map(() => -1),
    })
    expect(outline.width).toBe(8.5)
    expect(outline.cages).toBe('')
    expect(outline.flowers.split('M')).toHaveLength(1 + 7 * 18 - 12 * 3)
  })
})
