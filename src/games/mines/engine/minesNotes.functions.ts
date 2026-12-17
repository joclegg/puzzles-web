import { numberAt } from '@/games/mines/engine/mines.functions'
import type { MinesGame } from '@/games/mines/engine/mines.types'
import type { MinesNotes } from '@/games/mines/engine/minesNotes.types'

export const NO_NOTES: MinesNotes = { marks: new Set(), cages: new Set() }

export function noteKey({ colour, cell }: { colour: number; cell: number }) {
  return `${colour}:${cell}`
}

export function toggleNote({
  notes,
  game,
  colour,
  cell,
}: {
  notes: MinesNotes
  game: MinesGame
  colour: number
  cell: number
}): MinesNotes {
  const key = noteKey({ colour, cell })
  const prefix = `${colour}:`
  if (game.opened[cell] && numberAt({ game, cell }) > 0) {
    if (!notes.marks.has(key)) {
      return { ...notes, marks: new Set([...notes.marks, key]) }
    }
    const marks = new Set([...notes.marks].filter((it) => it !== key))
    if ([...marks].some((it) => it.startsWith(prefix))) {
      return { ...notes, marks }
    }
    return {
      marks,
      cages: new Set([...notes.cages].filter((it) => !it.startsWith(prefix))),
    }
  }
  if (game.opened[cell]) {
    return notes
  }
  if (notes.cages.has(key)) {
    return {
      ...notes,
      cages: new Set([...notes.cages].filter((it) => it !== key)),
    }
  }
  return { ...notes, cages: new Set([...notes.cages, key]) }
}
