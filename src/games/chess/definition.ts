import { lazy } from 'react'

import { PUZZLE_SCREENS } from '@/shared/game/game.constants'
import type { GameDefinition } from '@/shared/game/game.types'
import { GAME_ROUTE } from '@/shared/lib/route.constants'
import { MENU_ACCENT } from '@/shared/screens/MenuScreen/MenuScreen.constants'

export const DEFINITION: GameDefinition = {
  id: GAME_ROUTE.CHESS,
  name: 'Chess',
  accent: MENU_ACCENT.CHESS,
  bankPaths: ['chess/'],
  screens: PUZZLE_SCREENS,
  View: lazy(() =>
    import('@/games/chess/ui/ChessView/ChessView').then((module) => ({
      default: module.ChessView,
    })),
  ),
}
