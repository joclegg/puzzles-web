import { useGameText } from '@/shared/game/alternativeNames.hooks'
import { GameNotFound } from '@/shared/game/GameNotFound/GameNotFound'
import { CustomiseHelpers } from '@/shared/screens/CustomiseHelpers/CustomiseHelpers'
import { HowToPlay } from '@/shared/game/HowToPlay/HowToPlay'
import {
  useFiveLettersGames,
  useWords,
} from '@/games/fiveLetters/engine/fiveLetters.hooks'
import { Lightbulb, Share2 } from 'lucide-react'
import { useEffect, useEffectEvent, useState } from 'react'

import { cn } from '@/shared/lib/utils.functions'
import {
  MAX_GUESSES,
  REJECTION_MESSAGE,
} from '@/games/fiveLetters/engine/fiveLetters.constants'
import {
  clearLetter,
  dayNumber,
  deleteLetter,
  hintLetter,
  isLost,
  isOver,
  isWon,
  letterMarks,
  newGame,
  revealWord,
  shareText,
  submit,
  typeLetter,
} from '@/games/fiveLetters/engine/fiveLetters.functions'
import type { FiveLettersGame } from '@/games/fiveLetters/engine/fiveLetters.types'
import {
  DEFAULT_SETTINGS,
  GAME_STATUS,
  SETTINGS_KEY,
} from '@/games/fiveLetters/engine/fiveLettersSaves.constants'
import {
  finishGame,
  isDaily,
  isDaily2,
  daily2Label,
  lossesBefore,
  saveGuesses,
} from '@/games/fiveLetters/engine/fiveLettersSaves.functions'
import type { FiveLettersSettings } from '@/games/fiveLetters/engine/fiveLettersSaves.types'
import { TITLE } from '@/games/fiveLetters/engine/fiveLettersWords.constants'
import { GAME_ROUTE, SCREEN } from '@/shared/lib/route.constants'
import { navigate } from '@/shared/lib/route.hooks'
import { useStoredState } from '@/shared/storage/storage.hooks'
import { AppDialog } from '@/shared/ui/AppDialog/AppDialog'
import { WinDialog } from '@/shared/game/WinDialog/WinDialog'
import { MENU_ACCENT } from '@/shared/screens/MenuScreen/MenuScreen.constants'
import { Button } from '@/shared/ui/Button/Button'
import {
  BUTTON_SIZE,
  BUTTON_VARIANT,
} from '@/shared/ui/Button/Button.constants'
import { FiveLettersBoard } from '@/games/fiveLetters/ui/FiveLettersBoard/FiveLettersBoard'
import { FiveLettersKeyboard } from '@/games/fiveLetters/ui/FiveLettersKeyboard/FiveLettersKeyboard'
import { MoreMenu } from '@/shared/ui/MoreMenu/MoreMenu'
import { ScreenHeader } from '@/shared/ui/ScreenHeader/ScreenHeader'

const TUTORIAL = [
  {
    target: '[aria-label="Guesses"]',
    text: 'Guess the word in six tries. After each guess, green is the right letter in the right place, yellow is in the word but elsewhere, grey is not in the word.',
  },
  {
    target: '[aria-label="Keyboard"]',
    text: 'Type with these keys, then press Enter. Delete is on the left. Tap a square in your row to choose where the next letter goes, or tap a letter to remove it.',
  },
  {
    target: '[aria-label="Show a hint"]',
    text: 'Stuck? The bulb tells you one letter and where it goes.',
  },
  {
    target: '[aria-label="More"]',
    text: 'Show the word and settings live in this menu.',
  },
]

