import { Flag, Lightbulb, Undo2, ZoomIn, ZoomOut } from 'lucide-react'
import { useState } from 'react'

import { DEFINITION } from '@/games/mines/definition'
import { LEVEL, LEVEL_LABEL } from '@/games/mines/engine/mines.constants'
import {
  decodeMoves,
  encodeMoves,
  flag,
  flagsLeft,
  flagTargets,
  hintMessage,
  isLost,
  isSolved,
  newGame,
  open,
  progressPercent,
  replay,
  retry,
  undo,
  withHint,
} from '@/games/mines/engine/mines.functions'
import { NO_NOTES, toggleNote } from '@/games/mines/engine/minesNotes.functions'
import { useMinesGames } from '@/games/mines/engine/mines.hooks'
import type { MinesGame } from '@/games/mines/engine/mines.types'
import { decodeBoard } from '@/games/mines/engine/minesBoard.functions'
import {
  DEFAULT_SETTINGS,
  SETTINGS_KEY,
  TITLE,
} from '@/games/mines/engine/minesSaves.constants'
import {
  levelOf,
  minesDailiesShare,
} from '@/games/mines/engine/minesSaves.functions'
import type { MinesSettings } from '@/games/mines/engine/minesSaves.types'
import { MinesBoard } from '@/games/mines/ui/MinesBoard/MinesBoard'
import { MinesNotesBar } from '@/games/mines/ui/MinesNotesBar/MinesNotesBar'
import { MinesNotesLayer } from '@/games/mines/ui/MinesNotesLayer/MinesNotesLayer'
import { useBoardPinch } from '@/games/mines/ui/MinesGameView/MinesGameView.hooks'
import { OPTIONS } from '@/games/mines/ui/MinesView/MinesView.constants'
import { useMinesText } from '@/shared/game/alternativeNames.hooks'
import { GameNotFound } from '@/shared/game/GameNotFound/GameNotFound'
import { GameStatusBar } from '@/shared/game/GameStatusBar/GameStatusBar'
import { HowToPlay } from '@/shared/game/HowToPlay/HowToPlay'
import { RevealDialog } from '@/shared/game/RevealDialog/RevealDialog'
import { WinDialog } from '@/shared/game/WinDialog/WinDialog'
import { usePuzzleGame } from '@/shared/game/puzzleGame.hooks'
import { PUZZLE_STATUS } from '@/shared/game/puzzleSaves.constants'
import { dailyDate } from '@/shared/game/puzzleSaves.functions'
import { formatDuration } from '@/shared/lib/format.functions'
import { GAME_ROUTE, SCREEN } from '@/shared/lib/route.constants'
import { navigate } from '@/shared/lib/route.hooks'
import { cn } from '@/shared/lib/utils.functions'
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
    target: '[aria-label="Board"]',
    text: 'Tap a cell to open it. Each number counts the mines in the eight cells around it. Long press or right click to flag a mine, or tap a number and then a square next to it.',
  },
  {
    target: '[aria-label="Flag mode"]',
    text: 'Or turn on flag mode, and taps place flags instead.',
  },
  {
    target: '[aria-label="More"]',
    text: 'Restart, a new board and settings live in this menu.',
  },
]

