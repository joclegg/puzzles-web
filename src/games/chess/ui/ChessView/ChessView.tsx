import { puzzleRecordsShare } from '@/shared/game/share.functions'
import { todayIso } from '@/shared/lib/date.functions'
import { gameDefinition } from '@/shared/game/game.functions'
import { GAME_ROUTE, SCREEN } from '@/shared/lib/route.constants'
import { useChessGames } from '@/games/chess/engine/chess.hooks'
import type { Level } from '@/games/chess/engine/chess.types'
import { ChessStatsTable } from '@/games/chess/ui/ChessStatsTable/ChessStatsTable'
import { ChessGameView } from '@/games/chess/ui/ChessGameView/ChessGameView'
import { PuzzleHomeView } from '@/shared/screens/PuzzleHomeView/PuzzleHomeView'
import { TITLE } from '@/games/chess/engine/chessSaves.constants'
import { ChessIcon } from '@/games/chess/ui/ChessIcon/ChessIcon'
import { ChessSettingsView } from '@/games/chess/ui/ChessSettingsView/ChessSettingsView'
import { PuzzleDailyView } from '@/shared/screens/PuzzleDailyView/PuzzleDailyView'
import { puzzleHistoryDetail } from '@/shared/game/puzzleSaves.functions'
import { PuzzleHistoryView } from '@/shared/screens/PuzzleHistoryView/PuzzleHistoryView'
import { OPTIONS } from '@/games/chess/ui/ChessView/ChessView.constants'
import { PuzzleStatsView } from '@/shared/screens/PuzzleStatsView/PuzzleStatsView'

const DEFINITION = gameDefinition(GAME_ROUTE.CHESS)

export function ChessView({ screen, id }: { screen: string; id: string }) {
  const { games, openGame, startRandom, openDaily } = useChessGames()
  if (screen === SCREEN.GAME) {
    return <ChessGameView key={id} id={id} />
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
        <ChessStatsTable games={games} />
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
        onPlay={({ date, value }) => void openDaily({ date, level: value })}
      />
    )
  }
  if (screen === SCREEN.SETTINGS) {
    return <ChessSettingsView />
  }
  return (
    <PuzzleHomeView
      definition={DEFINITION}
      title={TITLE}
      icon={<ChessIcon />}
      tagline="Find the winning moves in real games"
      options={OPTIONS}
      dailyGridClass="grid grid-cols-3 gap-2"
      usesBank={true}
      play={screen === SCREEN.PLAY ? id : undefined}
      playValue={(value) => value as Level}
      games={games}
      openGame={openGame}
      startRandom={startRandom}
      openDaily={({ date, value }) => openDaily({ date, level: value })}
    />
  )
}
