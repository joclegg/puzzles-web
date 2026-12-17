import { Flag, NotebookPen, Pickaxe, Undo2 } from 'lucide-react'
import { useState } from 'react'

import {
  INPUT_METHOD,
  INPUT_METHODS,
  LAB_LEVELS,
  NOTE_COLOURS,
} from '@/app/MinesLabView/MinesLabView.constants'
import { LEVEL_LABEL, LEVEL_SIZE } from '@/games/mines/engine/mines.constants'
import {
  flag,
  flagsLeft,
  flagTargets,
  isLost,
  isSolved,
  newGame,
  numberAt,
  open,
  undo,
} from '@/games/mines/engine/mines.functions'
import type { Level, MinesGame } from '@/games/mines/engine/mines.types'
import {
  generateBoard,
  neighbours,
} from '@/games/mines/engine/minesBoard.functions'
import { MinesBoard } from '@/games/mines/ui/MinesBoard/MinesBoard'
import { createRandom } from '@/shared/lib/random.functions'
import { routeHash } from '@/shared/lib/route.functions'
import { cn } from '@/shared/lib/utils.functions'
import { MenuScreen } from '@/shared/screens/MenuScreen/MenuScreen'
import { MENU_ACCENT } from '@/shared/screens/MenuScreen/MenuScreen.constants'
import { Button } from '@/shared/ui/Button/Button'
import {
  BUTTON_SIZE,
  BUTTON_VARIANT,
} from '@/shared/ui/Button/Button.constants'

