import { DEFAULT_ASSISTS } from '@/shared/game/assists.constants'
import type { MinesSettings } from '@/games/mines/engine/minesSaves.types'

export const GAMES_KEY = 'mines.games'

export const SETTINGS_KEY = 'mines.settings'

export const DEFAULT_SETTINGS: MinesSettings = {
  ...DEFAULT_ASSISTS,
  showTimer: true,
  showFlagButton: true,
  holdToFlag: true,
  chordOpen: true,
  flagFromNumber: true,
  tapToFlag: false,
  flagHighlight: true,
  notes: false,
}

export const TITLE = 'Mines'
