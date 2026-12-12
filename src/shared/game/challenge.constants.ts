import { GAME_ROUTE } from '@/shared/lib/route.constants'

export const CHALLENGE_KEY = 'challenge.current'
export const DAILY_PREFIX = 'daily_'
export const DONE_STATUSES = ['solved', 'completed', 'won']
export const SITE_URL = 'https://joclegg.github.io/puzzles-web/'

export const CHALLENGE_PARAM = {
  DATE: 'd',
  TIME: 't',
  MOVES: 'm',
  FRIEND: 'f',
} as const

export const MOVES_FIRST_ROUTES: readonly string[] = [
  GAME_ROUTE.CODE_BREAKER,
  GAME_ROUTE.FIVE_LETTERS,
]
