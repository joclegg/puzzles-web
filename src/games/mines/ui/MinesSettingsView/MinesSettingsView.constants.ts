export const TAP_CELL = {
  OPEN: 'open',
  FLAG: 'flag',
} as const

export const TAP_CELL_LABEL = {
  [TAP_CELL.OPEN]: 'Open',
  [TAP_CELL.FLAG]: 'Flag',
} as const

export const TAP_NUMBER = {
  OFF: 'off',
  FLAG: 'flag',
  HIGHLIGHT: 'highlight',
} as const

export const TAP_NUMBER_LABEL = {
  [TAP_NUMBER.OFF]: 'Off',
  [TAP_NUMBER.FLAG]: 'Flag, no highlight',
  [TAP_NUMBER.HIGHLIGHT]: 'Flag, highlighted',
} as const
