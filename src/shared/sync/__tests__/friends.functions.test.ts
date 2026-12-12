import { describe, expect, it } from 'vitest'

import {
  friendCodeFrom,
  gameRoute,
  rankTimes,
  resultRows,
} from '@/shared/sync/friends.functions'

describe('friendCodeFrom', () => {
  it('reads the code from an invite link', () => {
    expect(friendCodeFrom(['friends', 'jo7k2q'])).toBe('JO7K2Q')
    expect(friendCodeFrom(['friends'])).toBeNull()
    expect(friendCodeFrom(['sudoku', 'abc123'])).toBeNull()
  })
})

describe('gameRoute', () => {
  it('turns a game key into its route', () => {
    expect(gameRoute('codeBreaker')).toBe('code-breaker')
    expect(gameRoute('sudoku')).toBe('sudoku')
  })
})

describe('rankTimes', () => {
  it('ranks by time', () => {
    const times = [
      { userId: 'a', name: 'A', ms: 300, moves: null, isMe: false },
      { userId: 'b', name: 'B', ms: 100, moves: null, isMe: true },
    ]
    expect(rankTimes({ route: 'sudoku', times }).map((t) => t.userId)).toEqual([
      'b',
      'a',
    ])
  })
})

describe('resultRows', () => {
  it('sends the first solve of each daily not yet uploaded', () => {
    const saves = {
      kakuro: [
        {
          puzzleId: 'daily_2026-12-12_8',
          status: 'solved',
          elapsedMs: 9000,
          finishedAt: 20,
        },
        {
          puzzleId: 'daily_2026-12-12_8',
          status: 'solved',
          elapsedMs: 5000,
          finishedAt: 30,
        },
        {
          puzzleId: 'daily_2026-12-11_8',
          status: 'solved',
          elapsedMs: 7000,
          finishedAt: 10,
        },
      ],
    }
    expect(
      resultRows({ saves, uploaded: ['kakuro/daily_2026-12-11_8'] }),
    ).toEqual([
      {
        game: 'kakuro',
        puzzle_id: 'daily_2026-12-12_8',
        time_ms: 9000,
        moves: null,
      },
    ])
  })
})
