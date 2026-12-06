import { SIDE } from '@/games/chess/engine/chess.constants'
import type { Move, Position, Side } from '@/games/chess/engine/chess.types'

const FILES = 'abcdefgh'

const KNIGHT_STEPS = [
  [1, 2],
  [2, 1],
  [2, -1],
  [1, -2],
  [-1, -2],
  [-2, -1],
  [-2, 1],
  [-1, 2],
]

const KING_STEPS = [
  [1, 0],
  [1, 1],
  [0, 1],
  [-1, 1],
  [-1, 0],
  [-1, -1],
  [0, -1],
  [1, -1],
]

const ROOK_DIRECTIONS = [
  [1, 0],
  [-1, 0],
  [0, 1],
  [0, -1],
]

const BISHOP_DIRECTIONS = [
  [1, 1],
  [1, -1],
  [-1, 1],
  [-1, -1],
]

const CASTLING_SQUARES: Record<
  string,
  {
    king: number
    to: number
    rookFrom: number
    rookTo: number
    empty: number[]
    safe: number[]
  }
> = {
  K: { king: 4, to: 6, rookFrom: 7, rookTo: 5, empty: [5, 6], safe: [4, 5, 6] },
  Q: {
    king: 4,
    to: 2,
    rookFrom: 0,
    rookTo: 3,
    empty: [1, 2, 3],
    safe: [4, 3, 2],
  },
  k: {
    king: 60,
    to: 62,
    rookFrom: 63,
    rookTo: 61,
    empty: [61, 62],
    safe: [60, 61, 62],
  },
  q: {
    king: 60,
    to: 58,
    rookFrom: 56,
    rookTo: 59,
    empty: [57, 58, 59],
    safe: [60, 59, 58],
  },
}

export function applyMove({
  position,
  move,
}: {
  position: Position
  move: Move
}): Position {
  const board = [...position.board]
  const piece = board[move.from]
  if (piece === null) {
    return position
  }
  const type = piece.toLowerCase()
  if (type === 'p' && move.to === position.enPassant) {
    board[move.to + (position.turn === SIDE.WHITE ? -8 : 8)] = null
  }
  if (type === 'k' && Math.abs(move.to - move.from) === 2) {
    const castle = Object.values(CASTLING_SQUARES).find(
      (it) => it.king === move.from && it.to === move.to,
    )
    if (castle !== undefined) {
      board[castle.rookTo] = board[castle.rookFrom]
      board[castle.rookFrom] = null
    }
  }
  board[move.from] = null
  board[move.to] =
    move.promotion === null
      ? piece
      : position.turn === SIDE.WHITE
        ? move.promotion.toUpperCase()
        : move.promotion
  return {
    board,
    turn: opponentOf(position.turn),
    castling: [...position.castling]
      .filter((right) => {
        const castle = CASTLING_SQUARES[right]
        return ![castle.king, castle.rookFrom].some(
          (square) => square === move.from || square === move.to,
        )
      })
      .join(''),
    enPassant:
      type === 'p' && Math.abs(move.to - move.from) === 16
        ? (move.from + move.to) / 2
        : null,
  }
}

export function isCheck(position: Position): boolean {
  const king = kingSquare({ board: position.board, side: position.turn })
  return (
    king !== null &&
    isAttacked({
      board: position.board,
      square: king,
      by: opponentOf(position.turn),
    })
  )
}

export function isCheckmate(position: Position): boolean {
  return isCheck(position) && legalMoves(position).length === 0
}

export function legalMoves(position: Position): Move[] {
  return pseudoMoves(position).filter((move) => {
    const next = applyMove({ position, move })
    const king = kingSquare({ board: next.board, side: position.turn })
    return (
      king !== null &&
      !isAttacked({ board: next.board, square: king, by: next.turn })
    )
  })
}

export function moveFromUci(text: string): Move {
  return {
    from: squareFromName(text.slice(0, 2)),
    to: squareFromName(text.slice(2, 4)),
    promotion: text.length > 4 ? text[4] : null,
  }
}

export function moveToUci(move: Move): string {
  return `${squareName(move.from)}${squareName(move.to)}${move.promotion ?? ''}`
}

export function parseFen(fen: string): Position {
  const [placement, turn, castling, enPassant] = fen.trim().split(/\s+/)
  const board: (string | null)[] = Array.from({ length: 64 }, () => null)
  placement.split('/').forEach((row, index) => {
    const rank = 7 - index
    let file = 0
    for (const char of row) {
      if (/\d/.test(char)) {
        file += Number(char)
      } else {
        board[rank * 8 + file] = char
        file++
      }
    }
  })
  return {
    board,
    turn: turn === SIDE.BLACK ? SIDE.BLACK : SIDE.WHITE,
    castling: castling === undefined || castling === '-' ? '' : castling,
    enPassant:
      enPassant === undefined || enPassant === '-'
        ? null
        : squareFromName(enPassant),
  }
}

export function sideOf(piece: string): Side {
  return piece === piece.toUpperCase() ? SIDE.WHITE : SIDE.BLACK
}

export function squareFromName(name: string): number {
  return (Number(name[1]) - 1) * 8 + FILES.indexOf(name[0])
}

export function squareName(square: number): string {
  return `${FILES[square % 8]}${Math.floor(square / 8) + 1}`
}

