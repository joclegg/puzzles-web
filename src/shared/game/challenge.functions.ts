import {
  APP_LINK_PREFIX,
  CHALLENGE_PARAM,
  DAILY2_PLAY,
  DONE_STATUSES,
  LOST_STATUS,
  ATTEMPT_ROUTES,
  MOVES_FIRST_ROUTES,
  LINK_URL,
} from '@/shared/game/challenge.constants'
import type {
  Challenge,
  FinishedDaily,
  Score,
} from '@/shared/game/challenge.types'
import { SHARE_LINK } from '@/shared/game/share.constants'
import { TODAY_PLAY } from '@/shared/screens/DailiesLeft/DailiesLeft.constants'
import { formatDuration } from '@/shared/lib/format.functions'
import { GAME_ROUTE, SCREEN } from '@/shared/lib/route.constants'
import { hashParams, parseHash } from '@/shared/lib/route.functions'

export function appLink(hash: string): string {
  return `${APP_LINK_PREFIX}${hash.replace(/^#\/?/, '')}`
}

export function challengeFromHash(hash: string): Challenge | null {
  const [route, screen, play] = parseHash(hash)
  const params = hashParams(hash)
  const date = params.get(CHALLENGE_PARAM.DATE)
  if (
    route === undefined ||
    screen !== SCREEN.PLAY ||
    play === undefined ||
    date === null ||
    !/^\d{4}-\d{2}-\d{2}$/.test(date)
  ) {
    return null
  }
  return {
    route,
    play,
    date,
    ms: positiveNumber(params.get(CHALLENGE_PARAM.TIME)),
    moves: positiveNumber(params.get(CHALLENGE_PARAM.MOVES)),
  }
}

export function challengeLink({
  route,
  play,
  date,
  score,
  friendCode,
}: {
  route: string
  play: string
  date: string
  score?: Score
  friendCode?: string | null
}): string {
  const params = new URLSearchParams({ [CHALLENGE_PARAM.DATE]: date })
  if (score !== undefined) {
    params.set(CHALLENGE_PARAM.TIME, String(Math.round(score.ms)))
    if (score.moves !== null) {
      params.set(CHALLENGE_PARAM.MOVES, String(score.moves))
    }
  }
  if (friendCode) {
    params.set(CHALLENGE_PARAM.FRIEND, friendCode)
  }
  return `${LINK_URL}${[route, SCREEN.PLAY, play].join('/')}?${params}`
}

export function compareScores({
  route,
  mine,
  theirs,
}: {
  route: string
  mine: Score
  theirs: Score
}): number {
  const gap = scoreGap({ route, mine, theirs })
  return gap === null ? mine.ms - theirs.ms : gap.by
}

export function comparisonText({
  route,
  mine,
  theirs,
}: {
  route: string
  mine: Score
  theirs: Score
}): string {
  const order = compareScores({ route, mine, theirs })
  if (order === 0) {
    return "It's a tie!"
  }
  const gap = scoreGap({ route, mine, theirs })
  const text =
    gap === null
      ? formatDuration(Math.abs(mine.ms - theirs.ms))
      : countText({ count: Math.abs(gap.by), ...gap.noun })
  return order < 0 ? `You won by ${text}` : `${text} behind`
}

export function dailyPlay(
  puzzleId: string,
): { date: string; play: string } | null {
  const sudoku = /^daily_([a-z]+(?:_[a-z]+)+):(\d{4}-\d{2}-\d{2})$/.exec(
    puzzleId,
  )
  if (sudoku) {
    return { date: sudoku[2], play: sudoku[1] }
  }
  const daily2 = /^daily2_(\d{4}-\d{2}-\d{2})$/.exec(puzzleId)
  if (daily2) {
    return { date: daily2[1], play: DAILY2_PLAY }
  }
  const other = /^daily_(\d{4}-\d{2}-\d{2})(?:_([a-z0-9]+))?$/i.exec(puzzleId)
  if (other) {
    return { date: other[1], play: other[2]?.toLowerCase() ?? TODAY_PLAY }
  }
  return null
}

export function dailyShare({
  route,
  puzzleId,
  friendCode,
}: {
  route: string
  puzzleId: string
  friendCode: string | null
}): string | undefined {
  const daily = dailyPlay(puzzleId)
  if (daily === null) return undefined
  return withLink({
    text: 'Can you beat me at this puzzle?',
    link: challengeLink({ route, ...daily, friendCode }),
  })
}

export function finishedDailies({
  game,
  route,
  saves,
}: {
  game: string
  route: string
  saves: readonly Record<string, unknown>[]
}): FinishedDaily[] {
  const losses = saves.flatMap((save) => {
    const id = text(save.puzzleId) ?? text(save.dealId) ?? text(save.wordId)
    const at = numberOr(save.finishedAt)
    return save.status === LOST_STATUS && id !== null && at !== null
      ? [{ id: id.toLowerCase(), at }]
      : []
  })
  return saves.flatMap((save) => {
    const puzzleId =
      text(save.puzzleId) ?? text(save.dealId) ?? text(save.wordId)
    const finishedAt = numberOr(save.finishedAt)
    if (
      puzzleId === null ||
      finishedAt === null ||
      !DONE_STATUSES.includes(String(save.status))
    ) {
      return []
    }
    const daily = dailyPlay(puzzleId)
    const started = numberOr(save.startedAt)
    const ms =
      numberOr(save.elapsedMs) ??
      (started === null ? null : finishedAt - started)
    if (daily === null || ms === null || ms < 0) {
      return []
    }
    const guesses = Array.isArray(save.guesses)
      ? save.guesses.length
      : codeBreakerGuesses({ route, changes: save.changes })
    return [
      {
        game,
        route,
        puzzleId: puzzleId.toLowerCase(),
        date: daily.date,
        play: daily.play,
        ms,
        moves: numberOr(save.moveCount) ?? guesses,
        hints: numberOr(save.hints),
        mistakes: numberOr(save.mistakes),
        retries: losses.filter(
          (loss) =>
            loss.id === puzzleId.toLowerCase() &&
            loss.at < finishedAt &&
            (started === null || loss.at >= started),
        ).length,
        finishedAt,
      },
    ]
  })
}

