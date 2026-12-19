import type {
  Difficulty,
  EntryProblem,
  GameMode,
  Grid,
  HighlightStyle,
  InputMode,
  MistakeCheck,
  PlayOptions,
  SquareMode,
} from '@/games/sudoku/engine/sudoku.types'

export const NO_CAGE = -1

export const DIFFICULTY = {
  FAST: 'fast',
  BEGINNER: 'beginner',
  EASY: 'easy',
  MEDIUM: 'medium',
  HARD: 'hard',
  EXPERT: 'expert',
  EVIL: 'evil',
  HEX: 'hex',
} as const

export const DIFFICULTY_ORDER: readonly Difficulty[] = Object.values(
  DIFFICULTY,
).filter((difficulty) => difficulty !== DIFFICULTY.HEX)

export const DIFFICULTY_LABEL: Record<Difficulty, string> = {
  [DIFFICULTY.FAST]: 'Fast',
  [DIFFICULTY.BEGINNER]: 'Beginner',
  [DIFFICULTY.EASY]: 'Easy',
  [DIFFICULTY.MEDIUM]: 'Medium',
  [DIFFICULTY.HARD]: 'Hard',
  [DIFFICULTY.EXPERT]: 'Expert',
  [DIFFICULTY.EVIL]: 'Evil',
  [DIFFICULTY.HEX]: 'Hex',
}

export const GAME_MODE = {
  CLASSIC: 'classic',
  KILLER: 'killer',
  HEX: 'hex',
  KILLER_HEX: 'killerHex',
} as const

export const DAILY_SLUG: Record<GameMode, string> = {
  [GAME_MODE.CLASSIC]: 'classic',
  [GAME_MODE.KILLER]: 'killer',
  [GAME_MODE.HEX]: 'hex',
  [GAME_MODE.KILLER_HEX]: 'killer_hex',
}

export const HEX_MODES: readonly GameMode[] = [
  GAME_MODE.HEX,
  GAME_MODE.KILLER_HEX,
]

export const GAME_MODES: readonly GameMode[] = Object.values(GAME_MODE)

export const SQUARE_MODES: readonly SquareMode[] = [
  GAME_MODE.CLASSIC,
  GAME_MODE.KILLER,
]

export const SETTINGS_MODE: Record<GameMode, SquareMode> = {
  [GAME_MODE.CLASSIC]: GAME_MODE.CLASSIC,
  [GAME_MODE.KILLER]: GAME_MODE.KILLER,
  [GAME_MODE.HEX]: GAME_MODE.CLASSIC,
  [GAME_MODE.KILLER_HEX]: GAME_MODE.KILLER,
}

export const GAME_MODE_LABEL: Record<GameMode, string> = {
  [GAME_MODE.CLASSIC]: 'Classic',
  [GAME_MODE.KILLER]: 'Killer',
  [GAME_MODE.HEX]: 'Hex',
  [GAME_MODE.KILLER_HEX]: 'Killer hex',
}

export const HEX_LEVELS: readonly Difficulty[] = [
  DIFFICULTY.EASY,
  DIFFICULTY.MEDIUM,
  DIFFICULTY.HARD,
]

export const HEX_EXTRA_GIVENS: Record<Difficulty, number> = {
  [DIFFICULTY.FAST]: 0,
  [DIFFICULTY.BEGINNER]: 0,
  [DIFFICULTY.EASY]: 10,
  [DIFFICULTY.MEDIUM]: 4,
  [DIFFICULTY.HARD]: 0,
  [DIFFICULTY.EXPERT]: 0,
  [DIFFICULTY.EVIL]: 0,
  [DIFFICULTY.HEX]: 0,
}

export const HEX_CAGE_SIZE: Record<Difficulty, number> = {
  [DIFFICULTY.FAST]: 2,
  [DIFFICULTY.BEGINNER]: 2,
  [DIFFICULTY.EASY]: 2,
  [DIFFICULTY.MEDIUM]: 3,
  [DIFFICULTY.HARD]: 4,
  [DIFFICULTY.EXPERT]: 4,
  [DIFFICULTY.EVIL]: 4,
  [DIFFICULTY.HEX]: 4,
}

