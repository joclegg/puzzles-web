import { TILE } from '@/games/twoTone/engine/twoTone.constants'
import type { Tile } from '@/games/twoTone/engine/twoTone.types'

export const GRID_COLUMNS_CLASS: Record<number, string> = {
  4: 'grid-cols-4',
  6: 'grid-cols-6',
  8: 'grid-cols-8',
  10: 'grid-cols-10',
  12: 'grid-cols-12',
}

export const TILE_CLASS: Record<Tile, string> = {
  [TILE.RED]: 'bg-tt-red border-b-tt-red-edge',
  [TILE.BLUE]: 'bg-tt-blue border-b-tt-blue-edge',
  [TILE.YELLOW]: 'bg-tt-yellow border-b-tt-yellow-edge',
  [TILE.EMPTY]: 'bg-tt-empty border-b-tt-empty',
}

export const TILE_NAME: Record<Tile, string> = {
  [TILE.RED]: 'red',
  [TILE.BLUE]: 'blue',
  [TILE.YELLOW]: 'yellow',
  [TILE.EMPTY]: 'empty',
}

export const HEX_BOARD_CLASS =
  'flex w-full max-w-md flex-col lg:max-w-[min(100%,calc((100dvh-16rem)*0.62))]'

export const HEX_ROW_CLASS: Record<number, string> = {
  5: 'flex w-[calc(100%*10/11)] -mt-[calc(100%*2/11*0.2113)] first:mt-0',
  7: 'flex w-[calc(100%*14/15)] -mt-[calc(100%*2/15*0.2113)] first:mt-0',
  9: 'flex w-[calc(100%*18/19)] -mt-[calc(100%*2/19*0.2113)] first:mt-0',
}

export const HEX_SHIFT_CLASS: Record<number, string> = {
  5: 'ml-[calc(100%/11)]',
  7: 'ml-[calc(100%/15)]',
  9: 'ml-[calc(100%/19)]',
}

export const HEX_CELL_CLASS = 'flex-1'

const HEX_CLIP =
  '[clip-path:polygon(50%_0,100%_25%,100%_75%,50%_100%,0_75%,0_25%)]'

export const HEX_TILE_CLASS = `relative block aspect-[0.866] w-full ${HEX_CLIP}`

export const HEX_LAYER_CLASS = `absolute inset-[7%] ${HEX_CLIP}`

export const HEX_FACE_CLASS = `absolute inset-x-[7%] top-[7%] bottom-[12%] ${HEX_CLIP}`

export const HEX_EDGE_CLASS: Record<Tile, string> = {
  [TILE.RED]: 'bg-tt-red-edge',
  [TILE.BLUE]: 'bg-tt-blue-edge',
  [TILE.YELLOW]: 'bg-tt-yellow-edge',
  [TILE.EMPTY]: 'bg-tt-empty',
}

export const HEX_FACE_COLOUR_CLASS: Record<Tile, string> = {
  [TILE.RED]: 'bg-tt-red',
  [TILE.BLUE]: 'bg-tt-blue',
  [TILE.YELLOW]: 'bg-tt-yellow',
  [TILE.EMPTY]: 'bg-tt-empty',
}