export function firstSolves(
  dailies: readonly FinishedDaily[],
): FinishedDaily[] {
  const first = new Map<string, FinishedDaily>()
  for (const daily of dailies) {
    const key = `${daily.game}/${daily.puzzleId}`
    const seen = first.get(key)
    if (seen === undefined || daily.finishedAt < seen.finishedAt) {
      first.set(key, daily)
    }
  }
  return [...first.values()]
}

export function lastGameDaily({
  route,
  list,
}: {
  route: string
  list: readonly Record<string, unknown>[]
}): FinishedDaily | null {
  const lastFinish = Math.max(
    0,
    ...list.map((save) => numberOr(save.finishedAt) ?? 0),
  )
  const daily = latestFinished(
    finishedDailies({ game: routeGame(route), route, saves: list }),
  )
  return daily !== null && daily.finishedAt === lastFinish ? daily : null
}

export function routeGame(route: string): string {
  return route.replace(/-([a-z])/g, (_, letter: string) => letter.toUpperCase())
}

export function scoreDetails({
  route,
  score,
}: {
  route: string
  score: {
    moves: number | null
    hints: number | null
    mistakes: number | null
    retries?: number | null
  }
}): string {
  return [
    MOVES_FIRST_ROUTES.includes(route) || score.moves === null
      ? null
      : countText({ count: score.moves, one: 'move' }),
    score.hints ? countText({ count: score.hints, one: 'hint' }) : null,
    score.mistakes
      ? countText({ count: score.mistakes, one: 'mistake' })
      : null,
    score.retries
      ? countText({ count: score.retries, one: 'retry', many: 'retries' })
      : null,
  ]
    .filter((part) => part !== null)
    .join(' · ')
}

export function scoreText({
  route,
  score,
}: {
  route: string
  score: Score
}): string {
  return MOVES_FIRST_ROUTES.includes(route) && score.moves !== null
    ? `${countText({ count: score.moves, ...movesNoun(route) })} · ${formatDuration(score.ms)}`
    : formatDuration(score.ms)
}

export function withLink({ text, link }: { text: string; link: string }) {
  return text.includes(SHARE_LINK)
    ? text.replace(SHARE_LINK, link)
    : `${text}\n${link}`
}

function codeBreakerGuesses({
  route,
  changes,
}: {
  route: string
  changes: unknown
}): number | null {
  if (route !== GAME_ROUTE.CODE_BREAKER || typeof changes !== 'string') {
    return null
  }
  return (changes.split(';')[0] ?? '').split(',').filter((it) => it !== '')
    .length
}

function countText({
  count,
  one,
  many = `${one}s`,
}: {
  count: number
  one: string
  many?: string
}): string {
  return `${count} ${count === 1 ? one : many}`
}

function latestFinished(
  dailies: readonly FinishedDaily[],
): FinishedDaily | null {
  return dailies.reduce<FinishedDaily | null>(
    (latest, daily) =>
      latest === null || daily.finishedAt > latest.finishedAt ? daily : latest,
    null,
  )
}

function movesNoun(route: string): { one: string } {
  return { one: ATTEMPT_ROUTES.includes(route) ? 'attempt' : 'move' }
}

function numberOr(value: unknown): number | null {
  return typeof value === 'number' && Number.isFinite(value) ? value : null
}

function positiveNumber(value: string | null): number | null {
  if (value === null || !/^\d+$/.test(value)) {
    return null
  }
  const parsed = Number(value)
  return parsed > 0 ? parsed : null
}

function scoreGap({
  route,
  mine,
  theirs,
}: {
  route: string
  mine: Score
  theirs: Score
}): { by: number; noun: { one: string; many?: string } } | null {
  const keys = [
    {
      mine: mine.retries ?? 0,
      theirs: theirs.retries ?? 0,
      noun: { one: 'retry', many: 'retries' },
    },
    {
      mine: MOVES_FIRST_ROUTES.includes(route) ? mine.moves : null,
      theirs: theirs.moves,
      noun: movesNoun(route),
    },
    { mine: mine.hints ?? 0, theirs: theirs.hints ?? 0, noun: { one: 'hint' } },
    {
      mine: mine.mistakes ?? 0,
      theirs: theirs.mistakes ?? 0,
      noun: { one: 'mistake' },
    },
  ]
  for (const key of keys) {
    if (key.mine != null && key.theirs != null && key.mine !== key.theirs) {
      return { by: key.mine - key.theirs, noun: key.noun }
    }
  }
  return null
}

function text(value: unknown): string | null {
  return typeof value === 'string' ? value : null
}
