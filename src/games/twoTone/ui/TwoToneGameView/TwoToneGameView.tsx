import { DEFINITION } from '@/games/twoTone/definition'
import { OPTIONS } from '@/games/twoTone/ui/TwoToneView/TwoToneView.constants'
import { puzzleWinShare } from '@/shared/game/share.functions'
import { todayIso } from '@/shared/lib/date.functions'
import { GameNotFound } from '@/shared/game/GameNotFound/GameNotFound'
import { RevealDialog } from '@/shared/game/RevealDialog/RevealDialog'
import { HowToPlay } from '@/shared/game/HowToPlay/HowToPlay'
import { formatDuration } from '@/shared/lib/format.functions'
import { ArrowLeftRight, Lightbulb, Undo2, CircleDot } from 'lucide-react'
import { useState } from 'react'

import { usePuzzleGame } from '@/shared/game/puzzleGame.hooks'
import { twoToneSizeLabel } from '@/games/twoTone/engine/twoTone.functions'
import { GAME_ROUTE, SCREEN } from '@/shared/lib/route.constants'
import { navigate } from '@/shared/lib/route.hooks'
import { useStoredState } from '@/shared/storage/storage.hooks'
import { HINT_KIND, TILE } from '@/games/twoTone/engine/twoTone.constants'
import {
  encodeChanges,
  gameBrokenCells,
  hintMessage,
  hintTargets,
  hintTwin,
  isSolved,
  mistakeCheckOf,
  newGame,
  paint,
  progressPercent,
  replay,
  settledMistakes,
  tap,
  undo,
  withHint,
} from '@/games/twoTone/engine/twoTone.functions'
import { useTwoToneGames } from '@/games/twoTone/engine/twoTone.hooks'
import type { Tile, TwoToneGame } from '@/games/twoTone/engine/twoTone.types'
import { decodePuzzle } from '@/games/twoTone/engine/twoToneGenerator.functions'
import { decodeChanges } from '@/games/twoTone/engine/twoTone.functions'
import {
  DEFAULT_SETTINGS,
  INPUT_MODE,
  MISTAKE_CHECK,
  SETTINGS_KEY,
  TITLE,
} from '@/games/twoTone/engine/twoToneSaves.constants'
import type { TwoToneSettings } from '@/games/twoTone/engine/twoToneSaves.types'
import { WinDialog } from '@/shared/game/WinDialog/WinDialog'
import { MENU_ACCENT } from '@/shared/screens/MenuScreen/MenuScreen.constants'
import { Button } from '@/shared/ui/Button/Button'
import { BUTTON_SIZE } from '@/shared/ui/Button/Button.constants'
import { GameStatusBar } from '@/shared/game/GameStatusBar/GameStatusBar'
import { MoreMenu } from '@/shared/ui/MoreMenu/MoreMenu'
import { ScreenHeader } from '@/shared/ui/ScreenHeader/ScreenHeader'
import { TwoToneBoard } from '@/games/twoTone/ui/TwoToneBoard/TwoToneBoard'
import { TwoToneColourPicker } from '@/games/twoTone/ui/TwoToneColourPicker/TwoToneColourPicker'

const TUTORIAL = [
  {
    target: '[aria-label="Board"]',
    text: 'Tap a tile to cycle it: red, blue, empty. No three of a colour in a line, and every row and column is half red, half blue.',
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
    text: 'Choose a colour under the board, then tap tiles to paint them. No three of a colour in a line, and every row and column is half red, half blue.',
  },
  ...TUTORIAL.slice(1),
]
const TUTORIAL_HEX = [
  {
    ...TUTORIAL[0],
    text: 'Tap a tile to cycle it: red, blue, yellow, empty. No three of a colour in a line, and every line shares its tiles as evenly as it can between the three colours.',
  },
  ...TUTORIAL.slice(1),
]
const TUTORIAL_HEX_PICK_COLOUR = [
  {
    ...TUTORIAL[0],
    text: 'Choose a colour under the board, then tap tiles to paint them. No three of a colour in a line, and every line shares its tiles as evenly as it can between the three colours.',
  },
  ...TUTORIAL.slice(1),
]

