import type { Assists } from '@/shared/game/assists.types'

export interface MinesSettings extends Assists {
  showTimer: boolean
  showFlagButton: boolean
  holdToFlag: boolean
  chordOpen: boolean
  flagFromNumber: boolean
  tapToFlag: boolean
  flagHighlight: boolean
  notes: boolean
}