export const LEVELS: Record<GameMode, readonly Difficulty[]> = {
  [GAME_MODE.CLASSIC]: [
    DIFFICULTY.FAST,
    DIFFICULTY.EASY,
    DIFFICULTY.MEDIUM,
    DIFFICULTY.HARD,
    DIFFICULTY.EXPERT,
  ],
  [GAME_MODE.KILLER]: DIFFICULTY_ORDER,
  [GAME_MODE.HEX]: HEX_LEVELS,
  [GAME_MODE.KILLER_HEX]: HEX_LEVELS,
}

export const INPUT_MODE = {
  CELL_FIRST: 'cellFirst',
  DIGIT_FIRST: 'digitFirst',
} as const

export const INPUT_MODE_LABEL: Record<InputMode, string> = {
  [INPUT_MODE.CELL_FIRST]: 'Cell first',
  [INPUT_MODE.DIGIT_FIRST]: 'Number first',
}

export const MISTAKE_CHECK = {
  OFF: 'off',
  BLOCK_CLASHES: 'blockClashes',
  SHOW_WRONG: 'showWrong',
} as const

export const MISTAKE_CHECK_LABEL: Record<MistakeCheck, string> = {
  [MISTAKE_CHECK.OFF]: 'Off',
  [MISTAKE_CHECK.BLOCK_CLASHES]: 'Block clashes',
  [MISTAKE_CHECK.SHOW_WRONG]: 'Show wrong',
}

export const HIGHLIGHT = {
  SELECTED: 'selected',
  SAME_DIGIT: 'sameDigit',
  NOTE_MATCH: 'noteMatch',
  PEER: 'peer',
  NONE: 'none',
} as const

export const HIGHLIGHT_STYLE = {
  CELL: 'cell',
  NUMBER: 'number',
  OFF: 'off',
} as const

export const HIGHLIGHT_STYLE_LABEL: Record<HighlightStyle, string> = {
  [HIGHLIGHT_STYLE.CELL]: 'Cell',
  [HIGHLIGHT_STYLE.NUMBER]: 'Number',
  [HIGHLIGHT_STYLE.OFF]: 'Off',
}

export const DEFAULT_OPTIONS: PlayOptions = {
  highlightHouses: true,
  highlightCage: true,
  sameNumberStyle: HIGHLIGHT_STYLE.CELL,
  notesStyle: HIGHLIGHT_STYLE.CELL,
  autoRemoveNotes: true,
  highlightLastPlaced: true,
}

export const STANDARD_GRID: Grid = makeGrid({ size: 9, boxRows: 3, boxCols: 3 })

export const FAST_GRID: Grid = makeGrid({ size: 6, boxRows: 2, boxCols: 3 })

export const HEX_GRID: Grid = makeHexGrid()

export const HEX_ADJACENT: number[][] = hexAdjacent(HEX_GRID)

export const HEX_FILL_BUDGET = 2000

export const DAILY_SEED_STRIDE = 31n

export const DAILY_MODE_STRIDE = 8n

export const BANK_SIZE = 10_000

