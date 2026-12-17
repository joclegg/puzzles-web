export const INPUT_METHOD = {
  SWITCH: 'switch',
  MENU: 'menu',
  SWAP: 'swap',
  CLEAR: 'clear',
  ONE_FLAG: 'one-flag',
  NOTES: 'notes',
  NEXT_FLAG: 'next-flag',
} as const

export const INPUT_METHODS = [
  {
    id: INPUT_METHOD.SWITCH,
    label: '1 · Switch',
    help: 'Tap does what the switch under the board says. Long press always flags.',
  },
  {
    id: INPUT_METHOD.MENU,
    label: '2 · Mini menu',
    help: 'Tap a hidden square, then choose Open or Flag. Tap a number to clear around it.',
  },
  {
    id: INPUT_METHOD.SWAP,
    label: '3 · Swapped',
    help: 'Tap flags. Long press opens. Tap a number to clear around it.',
  },
  {
    id: INPUT_METHOD.CLEAR,
    label: '4 · Flag and clear',
    help: 'Tap flags. Tap a number to open everything around it. Long press opens one square.',
  },
  {
    id: INPUT_METHOD.ONE_FLAG,
    label: '5 · Number flags',
    help: 'Tap opens. Tap a number to light up its hidden squares, then tap one to flag it. A fully flagged number clears the rest.',
  },
  {
    id: INPUT_METHOD.NEXT_FLAG,
    label: '7 · Number, then flag',
    help: 'Tap opens. Tap a number, and your next tap flags a square next to it. A number with all its flags does nothing.',
  },
  {
    id: INPUT_METHOD.NOTES,
    label: '6 · Notes',
    help: 'Tap opens, long press flags. Turn on notes, pick a colour, tap a number to mark it, then tap hidden squares to cage them. Cages can overlap, and a square or number can hold several colours. Tap a marked number again to clear it.',
  },
] as const

export const NOTE_COLOURS = [
  {
    id: 'red',
    swatch: 'bg-red-500',
    tint: 'bg-red-500/35!',
    edge: 'border-red-500',
  },
  {
    id: 'blue',
    swatch: 'bg-blue-500',
    tint: 'bg-blue-500/35!',
    edge: 'border-blue-500',
  },
  {
    id: 'green',
    swatch: 'bg-green-500',
    tint: 'bg-green-500/35!',
    edge: 'border-green-500',
  },
  {
    id: 'amber',
    swatch: 'bg-amber-400',
    tint: 'bg-amber-400/45!',
    edge: 'border-amber-400',
  },
  {
    id: 'purple',
    swatch: 'bg-purple-500',
    tint: 'bg-purple-500/35!',
    edge: 'border-purple-500',
  },
] as const

export const LAB_LEVELS = ['easy', 'medium', 'hard'] as const
