import type { PuzzleOptions } from '@/shared/game/game.types'
import { DAILY_PREFIX } from '@/shared/game/puzzleSaves.constants'
import {
  LEVEL_LABEL,
  LEVELS,
} from '@/games/codeBreaker/engine/codeBreaker.constants'
import type { Level } from '@/games/codeBreaker/engine/codeBreaker.types'
import {
  codeBreakerTitle,
  levelOf,
} from '@/games/codeBreaker/engine/codeBreakerSaves.functions'

export const OPTIONS: PuzzleOptions<Level> = {
  filterName: 'Level',
  values: LEVELS,
  label: (value) => LEVEL_LABEL[value],
  filterLabel: (value) => LEVEL_LABEL[value],
  of: levelOf,
  dailyId: ({ date, value }) => `${DAILY_PREFIX}${date}_${value}`,
  title: codeBreakerTitle,
}