export const TECHNIQUES: readonly {
  name: string
  level: Difficulty
  weight: number
  killerOnly: boolean
}[] = [
  { name: 'nakedSingle', level: DIFFICULTY.EASY, weight: 1, killerOnly: false },
  {
    name: 'hiddenSingle',
    level: DIFFICULTY.EASY,
    weight: 2,
    killerOnly: false,
  },
  {
    name: 'cageCombination',
    level: DIFFICULTY.EASY,
    weight: 3,
    killerOnly: true,
  },
  {
    name: 'lockedCandidates',
    level: DIFFICULTY.MEDIUM,
    weight: 8,
    killerOnly: false,
  },
  {
    name: 'nakedPair',
    level: DIFFICULTY.MEDIUM,
    weight: 10,
    killerOnly: false,
  },
  {
    name: 'hiddenPair',
    level: DIFFICULTY.MEDIUM,
    weight: 12,
    killerOnly: false,
  },
  { name: 'ruleOf45', level: DIFFICULTY.MEDIUM, weight: 12, killerOnly: true },
  {
    name: 'nakedTriple',
    level: DIFFICULTY.HARD,
    weight: 20,
    killerOnly: false,
  },
  {
    name: 'hiddenTriple',
    level: DIFFICULTY.HARD,
    weight: 25,
    killerOnly: false,
  },
  { name: 'xWing', level: DIFFICULTY.HARD, weight: 30, killerOnly: false },
  { name: 'xyWing', level: DIFFICULTY.HARD, weight: 35, killerOnly: false },
  {
    name: 'nakedQuad',
    level: DIFFICULTY.EXPERT,
    weight: 40,
    killerOnly: false,
  },
  {
    name: 'swordfish',
    level: DIFFICULTY.EXPERT,
    weight: 50,
    killerOnly: false,
  },
  { name: 'xyzWing', level: DIFFICULTY.EXPERT, weight: 55, killerOnly: false },
]

export const EFFORT_PER_EXTRA_COMBINATION = 4

function makeGrid({
  size,
  boxRows,
  boxCols,
}: {
  size: number
  boxRows: number
  boxCols: number
}): Grid {
  const cells = size * size
  const boxesPerRow = size / boxCols
  const rowOf = Array.from({ length: cells }, (_, cell) =>
    Math.floor(cell / size),
  )
  const colOf = Array.from({ length: cells }, (_, cell) => cell % size)
  const boxOf = rowOf.map(
    (row, cell) =>
      Math.floor(row / boxRows) * boxesPerRow +
      Math.floor(colOf[cell] / boxCols),
  )
  const all = Array.from({ length: cells }, (_, cell) => cell)
  const rows = Array.from({ length: size }, (_, r) =>
    all.filter((cell) => rowOf[cell] === r),
  )
  const cols = Array.from({ length: size }, (_, c) =>
    all.filter((cell) => colOf[cell] === c),
  )
  const boxes = Array.from({ length: size }, (_, b) =>
    all.filter((cell) => boxOf[cell] === b),
  )
  return {
    size,
    boxRows,
    boxCols,
    cells,
    allDigits: Array.from({ length: size }, (_, i) => 1 << (i + 1)).reduce(
      (a, b) => a | b,
      0,
    ),
    rowOf,
    colOf,
    boxOf,
    rows,
    cols,
    boxes,
    houses: [...rows, ...cols, ...boxes],
    housesOf: all.map((cell) => [
      rowOf[cell],
      size + colOf[cell],
      2 * size + boxOf[cell],
    ]),
    slots: [],
    peers: all.map((cell) =>
      all.filter(
        (other) =>
          other !== cell &&
          (rowOf[other] === rowOf[cell] ||
            colOf[other] === colOf[cell] ||
            boxOf[other] === boxOf[cell]),
      ),
    ),
  }
}

export const ENTRY_PROBLEM = {
  EMPTY: 'empty',
  NOT_CONNECTED: 'notConnected',
  IMPOSSIBLE_SUM: 'impossibleSum',
  NO_SOLUTION: 'noSolution',
  MULTIPLE_SOLUTIONS: 'multipleSolutions',
  TOO_HARD_TO_CHECK: 'tooHardToCheck',
} as const

export const ENTRY_PROBLEM_MESSAGE: Record<EntryProblem, string> = {
  [ENTRY_PROBLEM.EMPTY]: "Pick the cage's cells and type its sum first.",
  [ENTRY_PROBLEM.NOT_CONNECTED]: "A cage's cells must touch each other.",
  [ENTRY_PROBLEM.IMPOSSIBLE_SUM]: 'No set of different numbers makes that sum.',
  [ENTRY_PROBLEM.NO_SOLUTION]:
    'This puzzle has no answer, so there may be a typo.',
  [ENTRY_PROBLEM.MULTIPLE_SOLUTIONS]: 'This puzzle has more than one answer.',
  [ENTRY_PROBLEM.TOO_HARD_TO_CHECK]:
    'Checking this puzzle would take too long.',
}

