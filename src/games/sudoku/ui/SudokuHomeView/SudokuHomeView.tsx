import { BankLoader } from '@/shared/bank/BankLoader/BankLoader'
import { BANK_LOAD } from '@/shared/bank/BankLoader/BankLoader.constants'
import { useBankLoader } from '@/shared/bank/BankLoader/BankLoader.hooks'
import { PenLine } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'

import { dailyResults } from '@/games/sudoku/engine/sudokuSaves.functions'
import { todayIso } from '@/shared/lib/date.functions'
import { formatDayMonth, formatDuration } from '@/shared/lib/format.functions'
import { GAME_ROUTE, SCREEN } from '@/shared/lib/route.constants'
import { navigate, replaceRoute } from '@/shared/lib/route.hooks'
import { useStoredState } from '@/shared/storage/storage.hooks'
import {
  DIFFICULTY_LABEL,
  GAME_MODE,
  GAME_MODE_LABEL,
  GAME_MODES,
  HEX_MODES,
  LEVELS,
} from '@/games/sudoku/engine/sudoku.constants'
import { useSudokuGames } from '@/games/sudoku/engine/sudoku.hooks'
import type { Difficulty, GameMode } from '@/games/sudoku/engine/sudoku.types'
import {
  dailySudokuId,
  parseDailyId,
} from '@/games/sudoku/engine/sudokuBank.functions'
import {
  SUDOKU_STATUS,
  TITLE,
} from '@/games/sudoku/engine/sudokuSaves.constants'
import { sudokuTitle } from '@/games/sudoku/engine/sudokuSaves.functions'
import type { SavedSudoku } from '@/games/sudoku/engine/sudokuSaves.types'
import { AppDialog } from '@/shared/ui/AppDialog/AppDialog'
import { Button } from '@/shared/ui/Button/Button'
import { BUTTON_VARIANT } from '@/shared/ui/Button/Button.constants'
import { OptionGroup } from '@/shared/ui/OptionGroup/OptionGroup'
import { ContinueCard } from '@/shared/screens/ContinueCard/ContinueCard'
import { DailyTile } from '@/shared/screens/DailyTile/DailyTile'
import { dailyShare } from '@/shared/game/challenge.functions'
import { readStored } from '@/shared/storage/storage.functions'
import { MY_CODE_KEY } from '@/shared/sync/friends.constants'
import { LevelDots } from '@/shared/screens/LevelDots/LevelDots'
import { MenuSection } from '@/shared/screens/MenuSection/MenuSection'
import { MenuTile } from '@/shared/screens/MenuTile/MenuTile'
import { SudokuIcon } from '@/games/sudoku/ui/SudokuIcon/SudokuIcon'
import { HomeScreen } from '@/shared/screens/HomeScreen/HomeScreen'
import { gameDefinition } from '@/shared/game/game.functions'
import { useHexGameName } from '@/shared/game/alternativeNames.hooks'

const DEFINITION = gameDefinition(GAME_ROUTE.SUDOKU)

