import { describe, expect, it } from 'vitest'

import {
  boardSquares,
  isLightSquare,
  squareLabel,
} from '@/games/chess/ui/ChessBoard/ChessBoard.functions'
import { squareFromName } from '@/games/chess/engine/chessBoard.functions'

describe('boardSquares', () => {
  it('puts a8 top left for white and h1 top left for black', () => {
    expect(boardSquares('w')[0]).toBe(squareFromName('a8'))
    expect(boardSquares('w')[63]).toBe(squareFromName('h1'))
    expect(boardSquares('b')[0]).toBe(squareFromName('h1'))
    expect(boardSquares('b')[63]).toBe(squareFromName('a8'))
  })
})

describe('isLightSquare', () => {
  it.each([
    ['a1', false],
    ['h1', true],
    ['e4', true],
    ['d4', false],
  ])('colours %s', (name, light) => {
    expect(isLightSquare(squareFromName(name))).toBe(light)
  })
})

describe('squareLabel', () => {
  it('names the square and any piece on it', () => {
    expect(squareLabel({ square: squareFromName('g1'), piece: 'N' })).toBe(
      'g1, white knight',
    )
    expect(squareLabel({ square: squareFromName('e5'), piece: null })).toBe(
      'e5',
    )
  })
})
