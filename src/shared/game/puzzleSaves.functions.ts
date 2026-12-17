import { trimSteps } from '@/shared/game/savedSteps.functions'
import type { DailyResult } from '@/shared/game/dailyMedal.types'
import {
  DAILY_PREFIX,
  PUZZLE_STATUS,
  PUZZLE_STATUS_LABEL,
} from '@/shared/game/puzzleSaves.constants'
import type {
  PuzzleRef,
  SavedPuzzle,
  SizeStats,
} from '@/shared/game/puzzleSaves.types'

export function dailyDate(puzzleId: string): string | null {
  return isDailyPuzzle(puzzleId)
    ? puzzleId.slice(DAILY_PREFIX.length).split('_')[0]
    : null
}

export function dailyPuzzleId({ date, size }: { date: string; size: number }) {
  return `${DAILY_PREFIX}${date}_${size}`
}

export function dailyPuzzleResults(
  games: {
    puzzleId: string
    status: string
    finishedAt: number | null
  }[],
): DailyResult[] {
  return games.flatMap((game) => {
    const date = dailyDate(game.puzzleId)
    return date !== null && game.status === PUZZLE_STATUS.SOLVED
      ? [{ date, id: game.puzzleId, finishedAt: game.finishedAt }]
      : []
  })
}

export function inProgressPuzzles(games: SavedPuzzle[]): SavedPuzzle[] {
  return games
    .filter((game) => game.status === PUZZLE_STATUS.IN_PROGRESS)
    .sort((a, b) => b.startedAt - a.startedAt)
}

export function isDailyPuzzle(puzzleId: string): boolean {
  return puzzleId.startsWith(DAILY_PREFIX)
}

export function losePuzzle({
  games,
  id,
  elapsedMs,
  changes,
  hints,
  now,
}: {
  games: SavedPuzzle[]
  id: string
  elapsedMs: number
  changes: string
  hints: number
  now: number
}): SavedPuzzle[] {
  return updatePuzzle({
    games,
    id,
    patch: {
      elapsedMs,
      changes,
      hints,
      status: PUZZLE_STATUS.LOST,
      finishedAt: now,
    },
  })
}

export function lossesBefore({
  games,
  game,
}: {
  games: SavedPuzzle[]
  game: { id: string; puzzleId: string; startedAt: number }
}): number {
  return lossesSince({
    losses: games.filter(
      (other) =>
        other.puzzleId === game.puzzleId && other.status === PUZZLE_STATUS.LOST,
    ),
    game,
  })
}

export function lossesSince({
  losses,
  game,
}: {
  losses: readonly { id: string; finishedAt: number | null }[]
  game: { id: string; startedAt: number }
}): number {
  return losses.filter(
    (loss) =>
      loss.id !== game.id &&
      loss.finishedAt !== null &&
      loss.finishedAt >= game.startedAt,
  ).length
}

export function puzzleHistoryDetail(game: SavedPuzzle): string {
  return `${PUZZLE_STATUS_LABEL[game.status]} · ${game.hints} hints`
}

export function restartPuzzle({
  games,
  id,
  changes,
  now,
}: {
  games: SavedPuzzle[]
  id: string
  changes: string
  now: number
}): SavedPuzzle[] {
  return updatePuzzle({
    games,
    id,
    patch: { changes, hints: 0, mistakes: 0, startedAt: now },
  })
}

export function retryPuzzle({
  games,
  from,
  id,
  changes,
}: {
  games: SavedPuzzle[]
  from: SavedPuzzle
  id: string
  changes: string
}): { games: SavedPuzzle[]; game: SavedPuzzle } {
  const game: SavedPuzzle = {
    ...from,
    id,
    changes,
    status: PUZZLE_STATUS.IN_PROGRESS,
    finishedAt: null,
  }
  return { games: [...games, game], game }
}