export function MinesLabView({ method }: { method: string }) {
  const current =
    INPUT_METHODS.find((it) => it.id === method) ?? INPUT_METHODS[0]
  const [level, setLevel] = useState<Level>('easy')
  const [game, setGame] = useState(() => fresh('easy'))
  const [flagMode, setFlagMode] = useState(false)
  const [picked, setPicked] = useState<number | null>(null)
  const [menuAt, setMenuAt] = useState<{ x: number; y: number } | null>(null)
  const [noting, setNoting] = useState(false)
  const [colour, setColour] = useState(0)
  const [marks, setMarks] = useState<ReadonlyMap<number, number>>(new Map())
  const [cages, setCages] = useState<ReadonlyMap<number, number>>(new Map())

  const lost = isLost(game)
  const solved = isSolved(game)
  const over = lost || solved
  function isNumber(cell: number) {
    return game.opened[cell] && numberAt({ game, cell }) > 0
  }

  function move(change: (it: MinesGame) => MinesGame) {
    setPicked(null)
    setMenuAt(null)
    if (!over) {
      setGame(change)
    }
  }
  function doOpen(cell: number) {
    move((it) => open({ game: it, cell }))
  }

  function doFlag(cell: number) {
    move((it) => flag({ game: it, cell }))
  }

  function restart(next: Level) {
    setLevel(next)
    setGame(fresh(next))
    setPicked(null)
    setMenuAt(null)
    setMarks(new Map())
    setCages(new Map())
  }

  function onNote(cell: number) {
    if (isNumber(cell)) {
      const next = new Map(marks)
      if (marks.get(cell) === colour) {
        next.delete(cell)
        setCages(new Map([...cages].filter(([, it]) => it !== colour)))
      } else {
        next.set(cell, colour)
      }
      setMarks(next)
      return
    }
    if (game.opened[cell]) {
      return
    }
    const next = new Map(cages)
    if (cages.get(cell) === colour) {
      next.delete(cell)
    } else {
      next.set(cell, colour)
    }
    setCages(next)
  }

  function noteClass(cell: number) {
    const mark = marks.get(cell)
    if (mark !== undefined) {
      return cn(NOTE_COLOURS[mark].tint, 'ring-2 ring-inset ring-foreground/40')
    }
    const cage = cages.get(cell)
    if (cage === undefined) {
      return undefined
    }
    const { columns } = game.board
    const around = new Set(neighbours({ ...game.board, cell }))
    function same(other: number) {
      return around.has(other) && cages.get(other) === cage
    }
    const column = cell % columns
    return cn(
      'border-dashed border-0',
      NOTE_COLOURS[cage].edge,
      !same(cell - columns) && 'border-t-[3px]',
      !same(cell + columns) && 'border-b-[3px]',
      (column === 0 || !same(cell - 1)) && 'border-l-[3px]',
      (column === columns - 1 || !same(cell + 1)) && 'border-r-[3px]',
    )
  }

  function onTap(cell: number) {
    if (over) {
      return
    }
    const id = current.id
    if (id === INPUT_METHOD.NOTES && noting) {
      onNote(cell)
      return
    }
    if (id === INPUT_METHOD.ONE_FLAG && picked !== null) {
      const targets = flagTargets({ game, cell: picked })
      setPicked(null)
      if (targets.includes(cell)) {
        doFlag(cell)
      }
      return
    }
    if (game.flagged[cell]) {
      doFlag(cell)
      return
    }
    if (game.opened[cell]) {
      if (!isNumber(cell)) {
        return
      }
      if (
        id === INPUT_METHOD.ONE_FLAG &&
        flagTargets({ game, cell }).length > 0
      ) {
        setPicked(cell)
        return
      }
      doOpen(cell)
      return
    }
    if (id === INPUT_METHOD.MENU) {
      const element = document.querySelector(`[data-cell="${cell}"]`)
      const area = document.querySelector('[aria-label="Board area"]')
      if (element && area) {
        const box = element.getBoundingClientRect()
        const outer = area.getBoundingClientRect()
        setPicked(cell)
        setMenuAt({
          x: box.left - outer.left + box.width / 2,
          y: box.bottom - outer.top,
        })
      }
      return
    }
    if (id === INPUT_METHOD.SWAP || id === INPUT_METHOD.CLEAR) {
      doFlag(cell)
      return
    }
    if (id === INPUT_METHOD.SWITCH && flagMode) {
      doFlag(cell)
      return
    }
    doOpen(cell)
  }

  function onHold(cell: number) {
    if (over || game.opened[cell]) {
      return
    }
    const opensOnHold =
      current.id === INPUT_METHOD.SWAP || current.id === INPUT_METHOD.CLEAR
    if (opensOnHold && !game.flagged[cell]) {
      doOpen(cell)
    } else {
      doFlag(cell)
    }
  }

  const highlighted =
    picked === null
      ? []
      : current.id === INPUT_METHOD.ONE_FLAG
        ? flagTargets({ game, cell: picked })
        : [picked]

  return (
    <MenuScreen accent={MENU_ACCENT.MINES}>
      <h1 className="pt-4 text-center text-xl font-semibold">
        Mines input lab
      </h1>
      <nav className="mb-2 flex flex-wrap justify-center gap-2">
        {INPUT_METHODS.map((it) => (
          <a
            key={it.id}
            href={routeHash([it.id])}
            onClick={() => {
              setPicked(null)
              setMenuAt(null)
              setFlagMode(false)
            }}
            className={cn(
              'rounded-full border px-3 py-1 text-sm',
              it.id === current.id && 'bg-game text-white',
            )}
          >
            {it.label}
          </a>
        ))}
      </nav>
      <p className="mx-auto max-w-md text-center text-sm">{current.help}</p>
      <div className="flex flex-col items-center gap-3 pb-24">
        <div className="flex items-center gap-3">
          {LAB_LEVELS.map((it) => (
            <button
              key={it}
              type="button"
              className={cn('text-sm', it === level && 'font-bold underline')}
              onClick={() => restart(it)}
            >
              {LEVEL_LABEL[it]}
            </button>
          ))}
          <span className="flex items-center gap-1 text-sm tabular-nums">
            <Flag className="size-4 fill-mn-flag text-mn-flag" />
            {flagsLeft(game)}
          </span>
          <Button
            size={BUTTON_SIZE.ICON}
            aria-label="Undo the last move"
            disabled={game.moves.length === 0}
            onClick={() => {
              setPicked(null)
              setMenuAt(null)
              setGame(undo)
            }}
          >
            <Undo2 className="size-5" />
          </Button>
        </div>
        <div
          aria-label="Board area"
          className="relative max-w-full overflow-x-auto"
        >
          <MinesBoard
            game={{ ...game, hint: null }}
            level={level}
            showMines={over}
            zoomed={false}
            flagTargets={highlighted}
            onOpen={onTap}
            onFlag={onHold}
            cellClass={
              current.id === INPUT_METHOD.NOTES ? noteClass : undefined
            }
          />
          {menuAt && picked !== null && (
            <div
              className="absolute z-20 flex -translate-x-1/2 gap-1 rounded-full bg-background p-1 shadow-lg ring-1 ring-border"
              style={{ left: menuAt.x, top: menuAt.y + 4 }}
            >
              <Button size={BUTTON_SIZE.DEFAULT} onClick={() => doOpen(picked)}>
                <Pickaxe className="size-4" />
                Open
              </Button>
              <Button size={BUTTON_SIZE.DEFAULT} onClick={() => doFlag(picked)}>
                <Flag className="size-4" />
                Flag
              </Button>
            </div>
          )}
        </div>
        {lost && <p role="status">Boom! That was a mine.</p>}
        {solved && <p role="status">Cleared!</p>}
        {over && <Button onClick={() => restart(level)}>New board</Button>}
        {current.id === INPUT_METHOD.NOTES && (
          <div className="fixed bottom-6 left-1/2 z-10 flex -translate-x-1/2 items-center gap-2 rounded-full bg-background p-2 shadow-lg ring-1 ring-border">
            <Button
              aria-pressed={noting}
              variant={BUTTON_VARIANT.GHOST}
              className={cn(
                'gap-2 rounded-full px-5',
                noting && 'bg-game text-white',
              )}
              onClick={() => setNoting(!noting)}
            >
              <NotebookPen className="size-5" />
              Notes
            </Button>
            {NOTE_COLOURS.map((it, index) => (
              <button
                key={it.id}
                type="button"
                aria-label={`${it.id} notes`}
                aria-pressed={noting && colour === index}
                className={cn(
                  'size-8 rounded-full',
                  it.swatch,
                  noting && colour === index
                    ? 'ring-3 ring-foreground ring-offset-2 ring-offset-background'
                    : 'opacity-70',
                )}
                onClick={() => {
                  setColour(index)
                  setNoting(true)
                }}
              />
            ))}
          </div>
        )}
        {current.id === INPUT_METHOD.SWITCH && (
          <div
            role="radiogroup"
            aria-label="Tap mode"
            className="fixed bottom-6 left-1/2 z-10 flex -translate-x-1/2 rounded-full bg-background p-1 shadow-lg ring-1 ring-border"
          >
            {[false, true].map((flagging) => (
              <Button
                key={String(flagging)}
                role="radio"
                aria-checked={flagMode === flagging}
                variant={BUTTON_VARIANT.GHOST}
                className={cn(
                  'gap-2 rounded-full px-8 py-6 text-base',
                  flagMode === flagging && 'bg-game text-white',
                )}
                onClick={() => setFlagMode(flagging)}
              >
                {flagging ? (
                  <Flag className="size-5" />
                ) : (
                  <Pickaxe className="size-5" />
                )}
                {flagging ? 'Flag' : 'Open'}
              </Button>
            ))}
          </div>
        )}
      </div>
    </MenuScreen>
  )
}

function fresh(level: Level): MinesGame {
  return newGame(
    generateBoard({
      size: LEVEL_SIZE[level],
      random: createRandom(BigInt(Date.now())),
    }),
  )
}
