import { shuffled } from '@/shared/lib/random.functions'
import type { Random } from '@/shared/lib/random.types'

const HEX_NAMES = new Set(['Hexes', 'Number Hexes'])

export function alternativeNames(random: Random): Record<string, string> {
  const [blocks, squares] = shuffled({
    items: ['Blocks', 'Squares', 'Hexes'],
    random,
  })
  const [numberBlocks, numberSquares] = shuffled({
    items: ['Number Blocks', 'Number Squares', 'Number Hexes'],
    random,
  })
  const [first, second, third] = shuffled({
    items: ['Words 1', 'Words 2', 'Words 3'],
    random,
  })

  return {
    Chess: 'Horse Squares',
    Mines: random.nextBoolean() ? 'Oopsquares' : 'Noopsquares',
    'Code Breaker': 'Colour Words',
    'Slide Out': 'Rectangles',
    Solitaire: 'Card Stacks',
    'Two Tone': blocks,
    Sightlines: squares,
    Sudoku: numberBlocks,
    Kakuro: numberSquares,
    'Five Letters': first,
    'Word Wheel': second,
    Crossword: third,
  }
}

export function hasHexName({
  name,
  names,
}: {
  name: string
  names: Record<string, string>
}): boolean {
  return HEX_NAMES.has(names[name])
}

export function hexGameName({
  name,
  names,
}: {
  name: string
  names: Record<string, string>
}): string {
  return `Hex ${names[name] ?? name}`
}

export function renameGameText({
  text,
  names,
}: {
  text: string
  names: Record<string, string>
}): string {
  return text
    .split('\n')
    .map((line) => {
      if (names['Five Letters'] && line.startsWith('Daily puzzle 2')) {
        return `${names['Five Letters']} · ${line}`
      }
      const name = Object.keys(names).find(
        (name) => line === name || line.startsWith(`${name} `),
      )
      return name ? names[name] + line.slice(name.length) : line
    })
    .join('\n')
}

const OOPSQUARES_RULES: readonly (readonly [RegExp, string])[] = [
  [/\bboom\b/gi, 'oops'],
  [/\btry again\b/gi, 'un-oops me'],
  [/\bnew board\b/gi, 'fresh oopsquares'],
  [/\bhome\b/gi, 'noop'],
  [/every cell that is not a mine/gi, 'every noopsquare'],
  [/it is safe to open/gi, 'it is a noopsquare'],
  [/this flag is not on a mine/gi, 'this is not an oopsquare'],
  [/flags are not on mines/gi, 'are not oopsquares'],
  [/flag the cells you know are mines/gi, 'flag the oopsquares you know'],
  [/place flags/gi, 'place oopsquares'],
  [/flag mode/gi, 'oopsquare mode'],
  [/\ba mine\b/gi, 'an oopsquare'],
  [/\bmines\b/gi, 'oopsquares'],
  [/\bmine\b/gi, 'oopsquare'],
]

export function oopsquaresText(text: string): string {
  return OOPSQUARES_RULES.reduce(
    (current, [pattern, replacement]) =>
      current.replace(pattern, (match) =>
        match[0] === match[0].toUpperCase()
          ? replacement[0].toUpperCase() + replacement.slice(1)
          : replacement,
      ),
    text,
  )
}
