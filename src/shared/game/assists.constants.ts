import type { Assists } from '@/shared/game/assists.types'

export const HINT_STYLE = {
  POINT: 'point',
  FILL: 'fill',
} as const

export const DEFAULT_ASSISTS: Assists = {
  showHints: true,
  showTutorial: true,
  allowReveal: true,
  hintStyle: HINT_STYLE.POINT,
}
