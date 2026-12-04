import { codeBreakerDailiesShare } from '@/games/codeBreaker/engine/codeBreakerSaves.functions'
import { puzzleRecordsShare } from '@/shared/game/share.functions'
import { todayIso } from '@/shared/lib/date.functions'
import { gameDefinition } from '@/shared/game/game.functions'
import { GAME_ROUTE, SCREEN } from '@/shared/lib/route.constants'
import {
  LEVEL_LABEL,
  LEVELS,
} from '@/games/codeBreaker/engine/codeBreaker.constants'
import { useCodeBreakerGames } from '@/games/codeBreaker/engine/codeBreaker.hooks'
import type { Level } from '@/games/codeBreaker/engine/codeBreaker.types'
import { TITLE } from '@/games/codeBreaker/engine/codeBreakerSaves.constants'
import { CodeBreakerGameView } from '@/games/codeBreaker/ui/CodeBreakerGameView/CodeBreakerGameView'
import { CodeBreakerIcon } from '@/games/codeBreaker/ui/CodeBreakerIcon/CodeBreakerIcon'
import { CodeBreakerSettingsView } from '@/games/codeBreaker/ui/CodeBreakerSettingsView/CodeBreakerSettingsView'
import { OPTIONS } from '@/games/codeBreaker/ui/CodeBreakerView/CodeBreakerView.constants'
import {
  puzzleHistoryDetail,
  sizeStats,
} from '@/shared/game/puzzleSaves.functions'
import { PuzzleDailyView } from '@/shared/screens/PuzzleDailyView/PuzzleDailyView'
import { PuzzleHistoryView } from '@/shared/screens/PuzzleHistoryView/PuzzleHistoryView'
import { PuzzleHomeView } from '@/shared/screens/PuzzleHomeView/PuzzleHomeView'
import { PuzzleStatsView } from '@/shared/screens/PuzzleStatsView/PuzzleStatsView'
import { SizeStatsTable } from '@/shared/screens/SizeStatsTable/SizeStatsTable'

const DEFINITION = gameDefinition(GAME_ROUTE.CODE_BREAKER)

export function CodeBreakerView({
  screen,
  id,
}: {
  screen: string
  id: string
}) {
  const { games, openGame, startRandom, openDaily } = useCodeBreakerGames()
  if (screen === SCREEN.GAME) {
    return <CodeBreakerGameView key={id} id={id} />
  }
  if (screen === SCREEN.STATS) {
    return (
      <PuzzleStatsView
        definition={DEFINITION}
        share={puzzleRecordsShare({
          name: DEFINITION.name,
          games,
          options: OPTIONS,
          today: todayIso(),
        })}
      >
        <SizeStatsTable
          stats={sizeStats({ games, sizes: LEVELS.map((_, index) => index) })}
          label={(size) => LEVEL_LABEL[LEVELS[size]]}
          heading="Level"
        />
      </PuzzleStatsView>
    )
  }
  if (screen === SCREEN.HISTORY) {
    return (
      <PuzzleHistoryView
        definition={DEFINITION}
        games={games}
        options={OPTIONS}
        detail={puzzleHistoryDetail}
      />
    )
  }
  if (screen === SCREEN.DAILY) {
    return (
      <PuzzleDailyView
        definition={DEFINITION}
        games={games}
        options={OPTIONS}
        share={codeBreakerDailiesShare({
          name: DEFINITION.name,
          games,
          date: todayIso(),
        })}
        onPlay={({ date, value }) => void openDaily({ date, level: value })}
      />
    )
  }
  if (screen === SCREEN.SETTINGS) {
    return <CodeBreakerSettingsView />
  }
  return (
    <PuzzleHomeView
      definition={DEFINITION}
      title={TITLE}
      icon={<CodeBreakerIcon />}
      tagline="Crack the hidden colour code in ten guesses"
      options={OPTIONS}
      dailyGridClass="grid grid-cols-3 gap-2"
      usesBank={false}
      play={screen === SCREEN.PLAY ? id : undefined}
      playValue={(value) => value as Level}
      games={games}
      openGame={openGame}
      startRandom={startRandom}
      openDaily={({ date, value }) => openDaily({ date, level: value })}
    />
  )
}
