import type {
  ChessGame,
  Hint,
  Position,
  Puzzle,
  Side,
} from '@/games/chess/engine/chess.types'
import {
  applyMove,
  isCheckmate,
  legalMoves,
  moveFromUci,
  moveToUci,
  parseFen,
} from '@/games/chess/engine/chessBoard.functions'

export function decodeMoves(text: string): string[] {
  return text.split(' ').filter((move) => move.length > 0)
}

export function decodePuzzle(line: string): Puzzle {
  const [id, fen, moves, rating, themes] = line.split('|')
  const [setup, ...solution] = decodeMoves(moves)
  return {
    id,
    start: applyMove({ position: parseFen(fen), move: moveFromUci(setup) }),
    setup,
    solution,
    rating: Number(rating),
    themes: decodeMoves(themes ?? ''),
  }
}

export function encodeMoves(moves: string[]): string {
  return moves.join(' ')
}

export function isPromotion({
  game,
  from,
  to,
}: {
  game: ChessGame
  from: number
  to: number
}): boolean {
  return legalMoves(positionOf(game)).some(
    (move) => move.from === from && move.to === to && move.promotion !== null,
  )
}

export function isSolved(game: ChessGame): boolean {
  return (
    game.moves.length >= game.puzzle.solution.length ||
    (game.moves.length % 2 === 1 && isCheckmate(positionOf(game)))
  )
}

export function lastMoveOf(game: ChessGame): string {
  return game.moves.at(-1) ?? game.puzzle.setup
}

export function mateIn(puzzle: Puzzle): number | null {
  const theme = puzzle.themes.find((it) => /^mateIn\d$/.test(it))
  return theme === undefined ? null : Number(theme.slice(6))
}

export function newGame({
  puzzle,
  moves = [],
}: {
  puzzle: Puzzle
  moves?: string[]
}): ChessGame {
  return { puzzle, moves, hint: null, wrong: null }
}

export function play({
  game,
  move,
}: {
  game: ChessGame
  move: string
}): ChessGame {
  if (isSolved(game)) {
    return game
  }
  const position = positionOf(game)
  if (!legalMoves(position).some((it) => moveToUci(it) === move)) {
    return game
  }
  const expected = game.puzzle.solution[game.moves.length]
  const after = applyMove({ position, move: moveFromUci(move) })
  if (move !== expected && !isCheckmate(after)) {
    return { ...game, hint: null, wrong: move }
  }
  const reply = game.puzzle.solution[game.moves.length + 1]
  const moves =
    reply === undefined || isCheckmate(after)
      ? [...game.moves, move]
      : [...game.moves, move, reply]
  return { ...game, moves, hint: null, wrong: null }
}

export function playerSide(puzzle: Puzzle): Side {
  return puzzle.start.turn
}

export function positionOf(game: ChessGame): Position {
  return game.moves.reduce(
    (position, move) => applyMove({ position, move: moveFromUci(move) }),
    game.puzzle.start,
  )
}

export function restart(game: ChessGame): ChessGame {
  return newGame({ puzzle: game.puzzle })
}

export function revealSolution(game: ChessGame): ChessGame {
  return {
    ...game,
    moves: [...game.puzzle.solution],
    hint: null,
    wrong: null,
  }
}

export function tapSquare({
  game,
  selected,
  square,
}: {
  game: ChessGame
  selected: number | null
  square: number
}): { selected: number | null; move: { from: number; to: number } | null } {
  if (isSolved(game)) {
    return { selected: null, move: null }
  }
  if (
    selected !== null &&
    targetsOf({ game, from: selected }).includes(square)
  ) {
    return { selected: null, move: { from: selected, to: square } }
  }
  if (square === selected || targetsOf({ game, from: square }).length === 0) {
    return { selected: null, move: null }
  }
  return { selected: square, move: null }
}

export function targetsOf({
  game,
  from,
}: {
  game: ChessGame
  from: number | null
}): number[] {
  if (from === null || isSolved(game)) {
    return []
  }
  return [
    ...new Set(
      legalMoves(positionOf(game))
        .filter((move) => move.from === from)
        .map((move) => move.to),
    ),
  ]
}

export function uciOf({
  from,
  to,
  promotion = null,
}: {
  from: number
  to: number
  promotion?: string | null
}): string {
  return moveToUci({ from, to, promotion })
}

export function undo(game: ChessGame): ChessGame {
  if (isSolved(game) || game.moves.length === 0) {
    return { ...game, hint: null, wrong: null }
  }
  return {
    ...game,
    moves: game.moves.slice(0, game.moves.length % 2 === 1 ? -1 : -2),
    hint: null,
    wrong: null,
  }
}

export function withHint(game: ChessGame): ChessGame {
  if (isSolved(game)) {
    return game
  }
  const next = moveFromUci(game.puzzle.solution[game.moves.length])
  const hint: Hint =
    game.hint === null
      ? { from: next.from, to: null }
      : { from: next.from, to: next.to }
  return { ...game, hint, wrong: null }
}

export function withoutReply(game: ChessGame): ChessGame {
  return game.moves.length % 2 === 0 && game.moves.length > 0 && !isSolved(game)
    ? { ...game, moves: game.moves.slice(0, -1) }
    : game
}
