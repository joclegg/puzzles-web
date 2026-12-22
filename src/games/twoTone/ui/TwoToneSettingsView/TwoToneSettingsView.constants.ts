import {
  INPUT_MODE,
  MISTAKE_CHECK,
} from '@/games/twoTone/engine/twoToneSaves.constants'
import type {
  InputMode,
  MistakeCheck,
} from '@/games/twoTone/engine/twoToneSaves.types'

export const INPUT_MODE_LABEL: Record<InputMode, string> = {
  [INPUT_MODE.TAP_TO_CYCLE]: 'Tap to cycle',
  [INPUT_MODE.PICK_COLOUR]: 'Pick a colour',
}

export const MISTAKE_CHECK_LABEL: Record<MistakeCheck, string> = {
  [MISTAKE_CHECK.OFF]: 'Off',
  [MISTAKE_CHECK.BROKEN_RULES]: 'Broken rules',
  [MISTAKE_CHECK.AFTER_NEXT_MOVE]: 'After next move',
}
