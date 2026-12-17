import { describe, expect, it } from 'vitest'

import { newGame } from '@/games/mines/engine/mines.functions'
import { decodeBoard } from '@/games/mines/engine/minesBoard.functions'
import { NO_NOTES, toggleNote } from '@/games/mines/engine/minesNotes.functions'

const GAME = newGame(decodeBoard('4 3 0 3.11'))

describe('toggleNote', () => {
  it('marks a number in the colour', () => {
    const notes = toggleNote({
      notes: NO_NOTES,
      game: GAME,
      colour: 1,
      cell: 2,
    })

    expect([...notes.marks]).toEqual(['1:2'])
  })

  it('lets cages of two colours overlap', () => {
    const first = toggleNote({
      notes: NO_NOTES,
      game: GAME,
      colour: 0,
      cell: 3,
    })
    const notes = toggleNote({ notes: first, game: GAME, colour: 1, cell: 3 })

    expect([...notes.cages]).toEqual(['0:3', '1:3'])
  })

  it('takes a caged cell out of the cage', () => {
    const first = toggleNote({
      notes: NO_NOTES,
      game: GAME,
      colour: 0,
      cell: 3,
    })
    const notes = toggleNote({ notes: first, game: GAME, colour: 0, cell: 3 })

    expect(notes.cages.size).toBe(0)
  })

  it('clears a colour’s cage with its last mark', () => {
    const steps = [
      { colour: 0, cell: 2 },
      { colour: 0, cell: 3 },
      { colour: 1, cell: 3 },
      { colour: 0, cell: 2 },
    ]
    const notes = steps.reduce(
      (current, step) => toggleNote({ notes: current, game: GAME, ...step }),
      NO_NOTES,
    )

    expect(notes.marks.size).toBe(0)
    expect([...notes.cages]).toEqual(['1:3'])
  })

  it('ignores an empty open cell', () => {
    expect(
      toggleNote({ notes: NO_NOTES, game: GAME, colour: 0, cell: 0 }),
    ).toBe(NO_NOTES)
  })
})