function castlingMoves(position: Position): Move[] {
  return [...position.castling].flatMap((right) => {
    const castle = CASTLING_SQUARES[right]
    const own = right === right.toUpperCase() ? SIDE.WHITE : SIDE.BLACK
    const king = own === SIDE.WHITE ? 'K' : 'k'
    const rook = own === SIDE.WHITE ? 'R' : 'r'
    if (
      own !== position.turn ||
      position.board[castle.king] !== king ||
      position.board[castle.rookFrom] !== rook ||
      castle.empty.some((square) => position.board[square] !== null) ||
      castle.safe.some((square) =>
        isAttacked({
          board: position.board,
          square,
          by: opponentOf(own),
        }),
      )
    ) {
      return []
    }
    return [{ from: castle.king, to: castle.to, promotion: null }]
  })
}

function isAttacked({
  board,
  square,
  by,
}: {
  board: (string | null)[]
  square: number
  by: Side
}): boolean {
  const file = square % 8
  const rank = Math.floor(square / 8)
  function pieceAt({ df, dr }: { df: number; dr: number }) {
    const f = file + df
    const r = rank + dr
    return f < 0 || f > 7 || r < 0 || r > 7 ? undefined : board[r * 8 + f]
  }
  function isOwn({
    piece,
    type,
  }: {
    piece: string | null | undefined
    type: string
  }) {
    return (
      piece !== null &&
      piece !== undefined &&
      piece.toLowerCase() === type &&
      sideOf(piece) === by
    )
  }
  const pawnRank = by === SIDE.WHITE ? -1 : 1
  if (
    isOwn({ piece: pieceAt({ df: -1, dr: pawnRank }), type: 'p' }) ||
    isOwn({ piece: pieceAt({ df: 1, dr: pawnRank }), type: 'p' })
  ) {
    return true
  }
  if (
    KNIGHT_STEPS.some(([df, dr]) =>
      isOwn({ piece: pieceAt({ df, dr }), type: 'n' }),
    )
  ) {
    return true
  }
  if (
    KING_STEPS.some(([df, dr]) =>
      isOwn({ piece: pieceAt({ df, dr }), type: 'k' }),
    )
  ) {
    return true
  }
  function slides({
    directions,
    types,
  }: {
    directions: number[][]
    types: string[]
  }) {
    return directions.some(([df, dr]) => {
      for (let step = 1; step < 8; step++) {
        const piece = pieceAt({ df: df * step, dr: dr * step })
        if (piece === undefined) {
          return false
        }
        if (piece !== null) {
          return types.some((type) => isOwn({ piece, type }))
        }
      }
      return false
    })
  }
  return (
    slides({ directions: ROOK_DIRECTIONS, types: ['r', 'q'] }) ||
    slides({ directions: BISHOP_DIRECTIONS, types: ['b', 'q'] })
  )
}

function kingSquare({
  board,
  side,
}: {
  board: (string | null)[]
  side: Side
}): number | null {
  const index = board.indexOf(side === SIDE.WHITE ? 'K' : 'k')
  return index < 0 ? null : index
}

function opponentOf(side: Side): Side {
  return side === SIDE.WHITE ? SIDE.BLACK : SIDE.WHITE
}

function pawnMoves({
  position,
  from,
}: {
  position: Position
  from: number
}): Move[] {
  const forward = position.turn === SIDE.WHITE ? 8 : -8
  const startRank = position.turn === SIDE.WHITE ? 1 : 6
  const lastRank = position.turn === SIDE.WHITE ? 7 : 0
  const file = from % 8
  const targets: number[] = []
  const one = from + forward
  if (position.board[one] === null) {
    targets.push(one)
    const two = one + forward
    if (Math.floor(from / 8) === startRank && position.board[two] === null) {
      targets.push(two)
    }
  }
  for (const side of [-1, 1]) {
    if (file + side < 0 || file + side > 7) {
      continue
    }
    const to = one + side
    const target = position.board[to]
    if (
      (target !== null && sideOf(target) !== position.turn) ||
      to === position.enPassant
    ) {
      targets.push(to)
    }
  }
  return targets.flatMap((to): Move[] =>
    Math.floor(to / 8) === lastRank
      ? ['q', 'r', 'b', 'n'].map((promotion) => ({ from, to, promotion }))
      : [{ from, to, promotion: null }],
  )
}

function pseudoMoves(position: Position): Move[] {
  const moves: Move[] = []
  position.board.forEach((piece, from) => {
    if (piece === null || sideOf(piece) !== position.turn) {
      return
    }
    const type = piece.toLowerCase()
    if (type === 'p') {
      moves.push(...pawnMoves({ position, from }))
      return
    }
    const file = from % 8
    const rank = Math.floor(from / 8)
    const sliding = type === 'b' || type === 'r' || type === 'q'
    const directions =
      type === 'n'
        ? KNIGHT_STEPS
        : type === 'k'
          ? KING_STEPS
          : type === 'b'
            ? BISHOP_DIRECTIONS
            : type === 'r'
              ? ROOK_DIRECTIONS
              : [...ROOK_DIRECTIONS, ...BISHOP_DIRECTIONS]
    for (const [df, dr] of directions) {
      for (let step = 1; step < (sliding ? 8 : 2); step++) {
        const f = file + df * step
        const r = rank + dr * step
        if (f < 0 || f > 7 || r < 0 || r > 7) {
          break
        }
        const to = r * 8 + f
        const target = position.board[to]
        if (target !== null && sideOf(target) === position.turn) {
          break
        }
        moves.push({ from, to, promotion: null })
        if (target !== null) {
          break
        }
      }
    }
  })
  return [...moves, ...castlingMoves(position)]
}
