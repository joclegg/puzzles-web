import { kakuroSizeLabel } from '@/games/kakuro/engine/kakuro.functions'
import { DEFINITION } from '@/games/kakuro/definition'
import { OPTIONS } from '@/games/kakuro/ui/KakuroView/KakuroView.constants'
import { puzzleWinShare } from '@/shared/game/share.functions'
import { todayIso } from '@/shared/lib/date.functions'
import { ElapsedTime } from '@/shared/game/ElapsedTime/ElapsedTime'
import { GameNotFound } from '@/shared/game/GameNotFound/GameNotFound'
import { RevealDialog } from '@/shared/game/RevealDialog/RevealDialog'
import { HowToPlay } from '@/shared/game/HowToPlay/HowToPlay'
import {
  Lightbulb,
  Eraser,
  Pencil,
  Redo2,
  SquareDashed,
  Undo2,
} from 'lucide-react'
import { useState } from 'react'

import { HINT_STYLE } from '@/shared/game/assists.constants'
import { formatDuration } from '@/shared/lib/format.functions'
import { usePuzzleGame } from '@/shared/game/puzzleGame.hooks'
import { DIGITS, INPUT_MODE } from '@/games/kakuro/engine/kakuro.constants'
import {
  combinationLines,
  decodeChanges,
  encodeChanges,
  erase,
  isDigitDone,
  isSolved,
  mark,
  newGame,
  placeHint,
  redo,
  replay,
  restart,
  revealSolution,
  runCellsOf,
  shownWrongCells,
  tapCell,
  tapDigit,
  toggleNotes,
  undo,
} from '@/games/kakuro/engine/kakuro.functions'
import { useKakuroGames } from '@/games/kakuro/engine/kakuro.hooks'
import type { KakuroGame, KakuroHint } from '@/games/kakuro/engine/kakuro.types'
import { findHint } from '@/games/kakuro/engine/kakuroHint.functions'
import { decodePuzzle } from '@/games/kakuro/engine/kakuroPuzzle.functions'
import {
  DEFAULT_SETTINGS,
  SETTINGS_KEY,
  TITLE,
} from '@/games/kakuro/engine/kakuroSaves.constants'
import type { KakuroSettings } from '@/games/kakuro/engine/kakuroSaves.types'
import { MISTAKE_CHECK } from '@/games/kakuro/engine/kakuro.constants'
import { GAME_ROUTE, SCREEN } from '@/shared/lib/route.constants'
import { navigate } from '@/shared/lib/route.hooks'
import { useStoredState } from '@/shared/storage/storage.hooks'
import { WinDialog } from '@/shared/game/WinDialog/WinDialog'
import { MENU_ACCENT } from '@/shared/screens/MenuScreen/MenuScreen.constants'
import { Button } from '@/shared/ui/Button/Button'
import { BUTTON_SIZE } from '@/shared/ui/Button/Button.constants'
import { KakuroBoard } from '@/games/kakuro/ui/KakuroBoard/KakuroBoard'
import { MoreMenu } from '@/shared/ui/MoreMenu/MoreMenu'
import { NumberPad } from '@/shared/game/NumberPad/NumberPad'
import { ScreenHeader } from '@/shared/ui/ScreenHeader/ScreenHeader'
import { CombinationList } from '@/shared/game/CombinationList/CombinationList'

const TUTORIAL = [
  {
    target: '[aria-label="Board"]',
    text: 'Each white cell takes a digit from 1 to 9. The clue above a diagonal is the sum of the run to its right; below it, the run beneath.',
  },
  {
    target: '[aria-label="Number pad"]',
    text: 'Tap a cell, then a number to place it. The pencil puts numbers in as notes, the eraser clears a cell and Mark boxes it in red.',
  },
  {
    target: '[aria-label="Show a hint"]',
    text: 'Stuck? The bulb points at a cell you can work out and says why.',
  },
  {
    target: '[aria-label="More"]',
    text: 'Restart, show the solution and settings live in this menu.',
  },
]
const TUTORIAL_DIGIT_FIRST = [
  TUTORIAL[0],
  {
    ...TUTORIAL[1],
    text: 'Pick a number, then tap cells to place it. The pencil puts numbers in as notes. The eraser and Mark are modes: tap cells to clear them or box them in red, tap the tool again to stop.',
  },
  ...TUTORIAL.slice(2),
]
const HEX_BOARD_STEP = {
  ...TUTORIAL[0],
  text: 'Each white cell takes a digit from 1 to 9. A number in a dark cell is the sum of the run that starts beside it: to the right, down to the right or down to the left.',
}

