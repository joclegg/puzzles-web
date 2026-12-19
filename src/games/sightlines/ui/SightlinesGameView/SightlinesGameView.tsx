import { DEFINITION } from '@/games/sightlines/definition'
import { OPTIONS } from '@/games/sightlines/ui/SightlinesView/SightlinesView.constants'
import { puzzleWinShare } from '@/shared/game/share.functions'
import { todayIso } from '@/shared/lib/date.functions'
import { GameNotFound } from '@/shared/game/GameNotFound/GameNotFound'
import { RevealDialog } from '@/shared/game/RevealDialog/RevealDialog'
import { HowToPlay } from '@/shared/game/HowToPlay/HowToPlay'
import { formatDuration } from '@/shared/lib/format.functions'
import { ArrowLeftRight, Lightbulb, Undo2 } from 'lucide-react'
import { useState } from 'react'

import { usePuzzleGame } from '@/shared/game/puzzleGame.hooks'
import { GAME_ROUTE, SCREEN } from '@/shared/lib/route.constants'
import { navigate } from '@/shared/lib/route.hooks'
import { useStoredState } from '@/shared/storage/storage.hooks'
import { DOT, HINT_KIND } from '@/games/sightlines/engine/sightlines.constants'
import {
  encodeChanges,
  hintMessage,
  hintTargets,
  isSolved,
  newGame,
  paint,
  progressPercent,
  replay,
  tap,
  undo,
  withHint,
  sightlinesSizeLabel,
} from '@/games/sightlines/engine/sightlines.functions'
import { useSightlinesGames } from '@/games/sightlines/engine/sightlines.hooks'
import type {
  Dot,
  SightlinesGame,
} from '@/games/sightlines/engine/sightlines.types'
import { seenAll } from '@/games/sightlines/engine/sightlinesGrid.functions'
import {
  brokenCells,
  decodePuzzle,
} from '@/games/sightlines/engine/sightlinesPuzzle.functions'
import { decodeChanges } from '@/games/sightlines/engine/sightlines.functions'
import {
  DEFAULT_SETTINGS,
  INPUT_MODE,
  SETTINGS_KEY,
  TITLE,
} from '@/games/sightlines/engine/sightlinesSaves.constants'
import type { SightlinesSettings } from '@/games/sightlines/engine/sightlinesSaves.types'
import { WinDialog } from '@/shared/game/WinDialog/WinDialog'
import { MENU_ACCENT } from '@/shared/screens/MenuScreen/MenuScreen.constants'
import { Button } from '@/shared/ui/Button/Button'
import { BUTTON_SIZE } from '@/shared/ui/Button/Button.constants'
import { GameStatusBar } from '@/shared/game/GameStatusBar/GameStatusBar'
import { MoreMenu } from '@/shared/ui/MoreMenu/MoreMenu'
import { ScreenHeader } from '@/shared/ui/ScreenHeader/ScreenHeader'
import { SightlinesBoard } from '@/games/sightlines/ui/SightlinesBoard/SightlinesBoard'
import { SightlinesColourPicker } from '@/games/sightlines/ui/SightlinesColourPicker/SightlinesColourPicker'

const TUTORIAL = [
  {
    target: '[aria-label="Board"]',
    text: 'Tap a dot to cycle it: blue, red, empty. A number says how many blue dots it can see along its row and column; red dots block the view.',
  },
  {
    target: '[aria-label="Show a hint"]',
    text: 'Stuck? The bulb points at the next step and explains it.',
  },
  {
    target: '[aria-label="More"]',
    text: 'Restart, show the solution and settings live in this menu.',
  },
]
const TUTORIAL_PICK_COLOUR = [
  {
    ...TUTORIAL[0],
    text: 'Choose a colour under the board, then tap dots to paint them. A number says how many blue dots it can see along its row and column; red dots block the view.',
  },
  ...TUTORIAL.slice(1),
]