export function revealPuzzle({
  games,
  id,
  elapsedMs,
  entries,
  now,
}: {
  games: SavedPuzzle[]
  id: string
  elapsedMs: number
  entries?: string
  now: number
}): SavedPuzzle[] {
  return updatePuzzle({
    games,
    id,
    patch: {
      elapsedMs,
      ...(entries === undefined ? {} : { entries }),
      status: PUZZLE_STATUS.REVEALED,
      finishedAt: now,
    },
  })
}

export function sizeStats({
  games,
  sizes,
}: {
  games: SavedPuzzle[]
  sizes: readonly number[]
}): SizeStats[] {
  return sizes.map((size) => {
    const finished = games.filter(
      (game) => game.size === size && game.status !== PUZZLE_STATUS.IN_PROGRESS,
    )
    const times = finished
      .filter((game) => game.status === PUZZLE_STATUS.SOLVED)
      .map((game) => game.elapsedMs)
    return {
      size,
      played: finished.length,
      solved: times.length,
      bestMs: times.length > 0 ? Math.min(...times) : null,
      averageMs:
        times.length > 0
          ? Math.floor(times.reduce((sum, ms) => sum + ms, 0) / times.length)
          : null,
    }
  })
}

export function solvePuzzle({
  games,
  id,
  elapsedMs,
  changes,
  entries,
  hints,
  mistakes = 0,
  now,
}: {
  games: SavedPuzzle[]
  id: string
  elapsedMs: number
  changes: string
  entries?: string
  hints: number
  mistakes?: number
  now: number
}): { games: SavedPuzzle[]; newBest: boolean } {
  const solved = games.find((game) => game.id === id)
  const previous = games
    .filter(
      (game) =>
        game.id !== id &&
        game.size === solved?.size &&
        game.status === PUZZLE_STATUS.SOLVED,
    )
    .map((game) => game.elapsedMs)
  return {
    games: updatePuzzle({
      games,
      id,
      patch: {
        elapsedMs,
        changes,
        ...(entries === undefined ? {} : { entries }),
        hints,
        mistakes,
        status: PUZZLE_STATUS.SOLVED,
        finishedAt: now,
      },
    }),
    newBest: previous.length === 0 || elapsedMs < Math.min(...previous),
  }
}

export function startPuzzle({
  games,
  id,
  ref,
  now,
}: {
  games: SavedPuzzle[]
  id: string
  ref: PuzzleRef
  now: number
}): { games: SavedPuzzle[]; game: SavedPuzzle } {
  const slot = puzzleSlot({ puzzleId: ref.id, size: ref.size })
  const kept = games.map((game) =>
    game.status === PUZZLE_STATUS.IN_PROGRESS &&
    puzzleSlot({ puzzleId: game.puzzleId, size: game.size }) === slot
      ? { ...game, status: PUZZLE_STATUS.ABANDONED }
      : game,
  )
  const game: SavedPuzzle = {
    id,
    puzzleId: ref.id,
    size: ref.size,
    puzzle: ref.puzzle,
    changes: '',
    elapsedMs: 0,
    hints: 0,
    mistakes: 0,
    status: PUZZLE_STATUS.IN_PROGRESS,
    startedAt: now,
    finishedAt: null,
  }
  return { games: [...kept, game], game }
}

export function trimPuzzleSteps({
  games,
  strip = (game) => ({ ...game, changes: '' }),
}: {
  games: SavedPuzzle[]
  strip?: (game: SavedPuzzle) => SavedPuzzle
}): SavedPuzzle[] {
  return trimSteps({
    games,
    groupOf: (game) =>
      `${isDailyPuzzle(game.puzzleId) ? 'daily' : 'level'}_${game.size}`,
    strip,
  })
}

export function updatePuzzle({
  games,
  id,
  patch,
}: {
  games: SavedPuzzle[]
  id: string
  patch: Partial<SavedPuzzle>
}): SavedPuzzle[] {
  return games.map((game) => (game.id === id ? { ...game, ...patch } : game))
}

function puzzleSlot({ puzzleId, size }: { puzzleId: string; size: number }) {
  return isDailyPuzzle(puzzleId) ? puzzleId : `size_${size}`
}