export function FiveLettersGameView({ id }: { id: string }) {
  const gameText = useGameText()
  const { games, setGames, retryAndOpen, startPractice } = useFiveLettersGames()
  const words = useWords()
  const saved = games.find((game) => game.id === id)
  const [settings] = useStoredState<FiveLettersSettings>({
    key: SETTINGS_KEY,
    fallback: DEFAULT_SETTINGS,
  })
  const [game, setGame] = useState<FiveLettersGame | null>(() =>
    saved
      ? newGame({
          answer: saved.answer,
          guesses: saved.guesses,
          hardMode: saved.hardMode,
          extraGuesses: lossesBefore({ games, game: saved }),
          revealed:
            saved.status === GAME_STATUS.LOST &&
            saved.guesses.length <
              MAX_GUESSES + lossesBefore({ games, game: saved }),
        })
      : null,
  )
  const [hint, setHint] = useState<string | null>(null)
  const [revealing, setRevealing] = useState(false)
  const [resultClosed, setResultClosed] = useState(false)
  const [copied, setCopied] = useState(false)
  const [wordShown, setWordShown] = useState(false)
  const [selectedSlot, setSelectedSlot] = useState<number>()
  const [pendingLetter, setPendingLetter] = useState<string>()

  const onKey = useEffectEvent((event: KeyboardEvent) => {
    if (event.ctrlKey || event.metaKey || event.altKey) {
      return
    }
    if (event.key === 'Enter') {
      enter()
    } else if (event.key === 'Backspace') {
      change(deleteLetter)
    } else if (event.key.length === 1) {
      typeAt(event.key)
    }
  })

  useEffect(() => {
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  if (!saved || !game) {
    return (
      <GameNotFound
        title={TITLE}
        back={[GAME_ROUTE.FIVE_LETTERS]}
        message="This game could not be found."
      />
    )
  }

  const daily = isDaily(saved.wordId) || isDaily2(saved.wordId)
  const title = isDaily2(saved.wordId)
    ? daily2Label(saved.wordId)
    : isDaily(saved.wordId)
      ? `${TITLE} #${dayNumber(saved.wordId.slice('daily_'.length))}`
      : `${TITLE} practice`
  const over = isOver(game)
  const canRetry = isLost(game) && !game.revealed
  const share = shareText({ game, title: gameText(title) })

  const selectedLetter = settings.letterFirst ? pendingLetter : undefined

  function change(edit: (current: FiveLettersGame) => FiveLettersGame) {
    setGame((current) => (current ? edit(current) : current))
  }

  function typeAt(letter: string) {
    change((current) =>
      typeLetter({ game: current, letter, slot: selectedSlot }),
    )
    setSelectedSlot(undefined)
  }

  function onLetter(letter: string) {
    if (settings.letterFirst && selectedSlot === undefined) {
      setPendingLetter(letter === selectedLetter ? undefined : letter)
      return
    }
    typeAt(letter)
  }

  function onSlot(slot: number) {
    if (!game || isOver(game)) {
      return
    }
    if (game.draft[slot] !== null) {
      setSelectedSlot(undefined)
      change((current) => clearLetter({ game: current, slot }))
    } else if (selectedLetter !== undefined) {
      change((current) =>
        typeLetter({ game: current, letter: selectedLetter, slot }),
      )
    } else {
      setSelectedSlot(slot === selectedSlot ? undefined : slot)
    }
  }

  function onHint() {
    if (!game || isOver(game)) {
      return
    }
    const found = hintLetter(game)
    setHint(
      found === null
        ? null
        : `Letter ${found.index + 1} is ${found.letter.toUpperCase()}.`,
    )
  }

  function onReveal() {
    if (!game || !saved) {
      return
    }
    setGame(revealWord(game))
    setRevealing(false)
    setGames((current) =>
      finishGame({
        games: current,
        id: saved.id,
        guesses: game.guesses,
        won: false,
        now: Date.now(),
      }),
    )
  }

  function enter() {
    if (!game || !saved || words === null) {
      return
    }
    const after = submit({ game, words })
    setGame(after)
    if (after.guesses.length === game.guesses.length) {
      return
    }
    setSelectedSlot(undefined)
    setGames((current) =>
      isOver(after)
        ? finishGame({
            games: current,
            id: saved.id,
            guesses: after.guesses,
            won: isWon(after),
            now: Date.now(),
          })
        : saveGuesses({ games: current, id: saved.id, guesses: after.guesses }),
    )
  }

  async function onShare() {
    if (navigator.share) {
      await navigator.share({ text: share }).catch(() => undefined)
      return
    }
    await navigator.clipboard.writeText(share)
    setCopied(true)
  }

  return (
    <main
      className={cn(
        'mx-auto flex h-dvh max-w-3xl flex-col items-center gap-2 px-2 pb-3',
        settings.highContrast && 'high-contrast',
      )}
    >
      <div className="w-full px-2">
        <ScreenHeader
          title={title}
          subtitle={game.hardMode ? 'Hard mode' : undefined}
          back={[GAME_ROUTE.FIVE_LETTERS]}
        >
          {over && (
            <Button
              size={BUTTON_SIZE.ICON}
              aria-label="Share your result"
              onClick={onShare}
            >
              <Share2 className="size-5" />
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
            <HowToPlay steps={TUTORIAL}>
              <p>
                Guess the five-letter word in six tries. After each guess the
                tiles change colour:
              </p>
              <p>Green: right letter, right place.</p>
              <p>Yellow: in the word, wrong place.</p>
              <p>Grey: not in the word.</p>
            </HowToPlay>
          )}
          <MoreMenu
            items={[
              ...(settings.allowReveal && !over
                ? [
                    {
                      label: 'Show the word',
                      onClick: () => setRevealing(true),
                    },
                  ]
                : []),
              {
                label: 'Settings',
                onClick: () =>
                  navigate([GAME_ROUTE.FIVE_LETTERS, SCREEN.SETTINGS]),
              },
            ]}
          />
        </ScreenHeader>
      </div>
      <p className="h-6 text-sm font-semibold" role="status">
        {game.rejection
          ? REJECTION_MESSAGE[game.rejection]
          : over
            ? ''
            : (hint ?? '')}
      </p>
      <div className="[container-type:size] flex min-h-0 w-full flex-1 items-center justify-center">
        <FiveLettersBoard
          game={game}
          selectedSlot={selectedSlot}
          onSlot={onSlot}
        />
      </div>
      <FiveLettersKeyboard
        letterMarks={letterMarks(game)}
        selectedLetter={selectedLetter}
        onLetter={onLetter}
        onEnter={enter}
        onDelete={() => change(deleteLetter)}
      />
      <AppDialog
        open={revealing}
        title="Show the word?"
        onClose={() => setRevealing(false)}
        actions={
          <>
            <Button onClick={() => setRevealing(false)}>Cancel</Button>
            <Button variant={BUTTON_VARIANT.OUTLINE} onClick={onReveal}>
              Show the word
            </Button>
          </>
        }
      >
        <p>This ends the game and counts as a loss.</p>
      </AppDialog>
      <WinDialog
        open={over && !resultClosed}
        title={
          isWon(game)
            ? `Got it in ${game.guesses.length}!`
            : canRetry && !wordShown
              ? 'Out of guesses'
              : `The word was ${game.answer}`
        }
        accent={MENU_ACCENT.FIVE_LETTERS}
        route={GAME_ROUTE.FIVE_LETTERS}
        newLabel="Word"
        onNew={daily ? undefined : startPractice}
        newBest={false}
        lost={isLost(game)}
        stats={[]}
        message={
          canRetry
            ? 'Try again with one more guess, or share your grid without giving the word away.'
            : daily
              ? 'A new word comes tomorrow. Share your grid without giving the word away.'
              : 'Play another practice word, or share your grid.'
        }
        onClose={() => setResultClosed(true)}
        actions={
          <>
            {canRetry && (
              <Button onClick={() => retryAndOpen(saved)}>Try again</Button>
            )}
            {canRetry && !wordShown && (
              <Button
                variant={BUTTON_VARIANT.OUTLINE}
                onClick={() => setWordShown(true)}
              >
                Show the word
              </Button>
            )}
            <Button variant={BUTTON_VARIANT.OUTLINE} onClick={onShare}>
              {copied ? 'Copied' : 'Share'}
            </Button>
          </>
        }
      />
      <CustomiseHelpers route={GAME_ROUTE.FIVE_LETTERS} />
    </main>
  )
}
