import { HINT_KIND, MOVE_KIND } from '@/games/mines/engine/mines.constants'
import type {
  Board,
  MinesGame,
  Move,
  MoveKind,
} from '@/games/mines/engine/mines.types'
import {
  mineCount,
  neighbours,
  openFrom,
} from '@/games/mines/engine/minesBoard.functions'
import { deductionRounds } from '@/games/mines/engine/minesSolver.functions'

export function decodeMoves(text: string): Move[] {
  return text
    .split(',')
    .filter((it) => it.length > 0)
    .map((it) => ({ kind: it[0] as MoveKind, cell: Number(it.slice(1)) }))
}

export function encodeMoves(moves: Move[]): string {
  return moves.map((move) => `${move.kind}${move.cell}`).join(',')
}

export function flag({
  game,
  cell,
}: {
  game: MinesGame
  cell: number
}): MinesGame {
  if (isOver(game) || game.opened[cell]) {
    return { ...game, hint: null }
  }
  return {
    ...game,
    flagged: game.flagged.with(cell, !game.flagged[cell]),
    moves: [...game.moves, { kind: MOVE_KIND.FLAG, cell }],
    hint: null,
  }
}

export function flagsLeft(game: MinesGame): number {
  return (
    game.board.mines.filter(Boolean).length -
    game.flagged.filter(Boolean).length
  )
}

export function flagTargets({
  game,
  cell,
}: {
  game: MinesGame
  cell: number
}): number[] {
  if (isOver(game) || !game.opened[cell]) {
    return []
  }
  const around = neighbours({ ...game.board, cell })
  const flags = around.filter((it) => game.flagged[it]).length
  if (flags >= mineCount({ board: game.board, cell })) {
    return []
  }
  return around.filter((it) => !game.opened[it] && !game.flagged[it])
}

export function hintMessage(game: MinesGame): string {
  const hint = game.hint
  if (hint === null) {
    return ''
  }
  if (hint.kind === HINT_KIND.WRONG_FLAG) {
    return hint.cells.length === 1
      ? 'This flag is not on a mine.'
      : `These ${hint.cells.length} flags are not on mines.`
  }
  return hint.kind === HINT_KIND.SAFE
    ? 'The numbers around this cell show it is safe to open.'
    : 'The numbers around this cell show it hides a mine.'
}

export function isLost(game: MinesGame): boolean {
  return game.exploded !== null
}

export function isSolved(game: MinesGame): boolean {
  return (
    game.exploded === null &&
    game.board.mines.every((mine, cell) => mine || game.opened[cell])
  )
}

export function newGame(board: Board): MinesGame {
  const none = board.mines.map(() => false)
  return {
    board,
    opened: openFrom({ board, opened: none, flagged: none, cell: board.start }),
    flagged: none,
    moves: [],
    exploded: null,
    hint: null,
  }
}

export function numberAt({ game, cell }: { game: MinesGame; cell: number }) {
  return mineCount({ board: game.board, cell })
}

export function open({
  game,
  cell,
}: {
  game: MinesGame
  cell: number
}): MinesGame {
  if (isOver(game) || game.flagged[cell]) {
    return { ...game, hint: null }
  }
  const targets = game.opened[cell] ? chordTargets({ game, cell }) : [cell]
  if (targets.length === 0) {
    return { ...game, hint: null }
  }
  const exploded = targets.find((it) => game.board.mines[it]) ?? null
  const opened = targets.reduce(
    (current, target) =>
      openFrom({
        board: game.board,
        opened: current,
        flagged: game.flagged,
        cell: target,
      }),
    game.opened,
  )
  return {
    ...game,
    opened,
    exploded,
    moves: [...game.moves, { kind: MOVE_KIND.OPEN, cell }],
    hint: null,
  }
}

export function progressPercent(game: MinesGame): number {
  const safe = game.board.mines.filter((mine) => !mine).length
  const opened = game.opened.filter(Boolean).length
  return Math.floor((opened * 100) / safe)
}

export function replay({
  board,
  moves,
}: {
  board: Board
  moves: Move[]
}): MinesGame {
  return moves.reduce(
    (game, move) =>
      move.kind === MOVE_KIND.FLAG
        ? flag({ game, cell: move.cell })
        : open({ game, cell: move.cell }),
    newGame(board),
  )
}

export function retry(game: MinesGame): MinesGame {
  if (!isLost(game)) {
    return game
  }
  return replay({ board: game.board, moves: game.moves.slice(0, -1) })
}

export function undo(game: MinesGame): MinesGame {
  if (isOver(game) || game.moves.length === 0) {
    return { ...game, hint: null }
  }
  return replay({ board: game.board, moves: game.moves.slice(0, -1) })
}

export function withHint(game: MinesGame): MinesGame {
  if (isOver(game)) {
    return game
  }
  const wrong = game.flagged.flatMap((flagged, cell) =>
    flagged && !game.board.mines[cell] ? [cell] : [],
  )
  if (wrong.length > 0) {
    return { ...game, hint: { kind: HINT_KIND.WRONG_FLAG, cells: wrong } }
  }
  const round = deductionRounds({ board: game.board, opened: game.opened })
    .map((found) => ({
      safe: found.safe.filter((cell) => !game.opened[cell]),
      mines: found.mines.filter((cell) => !game.flagged[cell]),
    }))
    .find((found) => found.safe.length > 0 || found.mines.length > 0)
  if (round === undefined) {
    return { ...game, hint: null }
  }
  return {
    ...game,
    hint:
      round.safe.length > 0
        ? { kind: HINT_KIND.SAFE, cells: [round.safe[0]] }
        : { kind: HINT_KIND.MINE, cells: [round.mines[0]] },
  }
}

function chordTargets({
  game,
  cell,
}: {
  game: MinesGame
  cell: number
}): number[] {
  const around = neighbours({ ...game.board, cell })
  const flags = around.filter((it) => game.flagged[it]).length
  if (flags !== mineCount({ board: game.board, cell })) {
    return []
  }
  return around.filter((it) => !game.opened[it] && !game.flagged[it])
}

function isOver(game: MinesGame): boolean {
  return isLost(game) || isSolved(game)
}