export function TwoToneGameView({ id }: { id: string }) {
  const saves = useTwoToneGames()
  const [settings, setSettings] = useStoredState<TwoToneSettings>({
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
    load: (saved): TwoToneGame =>
      replay({
        puzzle: decodePuzzle(saved.puzzle),
        changes: decodeChanges(saved.changes),
      }),
    isSolved,
  })
  const [hints, setHints] = useState(saved?.hints ?? 0)
  const [colour, setColour] = useState<Tile>(TILE.RED)
  const [showGivens, setShowGivens] = useState(false)

  if (!saved || !game) {
    return (
      <GameNotFound
        title={TITLE}
        back={[GAME_ROUTE.TWO_TONE]}
        message="This puzzle could not be found."
      />
    )
  }

  function persist({
    next,
    hintCount,
  }: {
    next: TwoToneGame
    hintCount: number
  }) {
    save({ next, changes: encodeChanges(next.changes), hints: hintCount })
  }

  function move(change: (current: TwoToneGame) => TwoToneGame) {
    if (!game) {
      return
    }
    const next = change(game)
    setGame(next)
    if (next.changes !== game.changes) {
      persist({ next, hintCount: hints })
    }
  }

  function onTile(cell: number) {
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
  const mistakes = settings.checkLastMove ? settledMistakes(game) : []
  const message =
    hint ??
    (mistakes.length > 0
      ? { kind: HINT_KIND.MISTAKE, cells: mistakes, deduction: null }
      : null)
  const hintLine =
    hint?.kind === HINT_KIND.NEXT ? new Set(hint.cells) : new Set<number>()

  return (
    <main className="mx-auto flex min-h-dvh max-w-3xl flex-col items-center gap-3 px-4 pb-6">
      <div className="w-full">
        <ScreenHeader title={OPTIONS.title(saved)} back={[GAME_ROUTE.TWO_TONE]}>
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
              showGivens ? 'Hide the starting tiles' : 'Show the starting tiles'
            }
            className={showGivens ? 'bg-muted' : undefined}
            onClick={() => setShowGivens(!showGivens)}
          >
            <CircleDot className="size-5" />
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
                  ? game.grid.hex
                    ? TUTORIAL_HEX_PICK_COLOUR
                    : TUTORIAL_PICK_COLOUR
                  : game.grid.hex
                    ? TUTORIAL_HEX
                    : TUTORIAL
              }
            >
              <p>
                {game.grid.hex
                  ? 'Fill every tile red, blue or yellow.'
                  : 'Fill every tile red or blue.'}{' '}
                {settings.inputMode === INPUT_MODE.PICK_COLOUR
                  ? 'Choose a colour under the board, then tap tiles to paint them.'
                  : game.grid.hex
                    ? 'Tap a tile to cycle it: red, blue, yellow, empty.'
                    : 'Tap a tile to cycle it: red, blue, empty.'}
              </p>
              {game.grid.hex ? (
                <>
                  <p>
                    No three tiles of the same colour next to each other along a
                    line, in any of the three directions.
                  </p>
                  <p>
                    Every line shares its tiles as evenly as it can between the
                    three colours.
                  </p>
                </>
              ) : (
                <>
                  <p>
                    No three tiles of the same colour next to each other in a
                    row or column.
                  </p>
                  <p>Every row and column has as many red tiles as blue.</p>
                  <p>
                    No two rows are the same, and no two columns are the same.
                  </p>
                </>
              )}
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
                onClick: () => navigate([GAME_ROUTE.TWO_TONE, SCREEN.SETTINGS]),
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
      <TwoToneBoard
        size={game.puzzle.givens.size}
        tiles={game.grid.tiles}
        hex={game.grid.hex}
        givens={game.puzzle.givens.tiles}
        showGivens={showGivens}
        broken={
          mistakeCheckOf(settings) === MISTAKE_CHECK.BROKEN_RULES
            ? gameBrokenCells(game)
            : new Set()
        }
        wrong={new Set(mistakes)}
        hintLine={hintLine}
        hintTargets={hintTargets(hint)}
        hintTwin={hintTwin({ game, hint })}
        onTile={onTile}
      />
      {settings.inputMode === INPUT_MODE.PICK_COLOUR && (
        <TwoToneColourPicker
          colour={colour}
          hex={game.grid.hex}
          onColour={setColour}
        />
      )}
      {message && (
        <p className="text-center" role="status">
          {hintMessage(message)}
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
        accent={MENU_ACCENT.TWO_TONE}
        route={GAME_ROUTE.TWO_TONE}
        share={puzzleWinShare({
          name: DEFINITION.name,
          games: saves.games,
          options: OPTIONS,
          puzzleId: saved.puzzleId,
          dayOf: (ms) => todayIso(new Date(ms)),
        })}
        newLabel={twoToneSizeLabel(saved.size)}
        onNew={() => saves.startRandom(saved.size)}
        newBest={result?.newBest ?? false}
        stats={[
          { label: 'Time', value: formatDuration(elapsedMs()) },
          ...(hints > 0 ? [{ label: 'Hints', value: hints }] : []),
        ]}
        onClose={() => setResult(null)}
        actions={
          <Button onClick={() => navigate([GAME_ROUTE.TWO_TONE])}>Home</Button>
        }
      />
    </main>
  )
}
