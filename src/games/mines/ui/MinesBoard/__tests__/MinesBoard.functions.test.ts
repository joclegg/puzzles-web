import { describe, expect, it } from 'vitest'

import { hexNoteEdges } from '@/games/mines/ui/MinesBoard/MinesBoard.functions'

describe('hexNoteEdges', () => {
  it('draws every edge of a lone cell', () => {
    expect(
      hexNoteEdges({ columns: 3, rows: 3, cell: 4, caged: (c) => c === 4 }),
    ).toEqual([true, true, true, true, true, true])
  })

  it('leaves out the edges shared with caged neighbours on an even row', () => {
    const cage = new Set([0, 1, 3])
    expect(
      hexNoteEdges({ columns: 3, rows: 3, cell: 0, caged: (c) => cage.has(c) }),
    ).toEqual([true, false, false, true, true, true])
  })

  it('shifts the neighbours of an odd row to the right', () => {
    const cage = new Set([4, 1, 2, 7, 8])
    expect(
      hexNoteEdges({ columns: 3, rows: 3, cell: 4, caged: (c) => cage.has(c) }),
    ).toEqual([false, true, false, false, true, false])
  })
})