export function SudokuHomeView({ play }: { play?: string }) {
  const { games, openGame, startLevel, openDaily } = useSudokuGames()
  const [mode, setMode] = useStoredState<GameMode>({
    key: 'sudoku.homeMode',
    fallback: GAME_MODE.CLASSIC,
  })
  const [resumeChoice, setResumeChoice] = useState<SavedSudoku | null>(null)
  const hexName = useHexGameName()
  const bank = useBankLoader()
  const loading = bank.status === BANK_LOAD.LOADING
  const today = todayIso()
  const myCode = readStored<string | null>({
    key: MY_CODE_KEY,
    fallback: null,
  })
  const inProgress = games
    .filter((game) => game.status === SUDOKU_STATUS.IN_PROGRESS)
    .sort((a, b) => b.startedAt - a.startedAt)
  const latest = inProgress[0]

  function dailyDone(difficulty: Difficulty) {
    const dailyId = dailySudokuId({ mode, difficulty, date: today })
    return games.some(
      (game) =>
        game.puzzleId === dailyId && game.status === SUDOKU_STATUS.COMPLETED,
    )
  }

  function load(start: () => Promise<void>) {
    bank.run(start)
  }

  function savedFor(difficulty: Difficulty) {
    return inProgress.find(
      (game) =>
        game.mode === mode &&
        game.difficulty === difficulty &&
        !game.custom &&
        parseDailyId(game.puzzleId) === null,
    )
  }

  const playedRef = useRef(false)

  useEffect(() => {
    if (play === undefined || playedRef.current) return
    playedRef.current = true
    replaceRoute([GAME_ROUTE.SUDOKU])
    const [playMode, playDifficulty] = play.split('_')
    bank.run(() =>
      openDaily({
        mode: playMode as GameMode,
        difficulty: playDifficulty as Difficulty,
        date: today,
      }),
    )
  }, [bank, openDaily, play, today])

  return (
    <HomeScreen
      definition={DEFINITION}
      title={(HEX_MODES.includes(mode) && hexName(TITLE)) || TITLE}
      icon={<SudokuIcon />}
      tagline="Classic, killer and hex, from 6x6 to evil"
      dailyResults={dailyResults(games)}
      dailyTotal={GAME_MODES.flatMap((each) => LEVELS[each]).length}
      statsLabel="Best times"
    >
      {latest && (
        <ContinueCard
          detail={`${sudokuTitle(latest)} · ${formatDuration(latest.elapsedMs)}`}
          onClick={() => openGame(latest)}
        />
      )}
      <OptionGroup
        label="Mode"
        options={GAME_MODES}
        value={mode}
        labels={GAME_MODE_LABEL}
        onChange={(next) => setMode(() => next)}
      />
      <MenuSection title="Today" aside={formatDayMonth(today)}>
        <div className="grid grid-cols-3 gap-2 sm:grid-cols-4">
          {LEVELS[mode].map((difficulty) => (
            <DailyTile
              key={difficulty}
              label={DIFFICULTY_LABEL[difficulty]}
              ariaLabel={`Daily ${DIFFICULTY_LABEL[difficulty]}`}
              done={dailyDone(difficulty)}
              onClick={() =>
                load(() => openDaily({ mode, difficulty, date: today }))
              }
              share={dailyShare({
                friendCode: myCode,
                route: GAME_ROUTE.SUDOKU,
                puzzleId: dailySudokuId({ mode, difficulty, date: today }),
              })}
            />
          ))}
        </div>
      </MenuSection>
      <MenuSection title="New game">
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
          {LEVELS[mode].map((difficulty, rank) => {
            const saved = savedFor(difficulty)
            return (
              <MenuTile
                key={difficulty}
                label={DIFFICULTY_LABEL[difficulty]}
                meter={<LevelDots rank={rank} count={LEVELS[mode].length} />}
                detail={
                  saved
                    ? `In progress · ${formatDuration(saved.elapsedMs)}`
                    : undefined
                }
                active={saved !== undefined}
                disabled={loading}
                onClick={() =>
                  saved
                    ? setResumeChoice(saved)
                    : load(() => startLevel({ mode, difficulty }))
                }
              />
            )
          })}
        </div>
        <MenuTile
          label="Enter puzzle"
          icon={<PenLine className="size-5" />}
          onClick={() => navigate([GAME_ROUTE.SUDOKU, SCREEN.ENTRY])}
        />
      </MenuSection>
      <AppDialog
        open={resumeChoice !== null}
        title={resumeChoice ? sudokuTitle(resumeChoice) : ''}
        onClose={() => setResumeChoice(null)}
        actions={
          <>
            <Button
              onClick={() => {
                const choice = resumeChoice!
                setResumeChoice(null)
                load(() =>
                  startLevel({
                    mode: choice.mode,
                    difficulty: choice.difficulty!,
                  }),
                )
              }}
            >
              New game
            </Button>
            <Button
              variant={BUTTON_VARIANT.OUTLINE}
              onClick={() => {
                setResumeChoice(null)
                openGame(resumeChoice!)
              }}
            >
              Resume
            </Button>
          </>
        }
      >
        <p>
          You have a game in progress (
          {formatDuration(resumeChoice?.elapsedMs ?? 0)}).
        </p>
      </AppDialog>
      <BankLoader load={bank} />
    </HomeScreen>
  )
}
