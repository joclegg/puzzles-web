import { lazy } from 'react'

import { PUZZLE_SCREENS } from '@/shared/game/game.constants'
import type { GameDefinition } from '@/shared/game/game.types'
import { GAME_ROUTE } from '@/shared/lib/route.constants'
import { MENU_ACCENT } from '@/shared/screens/MenuScreen/MenuScreen.constants'

export const DEFINITION: GameDefinition = {
  id: GAME_ROUTE.CODE_BREAKER,
  name: 'Code Breaker',
  accent: MENU_ACCENT.CODE_BREAKER,
  bankPaths: [],
  screens: PUZZLE_SCREENS,
  View: lazy(() =>
    import('@/games/codeBreaker/ui/CodeBreakerView/CodeBreakerView').then(
      (module) => ({ default: module.CodeBreakerView }),
    ),
  ),
}
