import { describe, expect, it } from 'vitest'

import {
  appLink,
  dailyShare,
  challengeFromHash,
  challengeLink,
  compareScores,
  comparisonText,
  dailyPlay,
  finishedDailies,
  scoreDetails,
  lastGameDaily,
  withLink,
} from '@/shared/game/challenge.functions'

describe('challengeLink', () => {
  it('links to the daily with the time, moves and friend code', () => {
    expect(
      challengeLink({
        route: 'code-breaker',
        play: 'easy',
        date: '2026-12-12',
        score: { ms: 167000.4, moves: 5 },
        friendCode: 'JO7K2Q',
      }),
    ).toBe(
      'https://puzzles.joclegg.dev/open/code-breaker/play/easy?d=2026-12-12&t=167000&m=5&f=JO7K2Q',
    )
  })

  it('leaves the time out of a puzzle link', () => {
    expect(
      challengeLink({
        route: 'sudoku',
        play: 'classic_easy',
        date: '2026-12-12',
      }),
    ).toBe(
      'https://puzzles.joclegg.dev/open/sudoku/play/classic_easy?d=2026-12-12',
    )
  })
})

describe('challengeFromHash', () => {
  it('reads a result link', () => {
    expect(
      challengeFromHash('#/sudoku/play/classic_easy?d=2026-12-12&t=167000'),
    ).toEqual({
      route: 'sudoku',
      play: 'classic_easy',
      date: '2026-12-12',
      ms: 167000,
      moves: null,
    })
  })

  it('ignores links without a date and other screens', () => {
    expect(challengeFromHash('#/sudoku/play/classic_easy')).toBeNull()
    expect(challengeFromHash('#/sudoku/stats?d=2026-12-12')).toBeNull()
  })
})

describe('comparisonText', () => {
  it('compares times', () => {
    expect(
      comparisonText({
        route: 'sudoku',
        mine: { ms: 144000, moves: null },
        theirs: { ms: 167000, moves: null },
      }),
    ).toBe('You won by 0:23')
    expect(
      comparisonText({
        route: 'sudoku',
        mine: { ms: 190000, moves: null },
        theirs: { ms: 167000, moves: null },
      }),
    ).toBe('0:23 behind')
  })

  it('compares moves first where moves score', () => {
    expect(
      comparisonText({
        route: 'five-letters',
        mine: { ms: 300000, moves: 3 },
        theirs: { ms: 60000, moves: 4 },
      }),
    ).toBe('You won by 1 attempt')
  })
})

describe('dailyPlay', () => {
  it('reads each kind of daily id', () => {
    expect(dailyPlay('daily_classic_easy:2026-12-12')).toEqual({
      date: '2026-12-12',
      play: 'classic_easy',
    })
    expect(dailyPlay('daily_killer_hex_hard:2026-12-12')).toEqual({
      date: '2026-12-12',
      play: 'killer_hex_hard',
    })
    expect(dailyPlay('daily_2026-12-12_8')).toEqual({
      date: '2026-12-12',
      play: '8',
    })
    expect(dailyPlay('daily_2026-12-12_EASY')).toEqual({
      date: '2026-12-12',
      play: 'easy',
    })
    expect(dailyPlay('daily_2026-12-12')).toEqual({
      date: '2026-12-12',
      play: 'today',
    })
    expect(dailyPlay('random_1')).toBeNull()
  })
})

describe('compareScores', () => {
  it('counts missing retries, hints and mistakes as none', () => {
    expect(
      compareScores({
        route: 'sudoku',
        mine: { ms: 87000, moves: null },
        theirs: { ms: 71000, moves: null, hints: 1, mistakes: 0, retries: 0 },
      }),
    ).toBeLessThan(0)
    expect(
      compareScores({
        route: 'sudoku',
        mine: { ms: 87000, moves: null },
        theirs: { ms: 90000, moves: null, hints: 0, mistakes: 0, retries: 0 },
      }),
    ).toBeLessThan(0)
  })

  it('ranks fewer retries first, whatever the time', () => {
    expect(
      compareScores({
        route: 'mines',
        mine: { ms: 90000, moves: null, retries: 0 },
        theirs: { ms: 30000, moves: null, retries: 1 },
      }),
    ).toBeLessThan(0)
  })

  it('ranks fewer hints, then fewer mistakes, before time', () => {
    expect(
      compareScores({
        route: 'sudoku',
        mine: { ms: 90000, moves: null, hints: 0, mistakes: 3 },
        theirs: { ms: 30000, moves: null, hints: 1, mistakes: 0 },
      }),
    ).toBeLessThan(0)
    expect(
      compareScores({
        route: 'sudoku',
        mine: { ms: 90000, moves: null, hints: 0, mistakes: 1 },
        theirs: { ms: 30000, moves: null, hints: 0, mistakes: 0 },
      }),
    ).toBeGreaterThan(0)
  })

  it('ranks Slide Out by fewer moves', () => {
    expect(
      comparisonText({
        route: 'slide-out',
        mine: { ms: 90000, moves: 10 },
        theirs: { ms: 30000, moves: 12 },
      }),
    ).toBe('You won by 2 moves')
  })
})

