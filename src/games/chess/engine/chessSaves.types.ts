import type { Assists } from '@/shared/game/assists.types'
import type { Level } from '@/games/chess/engine/chess.types'

export interface ChessSettings extends Assists {
  showTimer: boolean
  showCoordinates: boolean
}

export interface LevelStats {
  level: Level
  played: number
  solved: number
  firstTry: number
  bestMs: number | null
}
