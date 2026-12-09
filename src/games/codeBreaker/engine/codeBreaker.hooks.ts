import { epochDay } from '@/shared/lib/date.functions'
import { usePuzzleGames } from '@/shared/game/puzzleGame.hooks'
import { DAILY_PREFIX } from '@/shared/game/puzzleSaves.constants'
import { createRandom, newSeed } from '@/shared/lib/random.functions'
import { GAME_ROUTE } from '@/shared/lib/route.constants'
import {
  DAILY_SEED_SPREAD,
  LEVEL_RULES,
  LEVELS,
} from '@/games/codeBreaker/engine/codeBreaker.constants'
import {
  encodePuzzle,
  generatePuzzle,
} from '@/games/codeBreaker/engine/codeBreaker.functions'
import type { Level } from '@/games/codeBreaker/engine/codeBreaker.types'
import { GAMES_KEY } from '@/games/codeBreaker/engine/codeBreakerSaves.constants'

export function useCodeBreakerGames() {
  const saves = usePuzzleGames({
    key: GAMES_KEY,
    route: GAME_ROUTE.CODE_BREAKER,
  })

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
      puzzle: encodePuzzle(
        generatePuzzle({
          rules: LEVEL_RULES[level],
          random: createRandom(seed),
        }),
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