describe('scoreDetails', () => {
  it('lists moves, hints, mistakes and retries', () => {
    expect(
      scoreDetails({
        route: 'sudoku',
        score: { moves: 12, hints: 1, mistakes: 2, retries: 3 },
      }),
    ).toBe('12 moves · 1 hint · 2 mistakes · 3 retries')
  })

  it('leaves out attempts already shown and counts of zero', () => {
    expect(
      scoreDetails({
        route: 'code-breaker',
        score: { moves: 4, hints: 0, mistakes: null },
      }),
    ).toBe('')
  })
})

describe('finishedDailies', () => {
  it('counts the losses before the win as retries', () => {
    expect(
      finishedDailies({
        game: 'mines',
        route: 'mines',
        saves: [
          { puzzleId: 'daily_2026-12-12_easy', status: 'lost', finishedAt: 10 },
          { puzzleId: 'daily_2026-12-12_easy', status: 'lost', finishedAt: 20 },
          {
            puzzleId: 'daily_2026-12-12_easy',
            status: 'solved',
            elapsedMs: 5000,
            finishedAt: 30,
          },
        ],
      }).map(({ retries }) => retries),
    ).toEqual([2])
  })

  it('counts Five Letters Daily puzzle 2 as the Daily 2 play', () => {
    expect(
      finishedDailies({
        game: 'fiveLetters',
        route: 'five-letters',
        saves: [
          {
            wordId: 'daily2_2026-12-12',
            status: 'won',
            guesses: ['crane', 'slate'],
            startedAt: 1000,
            finishedAt: 31000,
          },
        ],
      }).map(({ date, moves, play }) => ({ date, moves, play })),
    ).toEqual([{ date: '2026-12-12', moves: 2, play: 'daily_2' }])
  })

  it('scores Code Breaker by its guesses', () => {
    expect(
      finishedDailies({
        game: 'codeBreaker',
        route: 'code-breaker',
        saves: [
          {
            puzzleId: 'daily_2026-12-12_easy',
            status: 'solved',
            changes: '1234,5612,3456;2',
            elapsedMs: 90000,
            startedAt: 1000,
            finishedAt: 91000,
          },
        ],
      }).map(({ ms, moves }) => ({ ms, moves })),
    ).toEqual([{ ms: 90000, moves: 3 }])
  })

  it('keeps solved dailies only, scoring Five Letters by guesses', () => {
    expect(
      finishedDailies({
        game: 'fiveLetters',
        route: 'five-letters',
        saves: [
          {
            wordId: 'daily_2026-12-12',
            status: 'won',
            guesses: ['a', 'b', 'c'],
            startedAt: 1000,
            finishedAt: 61000,
          },
          {
            wordId: 'practice_12',
            status: 'won',
            guesses: ['a'],
            startedAt: 1000,
            finishedAt: 2000,
          },
          {
            wordId: 'daily_2026-12-11',
            status: 'lost',
            guesses: [],
            startedAt: 1,
            finishedAt: 2,
          },
        ],
      }),
    ).toEqual([
      {
        game: 'fiveLetters',
        route: 'five-letters',
        puzzleId: 'daily_2026-12-12',
        date: '2026-12-12',
        play: 'today',
        ms: 60000,
        moves: 3,
        hints: null,
        mistakes: null,
        retries: 0,
        finishedAt: 61000,
      },
    ])
  })
})

describe('lastGameDaily', () => {
  it('is null when the last game finished was not a daily', () => {
    expect(
      lastGameDaily({
        route: 'kakuro',
        list: [
          {
            puzzleId: 'daily_2026-12-12_8',
            status: 'solved',
            elapsedMs: 5000,
            finishedAt: 10,
          },
          { puzzleId: 'p1', status: 'solved', elapsedMs: 5000, finishedAt: 20 },
        ],
      }),
    ).toBeNull()
  })
})

describe('withLink', () => {
  it('swaps the site address for the link', () => {
    expect(
      withLink({ text: 'Sudoku\njoclegg.github.io/puzzles-web', link: 'L' }),
    ).toBe('Sudoku\nL')
  })
})

describe('dailyShare', () => {
  it('shares a daily before it is played, with no time', () => {
    expect(
      dailyShare({
        route: 'kakuro',
        puzzleId: 'daily_2026-12-12_8',
        friendCode: 'JO7K2Q',
      }),
    ).toBe(
      'Can you beat me at this puzzle?\nhttps://puzzles.joclegg.dev/open/kakuro/play/8?d=2026-12-12&f=JO7K2Q',
    )
  })
})

describe('appLink', () => {
  it('turns a site link into the app link', () => {
    expect(appLink('#/two-tone/play/4?d=2026-10-25&t=600000')).toBe(
      'com.joclegg.puzzles://open/two-tone/play/4?d=2026-10-25&t=600000',
    )
    expect(appLink('#/friends/JO7K2Q')).toBe(
      'com.joclegg.puzzles://open/friends/JO7K2Q',
    )
  })
})
