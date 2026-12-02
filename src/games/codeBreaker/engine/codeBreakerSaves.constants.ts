import { DEFAULT_ASSISTS } from '@/shared/game/assists.constants'
import type { CodeBreakerSettings } from '@/games/codeBreaker/engine/codeBreakerSaves.types'

export const GAMES_KEY = 'codeBreaker.games'

export const SETTINGS_KEY = 'codeBreaker.settings'

export const DEFAULT_SETTINGS: CodeBreakerSettings = {
  ...DEFAULT_ASSISTS,
  showTimer: true,
  showColourNumbers: false,
  colourFirst: false,
}

export const TITLE = 'Code Breaker'
