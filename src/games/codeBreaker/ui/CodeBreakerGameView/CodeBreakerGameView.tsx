import { Lightbulb } from 'lucide-react'
import { useState } from 'react'

import { DEFINITION } from '@/games/codeBreaker/definition'
import {
  LEVEL_LABEL,
  MAX_GUESSES,
} from '@/games/codeBreaker/engine/codeBreaker.constants'
import {
  clearPeg,
  decodeProgress,
  decodePuzzle,
  encodeProgress,
  guessLimit,
  isLost,
  isSolved,
  newGame,
  placePeg,
  replay,
  submit,
  withHint,
} from '@/games/codeBreaker/engine/codeBreaker.functions'
import { useCodeBreakerGames } from '@/games/codeBreaker/engine/codeBreaker.hooks'
import type { CodeBreakerGame } from '@/games/codeBreaker/engine/codeBreaker.types'
import {
  DEFAULT_SETTINGS,
  SETTINGS_KEY,
  TITLE,
} from '@/games/codeBreaker/engine/codeBreakerSaves.constants'
import {
  codeBreakerDailiesShare,
  levelOf,
} from '@/games/codeBreaker/engine/codeBreakerSaves.functions'
import type { CodeBreakerSettings } from '@/games/codeBreaker/engine/codeBreakerSaves.types'
import { CodeBreakerAnswer } from '@/games/codeBreaker/ui/CodeBreakerAnswer/CodeBreakerAnswer'
import { CodeBreakerBoard } from '@/games/codeBreaker/ui/CodeBreakerBoard/CodeBreakerBoard'
import { CodeBreakerPalette } from '@/games/codeBreaker/ui/CodeBreakerPalette/CodeBreakerPalette'
import { OPTIONS } from '@/games/codeBreaker/ui/CodeBreakerView/CodeBreakerView.constants'
import { GameNotFound } from '@/shared/game/GameNotFound/GameNotFound'
import { GameStatusBar } from '@/shared/game/GameStatusBar/GameStatusBar'
import { HowToPlay } from '@/shared/game/HowToPlay/HowToPlay'
import { RevealDialog } from '@/shared/game/RevealDialog/RevealDialog'
import { WinDialog } from '@/shared/game/WinDialog/WinDialog'
import { usePuzzleGame } from '@/shared/game/puzzleGame.hooks'
import { PUZZLE_STATUS } from '@/shared/game/puzzleSaves.constants'
import { dailyDate, lossesBefore } from '@/shared/game/puzzleSaves.functions'
import { formatDuration } from '@/shared/lib/format.functions'
import { GAME_ROUTE, SCREEN } from '@/shared/lib/route.constants'
import { navigate } from '@/shared/lib/route.hooks'
import { CustomiseHelpers } from '@/shared/screens/CustomiseHelpers/CustomiseHelpers'
import { MENU_ACCENT } from '@/shared/screens/MenuScreen/MenuScreen.constants'
import { useStoredState } from '@/shared/storage/storage.hooks'
import { Button } from '@/shared/ui/Button/Button'
import {
  BUTTON_SIZE,
  BUTTON_VARIANT,
} from '@/shared/ui/Button/Button.constants'
import { MoreMenu } from '@/shared/ui/MoreMenu/MoreMenu'
import { ScreenHeader } from '@/shared/ui/ScreenHeader/ScreenHeader'

const TUTORIAL = [
  {
    target: '[aria-label="Colours"]',
    text: 'Tap an empty slot to choose where the next colour goes. Tap a filled peg to remove it.',
  },
  {
    target: '[aria-label="Board"]',
    text: 'After each guess, a solid dot means a peg is the right colour in the right place, and a hollow dot means a right colour in the wrong place.',
  },
  {
    target: '[aria-label="More"]',
    text: 'Restart, a new code and settings live in this menu.',
  },
]

