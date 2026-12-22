import type { Assists } from '@/shared/game/assists.types'
import type {
  INPUT_MODE,
  MISTAKE_CHECK,
} from '@/games/twoTone/engine/twoToneSaves.constants'

export type InputMode = (typeof INPUT_MODE)[keyof typeof INPUT_MODE]

export type MistakeCheck = (typeof MISTAKE_CHECK)[keyof typeof MISTAKE_CHECK]

export interface TwoToneSettings extends Assists {
  inputMode: InputMode
  markBrokenRules: boolean
  checkLastMove: boolean
  showTimer: boolean
  showProgress: boolean
}
