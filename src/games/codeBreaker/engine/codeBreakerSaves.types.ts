import type { Assists } from '@/shared/game/assists.types'

export interface CodeBreakerSettings extends Assists {
  showTimer: boolean
  showColourNumbers: boolean
  colourFirst?: boolean
}
