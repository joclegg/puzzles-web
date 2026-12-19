export const NUMBER_CLASS: Record<number, string> = {
  1: 'text-mn-n1',
  2: 'text-mn-n2',
  3: 'text-mn-n3',
  4: 'text-mn-n4',
  5: 'text-mn-n5',
  6: 'text-mn-n6',
  7: 'text-mn-n7',
  8: 'text-mn-n8',
}

export const LONG_PRESS_MS = 400

const HEX_CLIP =
  '[clip-path:polygon(50%_0,100%_25%,100%_75%,50%_100%,0_75%,0_25%)]'

export const HEX_LAYER_CLASS = `absolute inset-[5%] ${HEX_CLIP}`

export const HEX_HINT_LAYER_CLASS = `absolute inset-[14%] ${HEX_CLIP}`

export const HEX_EDGE_CLASS = 'bg-mn-hidden-edge'

export const HEX_FACE_CLASS = `absolute inset-x-0 top-0 bottom-[10%] bg-mn-hidden ${HEX_CLIP}`

export const HEX_NOTE_POINTS = [
  [50, 0],
  [100, 28.87],
  [100, 86.6],
  [50, 115.47],
  [0, 86.6],
  [0, 28.87],
] as const

export const HEX_NOTE_CENTRE = [50, 57.735] as const
