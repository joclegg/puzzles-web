import { shuffled } from '@/shared/lib/random.functions'
import type { Random } from '@/shared/lib/random.types'

export function alternativeNames(random: Random): Record<string, string> {
  const [blocks, squares] = shuffled({ items: ['Blocks', 'Squares'], random })
  const [numberBlocks, numberSquares] = shuffled({
    items: ['Number Blocks', 'Number Squares'],
    random,
  })
  const [first, second, third] = shuffled({
    items: ['Words 1', 'Words 2', 'Words 3'],
    random,
  })

  return {
    Chess: 'Horse Squares',
    Mines: random.nextBoolean() ? 'Shortsightedlines' : 'Oopsquares',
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
