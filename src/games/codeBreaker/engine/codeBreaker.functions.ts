import { MAX_GUESSES } from '@/games/codeBreaker/engine/codeBreaker.constants'
import type {
  CodeBreakerGame,
  Feedback,
  Puzzle,
  Rules,
} from '@/games/codeBreaker/engine/codeBreaker.types'
import { shuffled } from '@/shared/lib/random.functions'
import type { Random } from '@/shared/lib/random.types'

export function clearPeg({
  game,
  slot,
}: {
  game: CodeBreakerGame
  slot: number
}): CodeBreakerGame {
  if (isOver(game) || isRevealedSlot({ game, slot })) {
    return game
  }
  return { ...game, draft: game.draft.with(slot, null) }
}

export function decodeProgress(text: string): {
  guesses: number[][]
  revealed: number[]
} {
  const [guesses = '', revealed = ''] = text.split(';')
  return {
    guesses: digitLists(guesses),
    revealed: revealed
      .split(',')
      .filter((it) => it.length > 0)
      .map(Number),
  }
}
export function decodePuzzle(text: string): Puzzle {
  const [pegs, colours, repeats, code] = text.split(' ')
  return {
    pegs: Number(pegs),
    colours: Number(colours),
    repeats: repeats === '1',
    code: [...code].map(Number),
  }
}

export function encodeProgress(game: CodeBreakerGame): string {
  return [
    game.guesses.map((guess) => guess.join('')).join(','),
    game.revealed.join(','),
  ].join(';')
}

export function encodePuzzle(puzzle: Puzzle): string {
  return [
    puzzle.pegs,
    puzzle.colours,
    puzzle.repeats ? 1 : 0,
    puzzle.code.join(''),
  ].join(' ')
}

export function feedback({
  code,
  guess,
}: {
  code: number[]
  guess: number[]
}): Feedback {
  const exact = code.filter((colour, slot) => guess[slot] === colour).length
  const shared = [...new Set(code)].reduce(
    (sum, colour) =>
      sum +
      Math.min(
        code.filter((it) => it === colour).length,
        guess.filter((it) => it === colour).length,
      ),
    0,
  )
  return { exact, partial: shared - exact }
}

export function generatePuzzle({
  rules,
  random,
}: {
  rules: Rules
  random: Random
}): Puzzle {
  const colours = Array.from({ length: rules.colours }, (_, index) => index)
  const code = rules.repeats
    ? Array.from({ length: rules.pegs }, () =>
        random.nextIntBelow(rules.colours),
      )
    : shuffled({ items: colours, random }).slice(0, rules.pegs)
  return { ...rules, code }
}

export function guessLimit(game: CodeBreakerGame): number {
  return MAX_GUESSES + game.extraGuesses
}

export function isLost(game: CodeBreakerGame): boolean {
  return !isSolved(game) && game.guesses.length >= guessLimit(game)
}

export function isSolved(game: CodeBreakerGame): boolean {
  const last = game.guesses.at(-1)
  return (
    last !== undefined &&
    last.every((colour, slot) => colour === game.puzzle.code[slot])
  )
}

export function newGame(puzzle: Puzzle): CodeBreakerGame {
  return {
    puzzle,
    guesses: [],
    draft: Array.from({ length: puzzle.pegs }, () => null),
    revealed: [],
    extraGuesses: 0,
  }
}

export function placePeg({
  game,
  colour,
  slot = game.draft.indexOf(null),
}: {
  game: CodeBreakerGame
  colour: number
  slot?: number
}): CodeBreakerGame {
  if (isOver(game) || game.draft[slot] !== null) {
    return game
  }
  return { ...game, draft: game.draft.with(slot, colour) }
}

export function replay({
  puzzle,
  guesses,
  revealed,
  extraGuesses = 0,
}: {
  puzzle: Puzzle
  guesses: number[][]
  revealed: number[]
  extraGuesses?: number
}): CodeBreakerGame {
  return withDraft({ ...newGame(puzzle), guesses, revealed, extraGuesses })
}

export function shareText({
  game,
  title,
  duration,
}: {
  game: CodeBreakerGame
  title: string
  duration: string
}): string {
  const score = isSolved(game) ? game.guesses.length : 'X'
  const code = game.puzzle.code
  const grid = game.guesses.map((guess) => {
    const { exact, partial } = feedback({ code, guess })
    return (
      '🟩'.repeat(exact) +
      '🟨'.repeat(partial) +
      '⬛'.repeat(code.length - exact - partial)
    )
  })
  return [`${title} ${score}/${MAX_GUESSES} · ${duration}`, ...grid].join('\n')
}

export function submit(game: CodeBreakerGame): CodeBreakerGame {
  if (isOver(game) || game.draft.includes(null)) {
    return game
  }
  return withDraft({
    ...game,
    guesses: [...game.guesses, game.draft.map((colour) => colour ?? 0)],
    draft: game.draft.map(() => null),
  })
}

export function withHint(game: CodeBreakerGame): CodeBreakerGame {
  const slot = game.puzzle.code.findIndex(
    (colour, index) =>
      !game.revealed.includes(index) && game.draft[index] !== colour,
  )
  if (isOver(game) || slot < 0) {
    return game
  }
  return withDraft({ ...game, revealed: [...game.revealed, slot] })
}

function digitLists(text: string): number[][] {
  return text
    .split(',')
    .filter((it) => it.length > 0)
    .map((it) => [...it].map(Number))
}

function isOver(game: CodeBreakerGame): boolean {
  return isSolved(game) || isLost(game)
}

function isRevealedSlot({
  game,
  slot,
}: {
  game: CodeBreakerGame
  slot: number
}) {
  return game.revealed.includes(slot)
}

function withDraft(game: CodeBreakerGame): CodeBreakerGame {
  return {
    ...game,
    draft: game.puzzle.code.map((colour, slot) =>
      game.revealed.includes(slot) ? colour : (game.draft[slot] ?? null),
    ),
  }
}