export function MinesGameView({ id }: { id: string }) {
  const minesText = useMinesText()
  const saves = useMinesGames()
  const [settings] = useStoredState<MinesSettings>({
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
    load: (saved): MinesGame =>
      replay({
        board: decodeBoard(saved.puzzle),
        moves: decodeMoves(saved.changes),
      }),
    isSolved,
    isLost,
  })
  const [hints, setHints] = useState(saved?.hints ?? 0)
  const [flagMode, setFlagMode] = useState(false)
  const [flagFrom, setFlagFrom] = useState<number | null>(null)
  const [zoomed, setZoomed] = useState(false)
  const [mineShown, setMineShown] = useState(false)
  const [noting, setNoting] = useState(false)
  const [noteColour, setNoteColour] = useState(0)
  const [notes, setNotes] = useState(NO_NOTES)

  const canZoom = !!saved && levelOf(saved) !== LEVEL.EASY
  const { boardArea, resetPinch, suppressCellAction } = useBoardPinch({
    enabled: canZoom,
    onZoom: setZoomed,
  })

  if (!saved || !game) {
    return (
      <GameNotFound
        title={TITLE}
        back={[GAME_ROUTE.MINES]}
        message="This board could not be found."
      />
    )
  }

  const level = levelOf(saved)
  const shown = saved.status === PUZZLE_STATUS.REVEALED
  const over = solved || lost || shown

  function persist({
    next,
    hintCount,
  }: {
    next: MinesGame
    hintCount: number
  }) {
    save({ next, changes: encodeMoves(next.moves), hints: hintCount })
  }

  function move(change: (current: MinesGame) => MinesGame) {
    if (!game || over) {
      return
    }
    const next = change(game)
    setGame(next)
    if (next.moves !== game.moves) {
      persist({ next, hintCount: hints })
    }
  }

  const notesOn = settings.notes && noting

  function onNote(cell: number) {
    if (game) {
      setNotes(toggleNote({ notes, game, colour: noteColour, cell }))
    }
  }

  function onHold(cell: number) {
    if (!game || suppressCellAction()) {
      return
    }
    if (settings.tapToFlag && !game.flagged[cell]) {
      if (!game.opened[cell]) {
        move((current) => open({ game: current, cell }))
      }
      return
    }
    if (settings.holdToFlag) {
      move((current) => flag({ game: current, cell }))
    }
  }

  function onOpen(cell: number) {
    if (!game) {
      return
    }
    if (notesOn) {
      onNote(cell)
      return
    }
    if (flagFrom !== null) {
      setFlagFrom(null)
      if (flagTargets({ game, cell: flagFrom }).includes(cell)) {
        move((current) => flag({ game: current, cell }))
      }
      return
    }
    if (game.flagged[cell]) {
      move((current) => flag({ game: current, cell }))
      return
    }
    if (settings.flagFromNumber && flagTargets({ game, cell }).length > 0) {
      setFlagFrom(cell)
      return
    }
    const flagging =
      settings.tapToFlag !== (flagMode && settings.showFlagButton)
    if (flagging && !game.opened[cell]) {
      move((current) => flag({ game: current, cell }))
      return
    }
    if (game.opened[cell] && !settings.chordOpen) {
      return
    }
    move((current) => open({ game: current, cell }))
  }

  function onZoom() {
    setZoomed(!zoomed)
    if (zoomed || !game) {
      return
    }
    const focus = game.moves.at(-1)?.cell ?? game.board.start
    requestAnimationFrame(() =>
      document
        .querySelector(`[data-cell="${focus}"]`)
        ?.scrollIntoView({ block: 'center', inline: 'center' }),
    )
  }

  function onHint() {
    if (!game || over) {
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

  function onRestart() {
    if (!saved || !game || over) {
      return
    }
    const next = newGame(game.board)
    setGame(next)
    setHints(0)
    saves.restart({ id: saved.id, changes: encodeMoves(next.moves) })
  }

  const shareDate = dailyDate(saved.puzzleId)

  return (
    <main className="mx-auto flex min-h-dvh max-w-5xl flex-col items-center gap-3 px-4 pb-6">
      <div className="w-full max-w-3xl">
        <ScreenHeader title={OPTIONS.title(saved)} back={[GAME_ROUTE.MINES]}>
          <Button
            size={BUTTON_SIZE.ICON}
            aria-label="Undo the last move"
            disabled={game.moves.length === 0 || over}
            onClick={() => move(undo)}
          >
            <Undo2 className="size-5" />
          </Button>
          {settings.showFlagButton && (
            <Button
              size={BUTTON_SIZE.ICON}
              aria-label="Flag mode"
              aria-pressed={flagMode}
              className={flagMode ? 'bg-muted' : undefined}
              onClick={() => setFlagMode(!flagMode)}
            >
              <Flag className="size-5" />
            </Button>
          )}
          {canZoom && (
            <Button
              size={BUTTON_SIZE.ICON}
              aria-label={zoomed ? 'Zoom out' : 'Zoom in'}
              onClick={onZoom}
            >
              {zoomed ? (
                <ZoomOut className="size-5" />
              ) : (
                <ZoomIn className="size-5" />
              )}
            </Button>
          )}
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
            <HowToPlay
              steps={TUTORIAL.filter(
                (step) =>
                  settings.showFlagButton ||
                  step.target !== '[aria-label="Flag mode"]',
              ).map((step) => ({
                ...step,
                text: minesText(
                  game.board.hex
                    ? step.text
                        .replace('eight cells', 'six cells')
                        .replace('a square next', 'a cell next')
                    : step.text,
                ),
              }))}
            >
              <p>{minesText('Open every cell that is not a mine.')}</p>
              <p>
                {minesText(
                  `A number tells you how many of the ${game.board.hex ? 'six' : 'eight'} cells around it hide a mine. Flag the cells you know are mines.`,
                )}
              </p>
              <p>
                Every board can be cleared by reasoning alone, starting from the
                open area. You never have to guess.
              </p>
            </HowToPlay>
          )}
          <MoreMenu
            items={[
              ...(over
                ? []
                : [{ label: 'Restart this board', onClick: onRestart }]),
              { label: 'New board', onClick: () => saves.startRandom(level) },
              ...(settings.allowReveal && !over
                ? [
                    {
                      label: minesText('Show the mines'),
                      onClick: () => setRevealing(true),
                    },
                  ]
                : []),
              {
                label: 'Settings',
                onClick: () => navigate([GAME_ROUTE.MINES, SCREEN.SETTINGS]),
              },
            ]}
          />
        </ScreenHeader>
      </div>
      <div className="flex items-center gap-4">
        <span
          aria-label="Mines left"
          className="flex items-center gap-1 text-sm font-medium tabular-nums"
        >
          <Flag aria-hidden className="size-4 fill-mn-flag text-mn-flag" />
          {flagsLeft(game)}
        </span>
        <GameStatusBar
          clock={clock}
          progressPercent={progressPercent(game)}
          showTimer={settings.showTimer}
          showProgress={false}
        />
      </div>
      <div
        aria-label="Board area"
        ref={boardArea}
        className={cn(
          'relative',
          zoomed
            ? 'max-h-[70dvh] max-w-full overflow-auto overscroll-contain rounded-lg'
            : 'max-w-full overflow-x-auto',
          canZoom && 'touch-pan-x touch-pan-y',
        )}
        onPointerDownCapture={(event) => {
          if (event.isPrimary) {
            resetPinch()
          }
        }}
        onClickCapture={(event) => {
          if (event.detail !== 0 && suppressCellAction()) {
            event.stopPropagation()
          }
        }}
      >
        <MinesBoard
          game={game}
          level={level}
          showMines={(lost && mineShown) || shown || solved}
          zoomed={zoomed}
          flagTargets={
            flagFrom === null || !settings.flagHighlight
              ? []
              : flagTargets({ game, cell: flagFrom })
          }
          selected={flagFrom}
          marks={settings.notes ? notes.marks : undefined}
          cages={settings.notes ? notes.cages : undefined}
          onOpen={onOpen}
          onFlag={onHold}
        />
        {settings.notes && !game.board.hex && (
          <MinesNotesLayer
            columns={game.board.columns}
            cells={game.board.mines.length}
            level={level}
            zoomed={zoomed}
            marks={notes.marks}
            cages={notes.cages}
          />
        )}
      </div>
      {settings.notes && !over && (
        <MinesNotesBar
          noting={noting}
          colour={noteColour}
          onNoting={setNoting}
          onColour={setNoteColour}
          onClear={() => setNotes(NO_NOTES)}
        />
      )}
      {settings.showFlagButton && (
        <Button
          variant={BUTTON_VARIANT.OUTLINE}
          aria-pressed={flagMode}
          className={cn(
            'sticky bottom-4 z-10 gap-2 rounded-full bg-background px-6 shadow-md',
            flagMode && 'bg-muted',
          )}
          onClick={() => setFlagMode(!flagMode)}
        >
          <Flag className="size-5" />
          {settings.tapToFlag
            ? flagMode
              ? 'Open mode on'
              : 'Open mode'
            : minesText(flagMode ? 'Flag mode on' : 'Flag mode')}
        </Button>
      )}
      {game.hint !== null && (
        <p className="text-center" role="status">
          {minesText(hintMessage(game))}
        </p>
      )}
      {lost && (
        <section
          aria-label="Game over"
          className="flex flex-col items-center gap-3 rounded-xl p-4 ring-1 ring-border"
        >
          <p role="status" className="font-semibold">
            {minesText('Boom! That was a mine.')}
          </p>
          <div className="flex flex-wrap justify-center gap-2">
            <Button
              onClick={() =>
                saves.retryAndOpen({
                  from: saved,
                  changes: encodeMoves(retry(game).moves),
                })
              }
            >
              {minesText('Try again')}
            </Button>
            {!mineShown && (
              <Button
                variant={BUTTON_VARIANT.OUTLINE}
                onClick={() => setMineShown(true)}
              >
                {minesText('Show mines')}
              </Button>
            )}
            <Button onClick={() => saves.startRandom(level)}>
              {minesText('New board')}
            </Button>
            <Button onClick={() => navigate([GAME_ROUTE.MINES])}>
              {minesText('Home')}
            </Button>
          </div>
        </section>
      )}
      <RevealDialog
        open={revealing}
        onClose={() => setRevealing(false)}
        onReveal={() => reveal(game)}
      />
      <WinDialog
        open={result !== null}
        title="Cleared!"
        accent={MENU_ACCENT.MINES}
        route={GAME_ROUTE.MINES}
        share={
          result && shareDate
            ? minesDailiesShare({
                name: DEFINITION.name,
                games: saves.games,
                options: OPTIONS,
                date: shareDate,
              })
            : undefined
        }
        newLabel={LEVEL_LABEL[level]}
        onNew={() => saves.startRandom(level)}
        newBest={result?.newBest ?? false}
        stats={[
          { label: 'Time', value: formatDuration(elapsedMs()) },
          ...(hints > 0 ? [{ label: 'Hints', value: hints }] : []),
        ]}
        onClose={() => setResult(null)}
        actions={
          <Button onClick={() => navigate([GAME_ROUTE.MINES])}>Home</Button>
        }
      />
    </main>
  )
}
