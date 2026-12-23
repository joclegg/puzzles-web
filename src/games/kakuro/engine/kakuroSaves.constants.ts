import { DEFAULT_ASSISTS } from '@/shared/game/assists.constants'
import {
  INPUT_MODE,
  MISTAKE_CHECK,
} from '@/games/kakuro/engine/kakuro.constants'
import type { KakuroSettings } from '@/games/kakuro/engine/kakuroSaves.types'
import { COMBINATION_ORDER } from '@/shared/game/combinations.constants'

export const GAMES_KEY = 'kakuro.games'

export const SETTINGS_KEY = 'kakuro.settings'

export const DEFAULT_SETTINGS: KakuroSettings = {
  ...DEFAULT_ASSISTS,
  inputMode: INPUT_MODE.CELL_FIRST,
  mistakeCheck: MISTAKE_CHECK.SHOW_WRONG,
  showMistakeCount: true,
  autoRemoveNotes: true,
  highlightRuns: true,
  showTimer: true,
  showCombinations: false,
  combinationOrder: COMBINATION_ORDER.INCREASING,
  greyUsedDigits: true,
}

export const TITLE = 'Kakuro'