export function KakuroGameView({ id }: { id: string }) {
  const saves = useKakuroGames()
  const [settings] = useStoredState<KakuroSettings>({
    key: SETTINGS_KEY,
    fallback: DEFAULT_SETTINGS,
  })
  const {
    saved,
    game,
    setGame,
    revealing,
    setRevealing,
    result,
    setResult,
    solved,
    elapsedMs,
    clock,
    save,
    reveal: revealSaved,
  } = usePuzzleGame({
    saves,
    id,
    load: (saved): KakuroGame => ({
      ...replay({
        game: newGame({ puzzle: decodePuzzle(saved.puzzle) }),
        changes: decodeChanges(saved.changes),
      }),
      mistakes: saved.mistakes ?? 0,
    }),
    isSolved,
  })
  const [hint, setHint] = useState<KakuroHint | null>(null)

  if (!saved || !game) {
    return (
      <GameNotFound
        title={TITLE}
        back={[GAME_ROUTE.KAKURO]}
        message="This puzzle could not be found."
      />
    )
  }

  const current: KakuroGame = {
    ...game,
    inputMode: settings.inputMode,
    mistakeCheck: settings.mistakeCheck,
    autoRemoveNotes: settings.autoRemoveNotes,
  }
  const digitFirst = current.inputMode === INPUT_MODE.DIGIT_FIRST

  function move(change: (state: KakuroGame) => KakuroGame) {
    if (!saved) {
      return
    }
    const next = change(current)
    setGame(next)
    setHint(null)
    if (
      next.changes === current.changes &&
      next.mistakes === current.mistakes
    ) {
      return
    }
    save({
      next,
      changes: encodeChanges(next.changes),
      mistakes: next.mistakes,
    })
  }

  function onHint() {
    const found = findHint(current)
    if (found === null || solved) {
      return
    }
    if (settings.hintStyle === HINT_STYLE.FILL) {
      move((state) => placeHint({ game: state, hint: found }))
      return
    }
    setGame({ ...current, selected: found.cell })
    setHint(found)
  }

  function reveal() {
    revealSaved(revealSolution(current))
  }

  const wrong = shownWrongCells(current)
  if (current.rejected !== null) {
    wrong.add(current.rejected)
  }
  const sameDigit = new Set(
    current.activeDigit === null
      ? []
      : current.values.flatMap((value, cell) =>
          value === current.activeDigit ? [cell] : [],
        ),
  )

  return (
    <main className="mx-auto flex min-h-dvh max-w-3xl flex-col items-center gap-3 px-3 pb-6">
      <div className="w-full">
        <ScreenHeader
          title={OPTIONS.title(saved)}
          subtitle={[
            settings.showTimer ? <ElapsedTime clock={clock} /> : null,
            settings.showMistakeCount &&
            current.mistakeCheck !== MISTAKE_CHECK.OFF
              ? `Mistakes ${current.mistakes}`
              : null,
          ]}
          back={[GAME_ROUTE.KAKURO]}
        >
          <Button
            size={BUTTON_SIZE.ICON}
            aria-label="Undo the last tap"
            disabled={current.changes.length === 0 || solved}
            onClick={() => move(undo)}
          >
            <Undo2 className="size-5" />
          </Button>
          <Button
            size={BUTTON_SIZE.ICON}
            aria-label="Redo the tap you undid"
            disabled={current.undone.length === 0 || solved}
            onClick={() => move(redo)}
          >
            <Redo2 className="size-5" />
          </Button>
          {settings.showHints && (
            <Button
              size={BUTTON_SIZE.ICON}
              aria-label="Show a hint"
              disabled={solved}
              onClick={onHint}
            >
              <Lightbulb className="size-5" />
            </Button>
          )}
          {settings.showTutorial && (
            <HowToPlay
              steps={(digitFirst ? TUTORIAL_DIGIT_FIRST : TUTORIAL).map(
                (step, index) =>
                  index === 0 && current.puzzle.hex ? HEX_BOARD_STEP : step,
              )}
            >
              <p>Fill each white cell with a digit from 1 to 9.</p>
              {current.puzzle.hex ? (
                <p>
                  Each number in a dark cell is the sum of the run that starts
                  beside it: to the right, down to the right or down to the
                  left.
                </p>
              ) : (
                <p>
                  The number above a diagonal is the sum of the run to its
                  right; below it, the run beneath.
                </p>
              )}
              <p>A digit can't repeat within a run.</p>
            </HowToPlay>
          )}
          <MoreMenu
            items={[
              {
                label: 'Restart this puzzle',
                onClick: () => !solved && move(restart),
              },
              {
                label: 'New puzzle',
                onClick: () => saves.startRandom(saved.size),
              },
              ...(settings.allowReveal && !solved
                ? [
                    {
                      label: 'Show solution',
                      onClick: () => setRevealing(true),
                    },
                  ]
                : []),
              {
                label: 'Settings',
                onClick: () => navigate([GAME_ROUTE.KAKURO, SCREEN.SETTINGS]),
              },
            ]}
          />
        </ScreenHeader>
      </div>
      <KakuroBoard
        puzzle={current.puzzle}
        values={current.values}
        notes={current.notes}
        selected={current.selected}
        runCells={settings.highlightRuns ? runCellsOf(current) : new Set()}
        wrong={wrong}
        sameDigit={sameDigit}
        marked={current.marked}
        onCell={(cell) => move((state) => tapCell({ game: state, cell }))}
      />
      {settings.showCombinations && (
        <CombinationList
          lines={combinationLines({
            game: current,
            order: settings.combinationOrder,
          })}
        />
      )}
      <p className="h-6 text-sm font-semibold" role="status">
        {hint?.message ?? ''}
      </p>
      <NumberPad
        digits={DIGITS}
        activeDigit={digitFirst ? current.activeDigit : null}
        doneDigits={
          new Set(
            settings.greyUsedDigits
              ? DIGITS.filter((digit) => isDigitDone({ game: current, digit }))
              : [],
          )
        }
        onDigit={(digit) => move((state) => tapDigit({ game: state, digit }))}
        tools={[
          {
            label: !digitFirst
              ? 'Clear the selected cell'
              : current.eraserActive
                ? 'Erase is on: tap cells to clear them'
                : 'Turn on erase, then tap cells to clear them',
            icon: Eraser,
            onClick: () => move(erase),
            on: current.eraserActive,
          },
          {
            label: current.notesMode
              ? 'Notes are on: digits go in as notes'
              : 'Notes are off: digits go in as answers',
            icon: Pencil,
            onClick: () => move(toggleNotes),
            on: current.notesMode,
          },
          {
            label: digitFirst
              ? 'Mark: tap cells to box them in red, tap again to stop'
              : 'Box the selected cell in red, to remember where a trial started',
            icon: SquareDashed,
            onClick: () => move(mark),
            on: current.markActive,
          },
        ]}
      />
      <RevealDialog
        open={revealing}
        onClose={() => setRevealing(false)}
        onReveal={reveal}
      />
      <WinDialog
        open={result !== null}
        title="Solved!"
        accent={MENU_ACCENT.KAKURO}
        route={GAME_ROUTE.KAKURO}
        share={puzzleWinShare({
          name: DEFINITION.name,
          games: saves.games,
          options: OPTIONS,
          puzzleId: saved.puzzleId,
          dayOf: (ms) => todayIso(new Date(ms)),
        })}
        newLabel={kakuroSizeLabel(saved.size)}
        onNew={() => saves.startRandom(saved.size)}
        newBest={result?.newBest ?? false}
        stats={[{ label: 'Time', value: formatDuration(elapsedMs()) }]}
        onClose={() => setResult(null)}
        actions={
          <Button onClick={() => navigate([GAME_ROUTE.KAKURO])}>Home</Button>
        }
      />
    </main>
  )
}
