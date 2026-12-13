import { GAME_ROUTE } from '@/shared/lib/route.constants'

export const APP_LINK_EVENT = 'puzzles:appLink'
export const APP_LINK_KEY = 'challenge.appLink'
export const APP_LINK_PREFIX = 'com.joclegg.puzzles://open/'
export const CHALLENGE_KEY = 'challenge.current'
export const DAILY2_PLAY = 'daily_2'
export const DONE_STATUSES = ['solved', 'completed', 'won']
export const LOST_STATUS = 'lost'
export const SITE_URL = 'https://joclegg.github.io/puzzles-web/'

export const CHALLENGE_PARAM = {
  DATE: 'd',
  TIME: 't',
  MOVES: 'm',
  FRIEND: 'f',
} as const

export const ATTEMPT_ROUTES: readonly string[] = [
  GAME_ROUTE.CODE_BREAKER,
  GAME_ROUTE.FIVE_LETTERS,
]
export const MOVES_FIRST_ROUTES: readonly string[] = [
  ...ATTEMPT_ROUTES,
  GAME_ROUTE.SLIDE_OUT,
  GAME_ROUTE.SOLITAIRE,
]

export const MOBILE_AGENT = /Android|iPhone|iPad|iPod/
