import { LEVEL } from '@/games/mines/engine/mines.constants'
import type { Level } from '@/games/mines/engine/mines.types'

export const GRID_CLASS: Record<Level, string> = {
  [LEVEL.EASY]: 'grid-cols-9',
  [LEVEL.MEDIUM]: 'grid-cols-16',
  [LEVEL.HARD]:
    'grid-cols-16 lg:grid-flow-col lg:grid-cols-none lg:grid-rows-16',
  [LEVEL.HEX]: 'flex flex-col',
  [LEVEL.HEX_EASY]: 'flex flex-col',
  [LEVEL.HEX_HARD]: 'flex flex-col',
}

export const ZOOMED_CELL_CLASS = 'size-10 text-lg'

export const CELL_CLASS: Record<Level, string> = {
  [LEVEL.EASY]: 'size-[min(9.5vw,2.75rem)] text-lg',
  [LEVEL.MEDIUM]: 'size-[min(5.2vw,2rem)] text-sm',
  [LEVEL.HARD]: 'size-[min(5.2vw,2rem)] text-sm lg:size-7',
  [LEVEL.HEX]:
    'h-[calc(min(11.5vw,3rem)*1.1547)] w-[min(11.5vw,3rem)] text-lg rounded-none [clip-path:polygon(50%_0,100%_25%,100%_75%,50%_100%,0_75%,0_25%)]',
  [LEVEL.HEX_EASY]:
    'h-[calc(min(11.5vw,3rem)*1.1547)] w-[min(11.5vw,3rem)] text-lg rounded-none [clip-path:polygon(50%_0,100%_25%,100%_75%,50%_100%,0_75%,0_25%)]',
  [LEVEL.HEX_HARD]:
    'h-[calc(min(9vw,2.5rem)*1.1547)] w-[min(9vw,2.5rem)] text-base rounded-none [clip-path:polygon(50%_0,100%_25%,100%_75%,50%_100%,0_75%,0_25%)]',
}

export const HEX_ROW_CLASS = 'flex gap-px'

export const HEX_OVERLAP_CLASS: Record<Level, string> = {
  [LEVEL.EASY]: '',
  [LEVEL.MEDIUM]: '',
  [LEVEL.HARD]: '',
  [LEVEL.HEX]: '-mt-[calc(min(11.5vw,3rem)*0.2887-1px)]',
  [LEVEL.HEX_EASY]: '-mt-[calc(min(11.5vw,3rem)*0.2887-1px)]',
  [LEVEL.HEX_HARD]: '-mt-[calc(min(9vw,2.5rem)*0.2887-1px)]',
}

export const HEX_SHIFT_CLASS: Record<Level, string> = {
  [LEVEL.EASY]: '',
  [LEVEL.MEDIUM]: '',
  [LEVEL.HARD]: '',
  [LEVEL.HEX]: 'pl-[calc(min(11.5vw,3rem)/2)]',
  [LEVEL.HEX_EASY]: 'pl-[calc(min(11.5vw,3rem)/2)]',
  [LEVEL.HEX_HARD]: 'pl-[calc(min(9vw,2.5rem)/2)]',
}
