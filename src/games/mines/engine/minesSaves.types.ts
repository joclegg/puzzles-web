import type { Assists } from '@/shared/game/assists.types'

export interface MinesSettings extends Assists {
  showTimer: boolean
  chordOpen: boolean
  flagFromNumber: boolean
}
