import { DEFINITION } from '@/games/chess/definition'
import { OPTIONS } from '@/games/chess/ui/ChessView/ChessView.constants'
import { puzzleWinShare } from '@/shared/game/share.functions'
import { todayIso } from '@/shared/lib/date.functions'
import { ElapsedTime } from '@/shared/game/ElapsedTime/ElapsedTime'
import { GameNotFound } from '@/shared/game/GameNotFound/GameNotFound'
import { RevealDialog } from '@/shared/game/RevealDialog/RevealDialog'
import { CustomiseHelpers } from '@/shared/screens/CustomiseHelpers/CustomiseHelpers'
import { HowToPlay } from '@/shared/game/HowToPlay/HowToPlay'
import { Lightbulb, Undo2 } from 'lucide-react'
import { useRef, useState } from 'react'

import { formatDuration } from '@/shared/lib/format.functions'
import { usePuzzleGame } from '@/shared/game/puzzleGame.hooks'
import { GAME_ROUTE, SCREEN } from '@/shared/lib/route.constants'
import { navigate, replaceRoute } from '@/shared/lib/route.hooks'
import {
  decodeMoves,
  decodePuzzle,
  encodeMoves,
  isPromotion,
  isSolved,
  lastMoveOf,
  newGame,
  play,
  playerSide,
  positionOf,
  restart,
  revealSolution,
  tapSquare,
  targetsOf,
  uciOf,
  undo,
  withHint,
  withoutReply,
} from '@/games/chess/engine/chess.functions'
import { useChessGames } from '@/games/chess/engine/chess.hooks'
import type { ChessGame } from '@/games/chess/engine/chess.types'
import {
  DEFAULT_SETTINGS,
  SETTINGS_KEY,
  TITLE,
} from '@/games/chess/engine/chessSaves.constants'
import { chessTitle, levelOf } from '@/games/chess/engine/chessSaves.functions'
import type { ChessSettings } from '@/games/chess/engine/chessSaves.types'
import { useStoredState } from '@/shared/storage/storage.hooks'
import { WinDialog } from '@/shared/game/WinDialog/WinDialog'
import { MENU_ACCENT } from '@/shared/screens/MenuScreen/MenuScreen.constants'
import { Button } from '@/shared/ui/Button/Button'
import { BUTTON_SIZE } from '@/shared/ui/Button/Button.constants'
import { MoreMenu } from '@/shared/ui/MoreMenu/MoreMenu'
import { ScreenHeader } from '@/shared/ui/ScreenHeader/ScreenHeader'
import { ChessBoard } from '@/games/chess/ui/ChessBoard/ChessBoard'
import { ChessPromotion } from '@/games/chess/ui/ChessPromotion/ChessPromotion'
import { chessStatus } from '@/games/chess/ui/ChessGameView/ChessGameView.functions'
import { LEVEL_LABEL } from '@/games/chess/engine/chess.constants'

const REPLY_DELAY_MS = 450

const TUTORIAL = [
  {
    target: '[aria-label="Board"]',
    text: 'Tap one of your pieces, then the square to move it to. Find the best move each turn.',
  },
  {
    target: '[aria-label="Show a hint"]',
    text: 'Stuck? The bulb shows the piece to move, then where it goes.',
  },
  {
    target: '[aria-label="More"]',
    text: 'Restart, show the solution and settings live in this menu.',
  },
]

