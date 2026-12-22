import { puzzleRecordsShare } from '@/shared/game/share.functions'
import { todayIso } from '@/shared/lib/date.functions'
import { gameDefinition } from '@/shared/game/game.functions'
import { GAME_ROUTE, SCREEN } from '@/shared/lib/route.constants'
import {
  LEVEL_LABEL,
  LEVELS,
  LEVELS_BY_DIFFICULTY,
} from '@/games/mines/engine/mines.constants'
import { useMinesGames } from '@/games/mines/engine/mines.hooks'
import type { Level } from '@/games/mines/engine/mines.types'
import { minesDailiesShare } from '@/games/mines/engine/minesSaves.functions'
import { TITLE } from '@/games/mines/engine/minesSaves.constants'
import { MinesGameView } from '@/games/mines/ui/MinesGameView/MinesGameView'
import { MinesIcon } from '@/games/mines/ui/MinesIcon/MinesIcon'
import { MinesSettingsView } from '@/games/mines/ui/MinesSettingsView/MinesSettingsView'
import { MODES, OPTIONS } from '@/games/mines/ui/MinesView/MinesView.constants'
import {
  puzzleHistoryDetail,
  sizeStats,
} from '@/shared/game/puzzleSaves.functions'
import { useMinesText } from '@/shared/game/alternativeNames.hooks'
import { PuzzleDailyView } from '@/shared/screens/PuzzleDailyView/PuzzleDailyView'
import { PuzzleHistoryView } from '@/shared/screens/PuzzleHistoryView/PuzzleHistoryView'
import { PuzzleHomeView } from '@/shared/screens/PuzzleHomeView/PuzzleHomeView'
import { PuzzleStatsView } from '@/shared/screens/PuzzleStatsView/PuzzleStatsView'
import { SizeStatsTable } from '@/shared/screens/SizeStatsTable/SizeStatsTable'

const DEFINITION = gameDefinition(GAME_ROUTE.MINES)

export function MinesView({ screen, id }: { screen: string; id: string }) {
  const { games, openGame, startRandom, openDaily } = useMinesGames()
  const minesText = useMinesText()
  if (screen === SCREEN.GAME) {
    return <MinesGameView key={id} id={id} />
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
          stats={sizeStats({
            games,
            sizes: LEVELS_BY_DIFFICULTY.map((level) => LEVELS.indexOf(level)),
          })}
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
        share={minesDailiesShare({
          name: DEFINITION.name,
          games,
          options: OPTIONS,
          date: todayIso(),
        })}
        onPlay={({ date, value }) => void openDaily({ date, level: value })}
      />
    )
  }
  if (screen === SCREEN.SETTINGS) {
    return <MinesSettingsView />
  }
  return (
    <PuzzleHomeView
      definition={DEFINITION}
      title={TITLE}
      icon={<MinesIcon />}
      tagline={minesText(
        'Clear the board without touching a mine, no guessing needed',
      )}
      options={OPTIONS}
      modes={MODES}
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