export function CodeBreakerGameView({ id }: { id: string }) {
  const saves = useCodeBreakerGames()
  const [settings] = useStoredState<CodeBreakerSettings>({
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
    lost,
    elapsedMs,
    clock,
    save,
    reveal,
  } = usePuzzleGame({
    saves,
    id,
    load: (saved): CodeBreakerGame =>
      replay({
        puzzle: decodePuzzle(saved.puzzle),
        ...decodeProgress(saved.changes),
        extraGuesses: lossesBefore({ games: saves.games, game: saved }),
      }),
    isSolved,
    isLost,
  })
  const [selectedSlot, setSelectedSlot] = useState<number>()
  const [codeShown, setCodeShown] = useState(false)
  const [pendingColour, setPendingColour] = useState<number>()
  const [hints, setHints] = useState(saved?.hints ?? 0)

  if (!saved || !game) {
    return (
      <GameNotFound
        title={TITLE}
        back={[GAME_ROUTE.CODE_BREAKER]}
        message="This code could not be found."
      />
    )
  }

  const date = dailyDate(saved.puzzleId)
  const level = levelOf(saved)
  const shown = saved.status === PUZZLE_STATUS.REVEALED
  const over = solved || lost || shown
  const selectedColour = settings.colourFirst ? pendingColour : undefined

  function persist({
    next,
    hintCount,
  }: {
    next: CodeBreakerGame
    hintCount: number
  }) {
    save({ next, changes: encodeProgress(next), hints: hintCount })
  }

  function update(next: CodeBreakerGame) {
    setGame(next)
    if (game !== null && next.guesses !== game.guesses) {
      persist({ next, hintCount: hints })
    }
  }

  function onHint() {
    if (!game || over) {
      return
    }
    const next = withHint(game)
    if (next === game) {
      return
    }
    setSelectedSlot(undefined)
    setGame(next)
    setHints(hints + 1)
    persist({ next, hintCount: hints + 1 })
  }

  function onRestart() {
    if (!game || over) {
      return
    }
    const next = { ...newGame(game.puzzle), extraGuesses: game.extraGuesses }
    setSelectedSlot(undefined)
    setPendingColour(undefined)
    setGame(next)
    setHints(0)
    persist({ next, hintCount: 0 })
  }

  const left = guessLimit(game) - game.guesses.length

  return (
    <main className="mx-auto flex min-h-dvh max-w-3xl flex-col items-center gap-3 px-4 pb-6">
      <div className="w-full">
        <ScreenHeader
          title={OPTIONS.title(saved)}
          back={[GAME_ROUTE.CODE_BREAKER]}
        >
          {settings.showHints && (
            <Button
              size={BUTTON_SIZE.ICON}
              aria-label="Show a hint"
              disabled={over}
              onClick={onHint}
            >
              <Lightbulb className="size-5" />
            </Button>
          )}
          {settings.showTutorial && (
            <HowToPlay steps={TUTORIAL}>
              <p>
                Find the hidden code of {game.puzzle.pegs} coloured pegs in{' '}
                {MAX_GUESSES} guesses.
              </p>
              <p>
                After each guess, a solid dot means a peg is the right colour in
                the right place. A hollow dot means a colour is in the code, but
                somewhere else.
              </p>
              <p>
                {game.puzzle.repeats
                  ? 'A colour can appear more than once in the code.'
                  : 'Every colour in the code is different.'}
              </p>
            </HowToPlay>
          )}
          <MoreMenu
            items={[
              ...(over
                ? []
                : [{ label: 'Restart this code', onClick: onRestart }]),
              { label: 'New code', onClick: () => saves.startRandom(level) },
              ...(settings.allowReveal && !over
                ? [
                    {
                      label: 'Show the code',
                      onClick: () => setRevealing(true),
                    },
                  ]
                : []),
              {
                label: 'Settings',
                onClick: () =>
                  navigate([GAME_ROUTE.CODE_BREAKER, SCREEN.SETTINGS]),
              },
            ]}
          />
        </ScreenHeader>
      </div>
      <GameStatusBar
        clock={clock}
        progressPercent={null}
        showTimer={settings.showTimer}
        showProgress={false}
      />
      <p className="text-sm text-muted-foreground" aria-label="Guesses left">
        {over
          ? LEVEL_LABEL[level]
          : `${left} ${left === 1 ? 'guess' : 'guesses'} left`}
      </p>
      <CodeBreakerBoard
        game={game}
        over={over}
        showNumbers={settings.showColourNumbers}
        selectedSlot={selectedSlot}
        onSlot={(slot) => {
          if (game.draft[slot] === null) {
            if (selectedColour === undefined) {
              setSelectedSlot(slot)
            } else {
              update(placePeg({ game, colour: selectedColour, slot }))
            }
          } else {
            setSelectedSlot(undefined)
            update(clearPeg({ game, slot }))
          }
        }}
      />
      {!over && (
        <>
          <CodeBreakerPalette
            colours={game.puzzle.colours}
            showNumbers={settings.showColourNumbers}
            disabled={!settings.colourFirst && !game.draft.includes(null)}
            selectedColour={selectedColour}
            onColour={(colour) => {
              if (settings.colourFirst && selectedSlot === undefined) {
                setPendingColour(colour === selectedColour ? undefined : colour)
                return
              }
              update(placePeg({ game, colour, slot: selectedSlot }))
              setSelectedSlot(undefined)
            }}
          />
          <Button
            disabled={game.draft.includes(null)}
            onClick={() => update(submit(game))}
          >
            Check
          </Button>
        </>
      )}
      {lost && date !== null && !codeShown && (
        <section
          aria-label="Out of guesses"
          className="flex flex-col items-center gap-3 rounded-xl p-4 ring-1 ring-border"
        >
          <p role="status" className="font-semibold">
            Out of guesses
          </p>
          <div className="flex flex-wrap justify-center gap-2">
            <Button
              onClick={() =>
                saves.retryAndOpen({ from: saved, changes: saved.changes })
              }
            >
              Try again
            </Button>
            <Button
              variant={BUTTON_VARIANT.OUTLINE}
              onClick={() => setCodeShown(true)}
            >
              Show the code
            </Button>
          </div>
        </section>
      )}
      {((lost && (date === null || codeShown)) || shown) && (
        <CodeBreakerAnswer
          title={lost ? 'Out of guesses' : 'The code'}
          code={game.puzzle.code}
          showNumbers={settings.showColourNumbers}
        >
          <Button onClick={() => saves.startRandom(level)}>New code</Button>
          <Button onClick={() => navigate([GAME_ROUTE.CODE_BREAKER])}>
            Home
          </Button>
        </CodeBreakerAnswer>
      )}
      <RevealDialog
        open={revealing}
        onClose={() => setRevealing(false)}
        onReveal={() => reveal(game)}
      />
      <WinDialog
        open={result !== null}
        title="Cracked it!"
        accent={MENU_ACCENT.CODE_BREAKER}
        route={GAME_ROUTE.CODE_BREAKER}
        share={
          date === null
            ? undefined
            : codeBreakerDailiesShare({
                name: DEFINITION.name,
                games: saves.games,
                date,
              })
        }
        newLabel={LEVEL_LABEL[level]}
        onNew={() => saves.startRandom(level)}
        newBest={result?.newBest ?? false}
        stats={[
          { label: 'Guesses', value: game.guesses.length },
          { label: 'Time', value: formatDuration(elapsedMs()) },
          ...(hints > 0 ? [{ label: 'Hints', value: hints }] : []),
        ]}
        onClose={() => setResult(null)}
        actions={
          <Button onClick={() => navigate([GAME_ROUTE.CODE_BREAKER])}>
            Home
          </Button>
        }
      />
      <CustomiseHelpers route={GAME_ROUTE.CODE_BREAKER} />
    </main>
  )
}
