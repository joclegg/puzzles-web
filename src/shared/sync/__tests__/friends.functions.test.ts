import { describe, expect, it } from 'vitest'

import {
  boardFromHash,
  boardLink,
  friendCodeFrom,
  gameRoute,
  rankTimes,
  resultRows,
  leaderboardTabs,
  playLabel,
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
      {
        userId: 'a',
        name: 'A',
        ms: 300,
        moves: null,
        hints: null,
        mistakes: null,
        retries: null,
        isMe: false,
      },
      {
        userId: 'b',
        name: 'B',
        ms: 100,
        moves: null,
        hints: null,
        mistakes: null,
        retries: null,
        isMe: true,
      },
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
        hints: null,
        mistakes: null,
        retries: 0,
      },
    ])
  })
})

describe('leaderboardTabs', () => {
  function time({ userId, ms }: { userId: string; ms: number }) {
    return {
      userId,
      name: userId,
      ms,
      moves: null,
      hints: null,
      mistakes: null,
      retries: null,
      isMe: userId === 'me',
    }
  }

  it('orders board sizes by number', () => {
    expect(
      leaderboardTabs({
        route: 'two-tone',
        rows: ['10', '6', '14', '8'].map((size) => ({
          puzzleId: `daily_2026-12-12_${size}`,
          time: time({ userId: 'me', ms: 1000 }),
        })),
      }).map((tab) => tab.play),
    ).toEqual(['6', '8', '10', '14'])
  })

  it('groups a day by difficulty, in difficulty order, each ranked by time', () => {
    expect(
      leaderboardTabs({
        route: 'sudoku',
        rows: [
          {
            puzzleId: 'daily_classic_hard:2026-12-12',
            time: time({ userId: 'me', ms: 9000 }),
          },
          {
            puzzleId: 'daily_classic_easy:2026-12-12',
            time: time({ userId: 'me', ms: 5000 }),
          },
          {
            puzzleId: 'daily_classic_easy:2026-12-12',
            time: time({ userId: 'ann', ms: 4000 }),
          },
          {
            puzzleId: 'practice_12',
            time: time({ userId: 'bob', ms: 1000 }),
          },
        ],
      }),
    ).toEqual([
      {
        play: 'classic_easy',
        label: 'Classic easy',
        times: [
          time({ userId: 'ann', ms: 4000 }),
          time({ userId: 'me', ms: 5000 }),
        ],
      },
      {
        play: 'classic_hard',
        label: 'Classic hard',
        times: [time({ userId: 'me', ms: 9000 })],
      },
    ])
  })
})

describe('playLabel', () => {
  it('reads a play as words', () => {
    expect(playLabel({ route: 'sudoku', play: 'killer_expert' })).toBe(
      'Killer expert',
    )
    expect(playLabel({ route: 'chess', play: 'today' })).toBe('Today')
  })

  it('names the hex dailies Hex', () => {
    expect(playLabel({ route: 'sudoku', play: 'killer_hex_easy' })).toBe(
      'Killer hex easy',
    )
    expect(playLabel({ route: 'two-tone', play: '9' })).toBe('Hex hard')
    expect(playLabel({ route: 'sightlines', play: '11' })).toBe('Hex easy')
    expect(playLabel({ route: 'kakuro', play: '7' })).toBe('Hex medium')
    expect(playLabel({ route: 'mines', play: 'hexeasy' })).toBe('Hex easy')
    expect(playLabel({ route: 'two-tone', play: '8' })).toBe('8')
  })
})

describe('boardLink', () => {
  it('opens the Friends board for a game, day and difficulty, and reads back', () => {
    const link = boardLink({
      route: 'sudoku',
      date: '2026-12-12',
      play: 'classic_easy',
    })
    expect(link).toBe('#/friends?g=sudoku&d=2026-12-12&p=classic_easy')
    expect(boardFromHash(link)).toEqual({
      route: 'sudoku',
      date: '2026-12-12',
      play: 'classic_easy',
    })
  })
})