export function ChessGameView({ id }: { id: string }) {
  const saves = useChessGames()
  const [settings] = useStoredState<ChessSettings>({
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
    load: (saved): ChessGame =>
      newGame({
        puzzle: decodePuzzle(saved.puzzle),
        moves: decodeMoves(saved.changes),
      }),
    isSolved,
  })
  const [hints, setHints] = useState(saved?.hints ?? 0)
  const [mistakes, setMistakes] = useState(saved?.mistakes ?? 0)
  const [selected, setSelected] = useState<number | null>(null)
  const [promoting, setPromoting] = useState<{
    from: number
    to: number
  } | null>(null)
  const [shown, setShown] = useState<ChessGame | null>(null)
  const replyTimer = useRef<number | null>(null)

  if (!saved || !game) {
    return (
      <GameNotFound
        title={TITLE}
        back={[GAME_ROUTE.CHESS]}
        message="This puzzle could not be found."
      />
    )
  }

  const board = shown ?? game
  const side = playerSide(game.puzzle)

  function settle(next: ChessGame) {
    if (replyTimer.current !== null) {
      window.clearTimeout(replyTimer.current)
      replyTimer.current = null
    }
    setShown(null)
    setGame(next)
  }

  function onMove(move: string) {
    if (!game) {
      return
    }
    const next = play({ game, move })
    setSelected(null)
    if (next.wrong !== null) {
      settle(next)
      setMistakes(mistakes + 1)
      save({
        next: game,
        changes: encodeMoves(game.moves),
        hints,
        mistakes: mistakes + 1,
      })
      return
    }
    settle(next)
    const held = withoutReply(next)
    if (held !== next) {
      setShown(held)
      replyTimer.current = window.setTimeout(() => {
        replyTimer.current = null
        setShown(null)
      }, REPLY_DELAY_MS)
    }
    save({ next, changes: encodeMoves(next.moves), hints, mistakes })
  }

  function onSquare(square: number) {
    if (!game || shown !== null) {
      return
    }
    const tap = tapSquare({ game, selected, square })
    if (game.wrong !== null || game.hint !== null) {
      setGame({
        ...game,
        wrong: null,
        hint: tap.move === null ? game.hint : null,
      })
    }
    setSelected(tap.selected)
    if (tap.move === null) {
      return
    }
    if (isPromotion({ game, ...tap.move })) {
      setPromoting(tap.move)
      return
    }
    onMove(uciOf(tap.move))
  }

  function change(next: ChessGame) {
    setSelected(null)
    settle(next)
    save({ next, changes: encodeMoves(next.moves), hints, mistakes })
  }

  function onHint() {
    if (!game || solved) {
      return
    }
    settle(withHint(game))
    setSelected(null)
    setHints(hints + 1)
    save({
      next: game,
      changes: encodeMoves(game.moves),
      hints: hints + 1,
      mistakes,
    })
  }

  function onReveal() {
    if (!game) {
      return
    }
    setSelected(null)
    settle(game)
    reveal(revealSolution(game))
  }

  const status = chessStatus({ game: board, settling: shown !== null })

  return (
    <main className="mx-auto flex min-h-dvh max-w-3xl flex-col items-center gap-3 px-4 pb-6">
      <div className="w-full">
        <ScreenHeader
          title={chessTitle(saved)}
          subtitle={[
            `Rated ${game.puzzle.rating}`,
            settings.showTimer ? <ElapsedTime clock={clock} /> : null,
          ]}
          back={[GAME_ROUTE.CHESS]}
        >
          <Button
            size={BUTTON_SIZE.ICON}
            aria-label="Undo the last move"
            disabled={game.moves.length === 0 || solved || shown !== null}
            onClick={() => change(undo(game))}
          >
            <Undo2 className="size-5" />
          </Button>
          {settings.showHints && (
            <Button
              size={BUTTON_SIZE.ICON}
              aria-label="Show a hint"
              disabled={solved || shown !== null || game.hint?.to != null}
              onClick={onHint}
            >
              <Lightbulb className="size-5" />
            </Button>
          )}
          {settings.showTutorial && (
            <HowToPlay steps={TUTORIAL}>
              <p>
                Each puzzle is a position from a real game. Your opponent has
                just moved: find the best reply.
              </p>
              <p>
                Tap a piece, then the square to move it to. When you find the
                right move, your opponent answers, until the line is done.
              </p>
              <p>
                A wrong move is taken back and counted as a mistake. Any move
                that gives checkmate solves the puzzle.
              </p>
            </HowToPlay>
          )}
          <MoreMenu
            items={[
              {
                label: 'Restart this puzzle',
                onClick: () => !solved && change(restart(game)),
              },
              {
                label: 'New puzzle',
                onClick: () => saves.startRandom(levelOf(saved)),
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
                onClick: () => navigate([GAME_ROUTE.CHESS, SCREEN.SETTINGS]),
              },
            ]}
          />
        </ScreenHeader>
      </div>
      <p
        aria-live="polite"
        data-testid="chess-status"
        className="flex items-center gap-2 text-base font-medium"
      >
        <span
          aria-hidden
          className={
            side === 'w'
              ? 'size-3.5 rounded-full border border-foreground/40 bg-white'
              : 'size-3.5 rounded-full border border-foreground/40 bg-black'
          }
        />
        {status}
      </p>
      <ChessBoard
        position={positionOf(board)}
        orientation={side}
        selected={selected}
        targets={targetsOf({ game: board, from: selected })}
        lastMove={lastMoveOf(board)}
        wrong={board.wrong}
        hint={board.hint}
        showCoordinates={settings.showCoordinates}
        disabled={solved}
        onSquare={onSquare}
      />
      <ChessPromotion
        side={side}
        open={promoting !== null}
        onClose={() => setPromoting(null)}
        onChoose={(promotion) => {
          if (promoting !== null) {
            setPromoting(null)
            onMove(uciOf({ ...promoting, promotion }))
          }
        }}
      />
      <RevealDialog
        open={revealing}
        onClose={() => setRevealing(false)}
        onReveal={onReveal}
      />
      <WinDialog
        open={result !== null}
        title="Solved!"
        accent={MENU_ACCENT.CHESS}
        route={GAME_ROUTE.CHESS}
        share={puzzleWinShare({
          name: DEFINITION.name,
          games: saves.games,
          options: OPTIONS,
          puzzleId: saved.puzzleId,
          dayOf: (ms) => todayIso(new Date(ms)),
        })}
        newLabel={LEVEL_LABEL[levelOf(saved)]}
        onNew={() => {
          replaceRoute([GAME_ROUTE.CHESS])
          saves.startRandom(levelOf(saved))
        }}
        newBest={result?.newBest ?? false}
        stats={[
          {
            label: 'Mistakes',
            value: mistakes === 0 ? 'None, first try!' : mistakes,
          },
          { label: 'Time', value: formatDuration(elapsedMs()) },
          ...(hints > 0 ? [{ label: 'Hints', value: hints }] : []),
        ]}
        onClose={() => setResult(null)}
        actions={
          <Button onClick={() => replaceRoute([GAME_ROUTE.CHESS])}>Home</Button>
        }
      />
      <CustomiseHelpers route={GAME_ROUTE.CHESS} />
    </main>
  )
}