export function SightlinesGameView({ id }: { id: string }) {
  const saves = useSightlinesGames()
  const [settings, setSettings] = useStoredState<SightlinesSettings>({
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
    reveal,
  } = usePuzzleGame({
    saves,
    id,
    load: (saved): SightlinesGame =>
      replay({
        puzzle: decodePuzzle(saved.puzzle),
        changes: decodeChanges(saved.changes),
      }),
    isSolved,
  })
  const [hints, setHints] = useState(saved?.hints ?? 0)
  const [colour, setColour] = useState<Dot>(DOT.BLUE)

  if (!saved || !game) {
    return (
      <GameNotFound
        title={TITLE}
        back={[GAME_ROUTE.SIGHTLINES]}
        message="This puzzle could not be found."
      />
    )
  }

  function persist({
    next,
    hintCount,
  }: {
    next: SightlinesGame
    hintCount: number
  }) {
    save({ next, changes: encodeChanges(next.changes), hints: hintCount })
  }

  function move(change: (current: SightlinesGame) => SightlinesGame) {
    if (!game) {
      return
    }
    const next = change(game)
    setGame(next)
    if (next.changes !== game.changes) {
      persist({ next, hintCount: hints })
    }
  }

  function onDot(cell: number) {
    move((current) =>
      settings.inputMode === INPUT_MODE.PICK_COLOUR
        ? paint({ game: current, cell, colour })
        : tap({ game: current, cell }),
    )
  }

  function onHint() {
    if (!game || solved) {
      return
    }
    if (game.hint !== null) {
      setGame({ ...game, hint: null })
      return
    }
    const next = withHint(game)
    setGame(next)
    setHints(hints + 1)
    persist({ next, hintCount: hints + 1 })
  }

  function onReveal() {
    if (!game) {
      return
    }
    reveal({ ...game, grid: game.puzzle.solution, hint: null })
  }

  function onRestart() {
    if (!game || solved) {
      return
    }
    const next = newGame(game.puzzle)
    setGame(next)
    setHints(0)
    persist({ next, hintCount: 0 })
  }

  const hint = game.hint
  const hintLine =
    hint?.kind === HINT_KIND.NEXT ? new Set(hint.cells) : new Set<number>()

  return (
    <main className="mx-auto flex min-h-dvh max-w-3xl flex-col items-center gap-3 px-4 pb-6">
      <div className="w-full">
        <ScreenHeader
          title={OPTIONS.title(saved)}
          back={[GAME_ROUTE.SIGHTLINES]}
        >
          <Button
            size={BUTTON_SIZE.ICON}
            aria-label="Undo the last tap"
            disabled={game.changes.length === 0 || solved}
            onClick={() => move(undo)}
          >
            <Undo2 className="size-5" />
          </Button>
          <Button
            size={BUTTON_SIZE.ICON}
            aria-label={
              settings.inputMode === INPUT_MODE.PICK_COLOUR
                ? 'Pick a colour'
                : 'Tap to cycle'
            }
            aria-pressed={settings.inputMode === INPUT_MODE.PICK_COLOUR}
            className={
              settings.inputMode === INPUT_MODE.PICK_COLOUR
                ? 'bg-muted'
                : undefined
            }
            onClick={() =>
              setSettings((current) => ({
                ...current,
                inputMode:
                  current.inputMode === INPUT_MODE.PICK_COLOUR
                    ? INPUT_MODE.TAP_TO_CYCLE
                    : INPUT_MODE.PICK_COLOUR,
              }))
            }
          >
            <ArrowLeftRight className="size-5" />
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
              steps={
                settings.inputMode === INPUT_MODE.PICK_COLOUR
                  ? TUTORIAL_PICK_COLOUR
                  : TUTORIAL
              }
            >
              <p>
                Fill every dot blue or red.{' '}
                {settings.inputMode === INPUT_MODE.PICK_COLOUR
                  ? 'Choose a colour under the board, then tap dots to paint them.'
                  : 'Tap a dot to cycle it: blue, red, empty.'}
              </p>
              <p>
                {game.grid.hex
                  ? 'Blue dots can see other blue dots along the three lines through them, in all six directions.'
                  : 'Blue dots can see other blue dots in their own row and column.'}{' '}
                Red dots block the view.
              </p>
              <p>A number says how many blue dots that dot can see.</p>
              <p>Every blue dot must see at least one other.</p>
            </HowToPlay>
          )}
          <MoreMenu
            items={[
              { label: 'Restart this puzzle', onClick: onRestart },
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
                onClick: () =>
                  navigate([GAME_ROUTE.SIGHTLINES, SCREEN.SETTINGS]),
              },
            ]}
          />
        </ScreenHeader>
      </div>
      <GameStatusBar
        clock={clock}
        progressPercent={progressPercent(game)}
        showTimer={settings.showTimer}
        showProgress={settings.showProgress}
      />
      <SightlinesBoard
        size={game.grid.size}
        dots={game.grid.dots}
        hex={game.grid.hex}
        numbers={game.puzzle.numbers}
        walls={game.puzzle.walls}
        seen={
          settings.showSeen
            ? new Map(
                [...game.puzzle.numbers.keys()].map((cell) => [
                  cell,
                  seenAll({ grid: game.grid, cell }),
                ]),
              )
            : null
        }
        broken={
          settings.markBrokenRules
            ? brokenCells({ puzzle: game.puzzle, grid: game.grid })
            : new Set()
        }
        hintLine={hintLine}
        hintTargets={hintTargets(hint)}
        onDot={onDot}
      />
      {settings.inputMode === INPUT_MODE.PICK_COLOUR && (
        <SightlinesColourPicker colour={colour} onColour={setColour} />
      )}
      {hint && (
        <p className="text-center" role="status">
          {hintMessage(hint)}
        </p>
      )}
      <RevealDialog
        open={revealing}
        onClose={() => setRevealing(false)}
        onReveal={onReveal}
      />
      <WinDialog
        open={result !== null}
        title="Solved!"
        accent={MENU_ACCENT.SIGHTLINES}
        route={GAME_ROUTE.SIGHTLINES}
        share={puzzleWinShare({
          name: DEFINITION.name,
          games: saves.games,
          options: OPTIONS,
          puzzleId: saved.puzzleId,
          dayOf: (ms) => todayIso(new Date(ms)),
        })}
        newLabel={sightlinesSizeLabel(saved.size)}
        onNew={() => saves.startRandom(saved.size)}
        newBest={result?.newBest ?? false}
        stats={[
          { label: 'Time', value: formatDuration(elapsedMs()) },
          ...(hints > 0 ? [{ label: 'Hints', value: hints }] : []),
        ]}
        onClose={() => setResult(null)}
        actions={
          <Button onClick={() => navigate([GAME_ROUTE.SIGHTLINES])}>
            Home
          </Button>
        }
      />
    </main>
  )
}
