import { expect, it } from 'vitest'

import { minesDailiesShare } from '@/games/mines/engine/minesSaves.functions'
import { OPTIONS } from '@/games/mines/ui/MinesView/MinesView.constants'
import { PUZZLE_STATUS } from '@/shared/game/puzzleSaves.constants'
import type { SavedPuzzle } from '@/shared/game/puzzleSaves.types'

it('shares the squares opened in a lost daily without counting flags or mines', () => {
  const date = '2026-11-20'
  const loss: SavedPuzzle = {
    id: 'lost-easy',
    puzzleId: 'daily_2026-11-20_easy',
    size: 0,
    puzzle: '4 3 0 3.11',
    changes: 'f7,o3',
    status: PUZZLE_STATUS.LOST,
    elapsedMs: 1_000,
    hints: 0,
    mistakes: 0,
    startedAt: Date.parse(date),
    finishedAt: Date.parse(date) + 1_000,
  }
  const share = {
    name: 'Mines',
    options: OPTIONS,
    date,
  }

  expect(minesDailiesShare({ ...share, games: [loss] })).toContain(
    'Easy 9/10\nMedium ⬛\nHard ⬛',
  )

  const win = {
    ...loss,
    id: 'won-easy',
    changes: 'o7',
    status: PUZZLE_STATUS.SOLVED,
  }
  expect(minesDailiesShare({ ...share, games: [loss, win] })).toContain(
    'Easy 0:01 · 1 retry ⭐\nMedium ⬛\nHard ⬛',
  )
})

it('counts every lost attempt at a daily it has not yet cleared as a retry after the first', () => {
  const date = '2026-11-20'
  const loss: SavedPuzzle = {
    id: 'lost-easy',
    puzzleId: 'daily_2026-11-20_easy',
    size: 0,
    puzzle: '4 3 0 3.11',
    changes: 'f7,o3',
    status: PUZZLE_STATUS.LOST,
    elapsedMs: 1_000,
    hints: 0,
    mistakes: 0,
    startedAt: Date.parse(date),
    finishedAt: Date.parse(date) + 1_000,
  }
  expect(
    minesDailiesShare({
      name: 'Mines',
      options: OPTIONS,
      date,
      games: [loss, { ...loss, id: 'lost-again' }, { ...loss, id: 'third' }],
    }),
  ).toContain('Easy 9/10 · 2 retries\n')
})
