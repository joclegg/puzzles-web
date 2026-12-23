import { DEFAULT_ASSISTS } from '@/shared/game/assists.constants'
import type {
  MistakeCheck,
  TwoToneSettings,
} from '@/games/twoTone/engine/twoToneSaves.types'

export const GAMES_KEY = 'twoTone.games'

export const SETTINGS_KEY = 'twoTone.settings'

export const INPUT_MODE = {
  TAP_TO_CYCLE: 'tapToCycle',
  PICK_COLOUR: 'pickColour',
} as const

export const MISTAKE_CHECK = {
  OFF: 'off',
  BROKEN_RULES: 'brokenRules',
  AFTER_NEXT_MOVE: 'afterNextMove',
} as const

export const MISTAKE_CHECK_SETTINGS: Record<
  MistakeCheck,
  Pick<TwoToneSettings, 'markBrokenRules' | 'checkLastMove'>
> = {
  [MISTAKE_CHECK.OFF]: { markBrokenRules: false, checkLastMove: false },
  [MISTAKE_CHECK.BROKEN_RULES]: { markBrokenRules: true, checkLastMove: false },
  [MISTAKE_CHECK.AFTER_NEXT_MOVE]: {
    markBrokenRules: false,
    checkLastMove: true,
  },
}

export const DEFAULT_SETTINGS: TwoToneSettings = {
  ...DEFAULT_ASSISTS,
  inputMode: INPUT_MODE.TAP_TO_CYCLE,
  markBrokenRules: false,
  checkLastMove: false,
  showTimer: true,
  showProgress: false,
}

export const TITLE = 'Two Tone'
