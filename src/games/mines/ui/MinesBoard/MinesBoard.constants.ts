import { LEVEL } from '@/games/mines/engine/mines.constants'
import type { Level } from '@/games/mines/engine/mines.types'

export const GRID_CLASS: Record<Level, string> = {
  [LEVEL.EASY]: 'grid-cols-9',
  [LEVEL.MEDIUM]: 'grid-cols-16',
  [LEVEL.HARD]:
    'grid-cols-16 lg:grid-flow-col lg:grid-cols-none lg:grid-rows-16',
}

export const ZOOMED_CELL_CLASS = 'size-10 text-lg'

export const CELL_CLASS: Record<Level, string> = {
  [LEVEL.EASY]: 'size-[min(9.5vw,2.75rem)] text-lg',
  [LEVEL.MEDIUM]: 'size-[min(5.2vw,2rem)] text-sm',
  [LEVEL.HARD]: 'size-[min(5.2vw,2rem)] text-sm lg:size-7',
}