function hexAdjacent(grid: Grid): number[][] {
  const result: number[][] = Array.from({ length: grid.cells }, () => [])
  for (const line of grid.houses.slice(
    0,
    grid.houses.length - grid.boxes.length,
  )) {
    line.slice(1).forEach((cell, index) => {
      result[cell].push(line[index])
      result[line[index]].push(cell)
    })
  }
  return result.map((cells) => cells.toSorted((a, b) => a - b))
}

function indexIn({ lists, cells }: { lists: number[][]; cells: number }) {
  const result = Array.from({ length: cells }, () => 0)
  lists.forEach((list, index) => list.forEach((cell) => (result[cell] = index)))
  return result
}

function keyOf({ q, r }: { q: number; r: number }) {
  return `${q},${r}`
}

function makeHexGrid(): Grid {
  const centres = [
    [0, 0],
    [2, 1],
    [-1, 3],
    [-3, 2],
    [-2, -1],
    [1, -3],
    [3, -2],
  ]
  const around = [
    [1, 0],
    [-1, 0],
    [0, 1],
    [0, -1],
    [1, -1],
    [-1, 1],
  ]
  const flowers = centres.map(([q, r]) => [
    [q, r],
    ...around.map(([dq, dr]) => [q + dq, r + dr]),
  ])
  const hexes = flowers.flat().toSorted((a, b) => a[1] - b[1] || a[0] - b[0])
  const cellOf = new Map(hexes.map(([q, r], cell) => [keyOf({ q, r }), cell]))
  const top = hexes[0][1]
  const offsetCol = hexes.map(([q, r]) => q + Math.floor((r - top) / 2))
  const left = Math.min(...offsetCol)
  const rowCount = hexes[hexes.length - 1][1] - top + 1
  const colCount = Math.max(...offsetCol) - left + 1
  const slots = Array.from({ length: rowCount }, () =>
    Array.from({ length: colCount }, () => -1),
  )
  hexes.forEach(([, r], cell) => {
    slots[r - top][offsetCol[cell] - left] = cell
  })
  const [rows, cols, slants] = [
    [1, 0],
    [0, 1],
    [-1, 1],
  ].map(([dq, dr]) =>
    hexes
      .filter(([q, r]) => !cellOf.has(keyOf({ q: q - dq, r: r - dr })))
      .map(([q, r]) => {
        const line: number[] = []
        for (
          let [cq, cr] = [q, r];
          cellOf.has(keyOf({ q: cq, r: cr }));
          cq += dq, cr += dr
        ) {
          line.push(cellOf.get(keyOf({ q: cq, r: cr }))!)
        }
        return line
      }),
  )
  const boxes = flowers.map((flower) =>
    flower
      .map(([q, r]) => cellOf.get(keyOf({ q, r }))!)
      .toSorted((a, b) => a - b),
  )
  const houses = [...rows, ...cols, ...slants, ...boxes].filter(
    (house) => house.length > 1,
  )
  const all = hexes.map((_, cell) => cell)
  return {
    size: 7,
    boxRows: 0,
    boxCols: 0,
    cells: hexes.length,
    allDigits: 0b11111110,
    rowOf: indexIn({ lists: rows, cells: hexes.length }),
    colOf: indexIn({ lists: cols, cells: hexes.length }),
    boxOf: indexIn({ lists: boxes, cells: hexes.length }),
    rows,
    cols,
    boxes,
    houses,
    housesOf: all.map((cell) =>
      houses.flatMap((house, index) => (house.includes(cell) ? [index] : [])),
    ),
    slots,
    peers: all.map((cell) =>
      all.filter(
        (other) =>
          other !== cell &&
          houses.some((house) => house.includes(cell) && house.includes(other)),
      ),
    ),
  }
}
