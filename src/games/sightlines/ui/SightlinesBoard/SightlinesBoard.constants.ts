import { DOT } from '@/games/sightlines/engine/sightlines.constants'
import type { Dot } from '@/games/sightlines/engine/sightlines.types'

export const GRID_COLUMNS_CLASS: Record<number, string> = {
  4: 'grid-cols-4',
  5: 'grid-cols-5',
  6: 'grid-cols-6',
  7: 'grid-cols-7',
  8: 'grid-cols-8',
  9: 'grid-cols-9',
}

export const DOT_CLASS: Record<Dot, string> = {
  [DOT.BLUE]: 'bg-sl-blue border-b-sl-blue-edge',
  [DOT.RED]: 'bg-sl-red border-b-sl-red-edge',
  [DOT.EMPTY]: 'bg-sl-empty border-b-sl-empty',
}

export const DOT_NAME: Record<Dot, string> = {
  [DOT.BLUE]: 'blue',
  [DOT.RED]: 'red',
  [DOT.EMPTY]: 'empty',
}

export const HEX_BOARD_CLASS =
  'flex w-full max-w-md flex-col lg:max-w-[min(100%,calc((100dvh-16rem)*0.7))]'

export const HEX_ROW_CLASS: Record<number, string> = {
  5: 'flex w-[calc(100%*10/11)]',
  7: 'flex w-[calc(100%*14/15)]',
  9: 'flex w-[calc(100%*18/19)]',
}

export const HEX_SHIFT_CLASS: Record<number, string> = {
  5: 'ml-[calc(100%/11)]',
  7: 'ml-[calc(100%/15)]',
  9: 'ml-[calc(100%/19)]',
}

export const HEX_CELL_CLASS = 'min-w-0 flex-1 p-[2px]'

export const HEX_TEXT_CLASS: Record<number, string> = {
  5: 'text-xl',
  7: 'text-lg',
  9: 'text-base',
}
