import { describe, expect, it } from 'vitest'

import {
  LEVEL_RULES,
  LEVELS,
  MAX_GUESSES,
} from '@/games/codeBreaker/engine/codeBreaker.constants'
import {
  clearPeg,
  decodeProgress,
  decodePuzzle,
  encodeProgress,
  encodePuzzle,
  feedback,
  generatePuzzle,
  guessLimit,
  isLost,
  isSolved,
  newGame,
  placePeg,
  replay,
  shareText,
  submit,
  withHint,
} from '@/games/codeBreaker/engine/codeBreaker.functions'
import type { CodeBreakerGame } from '@/games/codeBreaker/engine/codeBreaker.types'
import { createRandom } from '@/shared/lib/random.functions'

const PUZZLE = decodePuzzle('4 6 1 0123')

function guess({
  game,
  colours,
}: {
  game: CodeBreakerGame
  colours: number[]
}) {
  return submit(
    colours.reduce(
      (current, colour) => placePeg({ game: current, colour }),
      game,
    ),
  )
}

describe('feedback', () => {
  it.each([
    { code: [0, 1, 2, 3], guess: [0, 1, 2, 3], exact: 4, partial: 0 },
    { code: [0, 1, 2, 3], guess: [3, 2, 1, 0], exact: 0, partial: 4 },
    { code: [0, 0, 1, 1], guess: [0, 1, 0, 5], exact: 1, partial: 2 },
    { code: [0, 1, 2, 3], guess: [4, 4, 4, 4], exact: 0, partial: 0 },
    { code: [1, 1, 2, 2], guess: [1, 1, 1, 1], exact: 2, partial: 0 },
  ])('scores $guess against $code', ({ code, guess, exact, partial }) => {
    expect(feedback({ code, guess })).toEqual({ exact, partial })
  })
})

describe('generatePuzzle', () => {
  it.each(LEVELS)('follows the %s rules', (level) => {
    const rules = LEVEL_RULES[level]

    const puzzle = generatePuzzle({ rules, random: createRandom(9n) })

    expect(puzzle.code).toHaveLength(rules.pegs)
    expect(puzzle.code.every((it) => it >= 0 && it < rules.colours)).toBe(true)
  })

  it('never repeats a colour when repeats are off', () => {
    const codes = Array.from({ length: 50 }, (_, seed) =>
      generatePuzzle({ rules: LEVEL_RULES.easy, random: createRandom(seed) }),
    )

    expect(codes.every((it) => new Set(it.code).size === it.code.length)).toBe(
      true,
    )
  })

  it('makes the same code from the same seed', () => {
    const first = generatePuzzle({
      rules: LEVEL_RULES.hard,
      random: createRandom(11n),
    })
    const second = generatePuzzle({
      rules: LEVEL_RULES.hard,
      random: createRandom(11n),
    })

    expect(first).toEqual(second)
  })
})

describe('guessing', () => {
  it('places a colour in the chosen empty slot', () => {
    const game = placePeg({ game: newGame(PUZZLE), colour: 2, slot: 2 })

    expect(game.draft).toEqual([null, null, 2, null])
    expect(placePeg({ game, colour: 3, slot: 2 })).toBe(game)
    expect(placePeg({ game, colour: 3 }).draft).toEqual([3, null, 2, null])
  })

  it('fills pegs left to right and clears one', () => {
    const game = [4, 5].reduce(
      (current, colour) => placePeg({ game: current, colour }),
      newGame(PUZZLE),
    )

    const cleared = clearPeg({ game, slot: 0 })

    expect(game.draft).toEqual([4, 5, null, null])
    expect(cleared.draft).toEqual([null, 5, null, null])
  })

  it('does not submit a part filled guess', () => {
    const game = placePeg({ game: newGame(PUZZLE), colour: 1 })

    expect(submit(game).guesses).toEqual([])
  })

  it('solves when the guess matches the code', () => {
    const game = guess({ game: newGame(PUZZLE), colours: [0, 1, 2, 3] })

    expect(isSolved(game)).toBe(true)
    expect(isLost(game)).toBe(false)
  })

  it('loses after the last guess misses', () => {
    const game = Array.from({ length: MAX_GUESSES }).reduce<CodeBreakerGame>(
      (current) => guess({ game: current, colours: [5, 5, 5, 5] }),
      newGame(PUZZLE),
    )

    expect(isLost(game)).toBe(true)
    expect(guess({ game, colours: [0, 1, 2, 3] }).guesses).toHaveLength(
      MAX_GUESSES,
    )
  })
})

describe('extra guesses', () => {
  it('gives one more row for each extra guess', () => {
    const misses = Array.from({ length: MAX_GUESSES }, () => [5, 5, 5, 5])
    const game = replay({
      puzzle: PUZZLE,
      guesses: misses,
      revealed: [],
      extraGuesses: 1,
    })

    expect([guessLimit(game), isLost(game)]).toEqual([MAX_GUESSES + 1, false])
    expect(isSolved(guess({ game, colours: [0, 1, 2, 3] }))).toBe(true)
  })
})

describe('withHint', () => {
  it('reveals the first peg not yet right and keeps it', () => {
    const game = withHint(placePeg({ game: newGame(PUZZLE), colour: 0 }))

    expect(game.revealed).toEqual([1])
    expect(game.draft).toEqual([0, 1, null, null])
    expect(clearPeg({ game, slot: 1 }).draft[1]).toBe(1)
  })
})

describe('progress', () => {
  it('round trips the puzzle and the progress', () => {
    const game = withHint(
      guess({ game: newGame(PUZZLE), colours: [5, 4, 3, 2] }),
    )

    const restored = replay({
      puzzle: PUZZLE,
      ...decodeProgress(encodeProgress(game)),
    })

    expect(decodePuzzle(encodePuzzle(PUZZLE))).toEqual(PUZZLE)
    expect(restored).toEqual(game)
  })
})

describe('shareText', () => {
  it('shares the number of guesses and only the feedback for each guess', () => {
    const game = replay({
      puzzle: PUZZLE,
      guesses: [[0, 2, 4, 5], PUZZLE.code],
      revealed: [],
    })
    expect(shareText({ game, title: 'Easy', duration: '0:42' })).toBe(
      'Easy 2/10 · 0:42\n🟩🟨⬛⬛\n🟩🟩🟩🟩',
    )
  })

  it('marks a lost game with X and includes all ten guesses', () => {
    const game = replay({
      puzzle: PUZZLE,
      guesses: Array.from({ length: MAX_GUESSES }, () => [4, 4, 4, 4]),
      revealed: [],
    })
    expect(shareText({ game, title: 'Easy', duration: '0:42' })).toBe(
      'Easy X/10 · 0:42' + '\n⬛⬛⬛⬛'.repeat(MAX_GUESSES),
    )
  })
})
