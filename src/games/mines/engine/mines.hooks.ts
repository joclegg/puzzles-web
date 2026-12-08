import { epochDay } from '@/shared/lib/date.functions'
import { usePuzzleGames } from '@/shared/game/puzzleGame.hooks'
import { DAILY_PREFIX } from '@/shared/game/puzzleSaves.constants'
import { createRandom, newSeed } from '@/shared/lib/random.functions'
import { GAME_ROUTE } from '@/shared/lib/route.constants'
import {
  DAILY_SEED_SPREAD,
  LEVEL_SIZE,
  LEVELS,
} from '@/games/mines/engine/mines.constants'
import type { Level } from '@/games/mines/engine/mines.types'
import {
  encodeBoard,
  generateBoard,
} from '@/games/mines/engine/minesBoard.functions'
import { GAMES_KEY } from '@/games/mines/engine/minesSaves.constants'

export function useMinesGames() {
  const saves = usePuzzleGames({ key: GAMES_KEY, route: GAME_ROUTE.MINES })

  function start({
    id,
    level,
    seed,
  }: {
    id: string
    level: Level
    seed: bigint
  }) {
    saves.startAndOpen({
      id,
      size: LEVELS.indexOf(level),
      puzzle: encodeBoard(
        generateBoard({ size: LEVEL_SIZE[level], random: createRandom(seed) }),
      ),
    })
  }

  function startRandom(level: Level) {
    const seed = newSeed()
    start({ id: `random_${seed}`, level, seed })
  }

  function openDaily({ date, level }: { date: string; level: Level }) {
    const id = `${DAILY_PREFIX}${date}_${level}`
    if (saves.openExisting(id)) {
      return
    }
    retryDaily({ date, level })
  }

  function retryDaily({ date, level }: { date: string; level: Level }) {
    start({
      id: `${DAILY_PREFIX}${date}_${level}`,
      level,
      seed:
        BigInt(epochDay(date)) * DAILY_SEED_SPREAD +
        BigInt(LEVELS.indexOf(level)),
    })
  }

  return { ...saves, startRandom, openDaily, retryDaily }
}
