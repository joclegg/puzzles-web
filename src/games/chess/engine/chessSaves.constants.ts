import { DEFAULT_ASSISTS } from '@/shared/game/assists.constants'
import type { ChessSettings } from '@/games/chess/engine/chessSaves.types'

export const GAMES_KEY = 'chess.games'

export const SETTINGS_KEY = 'chess.settings'

export const DEFAULT_SETTINGS: ChessSettings = {
  ...DEFAULT_ASSISTS,
  showTimer: true,
  showCoordinates: true,
}

export const TITLE = 'Chess'
