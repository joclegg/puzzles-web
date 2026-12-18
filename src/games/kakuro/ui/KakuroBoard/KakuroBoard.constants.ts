export const GRID_COLUMNS_CLASS: Record<number, string> = {
  6: 'grid-cols-6',
  8: 'grid-cols-8',
  10: 'grid-cols-10',
  12: 'grid-cols-12',
}

export const NOTE_POSITIONS = [1, 2, 3, 4, 5, 6, 7, 8, 9]

export const HEX_BOARD_CLASS =
  '@container flex w-full max-w-md flex-col lg:max-w-[min(100%,calc((100dvh-16rem)*0.6))]'

export const HEX_ROW_CLASS =
  'flex w-[calc(100%*16/17)] -mt-[calc(100%*2/17*0.2113)] first:mt-0'

export const HEX_FRAME_CLASS =
  'bg-kk-line p-[2px] [clip-path:polygon(50%_0,100%_25%,100%_75%,50%_100%,0_75%,0_25%)]'

export const HEX_SHIFT_CLASS = 'ml-[calc(100%/17)]'

export const HEX_CELL_CLASS =
  'aspect-[0.866] w-full [clip-path:polygon(50%_0,100%_25%,100%_75%,50%_100%,0_75%,0_25%)]'

export const HEX_ACROSS_CLASS = 'absolute top-[36%] right-[5%]'

export const HEX_DOWN_CLASS = 'absolute bottom-[8%] left-[54%]'

export const HEX_SLANT_CLASS = 'absolute right-[54%] bottom-[8%]'
