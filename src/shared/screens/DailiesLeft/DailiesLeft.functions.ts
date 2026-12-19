import { LEVELS as CODE_BREAKER_LEVELS } from '@/games/codeBreaker/engine/codeBreaker.constants'
import { LEVELS as MINES_LEVELS } from '@/games/mines/engine/mines.constants'
import { LEVELS as CHESS_LEVELS } from '@/games/chess/engine/chess.constants'
import { GAME_STATUS } from '@/games/fiveLetters/engine/fiveLettersSaves.constants'
import { dailyId } from '@/games/fiveLetters/engine/fiveLettersSaves.functions'
import { SIZES as CROSSWORD_SIZES } from '@/games/crossword/engine/crossword.constants'
import { crosswordSizeLabel } from '@/games/crossword/engine/crosswordSaves.functions'
import {
  HEX_SIZE as KAKURO_HEX_SIZE,
  SIZES as KAKURO_SIZES,
} from '@/games/kakuro/engine/kakuro.constants'
import {
  DAILY_PREFIX,
  PUZZLE_STATUS,
} from '@/shared/game/puzzleSaves.constants'
import { dailyPuzzleId } from '@/shared/game/puzzleSaves.functions'
import { GAME_ROUTE } from '@/shared/lib/route.constants'
import {
  HEX_SIZE as SIGHTLINES_HEX_SIZE,
  SIZES as SIGHTLINES_SIZES,
} from '@/games/sightlines/engine/sightlines.constants'
import { LEVELS as SLIDE_OUT_LEVELS } from '@/games/slideOut/engine/slideOut.constants'
import {
  DAILY_PREFIX as SOLITAIRE_DAILY_PREFIX,
  DEAL_STATUS,
} from '@/games/solitaire/engine/solitaireSaves.constants'
import {
  DIFFICULTY_LABEL,
  GAME_MODES,
  LEVELS,
} from '@/games/sudoku/engine/sudoku.constants'
import type { GameMode } from '@/games/sudoku/engine/sudoku.types'
import {
  bankFile,
  dailySudokuId,
} from '@/games/sudoku/engine/sudokuBank.functions'
import { SUDOKU_STATUS } from '@/games/sudoku/engine/sudokuSaves.constants'
import {
  HEX_SIZE as TWO_TONE_HEX_SIZE,
  SIZES as TWO_TONE_SIZES,
} from '@/games/twoTone/engine/twoTone.constants'
import { LEVELS as WORD_WHEEL_LEVELS } from '@/games/wordWheel/engine/wordWheel.constants'
import type {
  DailyLeft,
  DailySaves,
} from '@/shared/screens/DailiesLeft/DailiesLeft.types'
import { TODAY_PLAY } from '@/shared/screens/DailiesLeft/DailiesLeft.constants'

export function dailiesLeft({
  today,
  saves,
  route,
  mode,
}: {
  today: string
  saves: DailySaves
  route: DailyLeft['route']
  mode?: GameMode
}): DailyLeft[] {
  const sudokuDone = new Set(
    saves.sudoku
      .filter((game) => game.status === SUDOKU_STATUS.COMPLETED)
      .map((game) => game.puzzleId),
  )
  const solitaireWon = saves.solitaire.some(
    (game) =>
      game.dealId === `${SOLITAIRE_DAILY_PREFIX}${today}` &&
      game.status === DEAL_STATUS.WON,
  )
  const wordDone = saves.fiveLetters.some(
    (game) =>
      game.wordId === dailyId(today) &&
      (game.status === GAME_STATUS.WON || game.status === GAME_STATUS.LOST),
  )
  const all: DailyLeft[] = [
    ...GAME_MODES.filter((each) => mode === undefined || each === mode).flatMap(
      (each) =>
        LEVELS[each]
          .filter(
            (difficulty) =>
              !sudokuDone.has(
                dailySudokuId({ mode: each, difficulty, date: today }),
              ),
          )
          .map((difficulty) => ({
            route: GAME_ROUTE.SUDOKU,
            play: bankFile({ mode: each, difficulty }),
            label: DIFFICULTY_LABEL[difficulty],
          })),
    ),
    ...(solitaireWon
      ? []
      : [
          {
            route: GAME_ROUTE.SOLITAIRE,
            play: TODAY_PLAY,
            label: 'Deal',
          },
        ]),
    ...unsolvedSizes({
      games: saves.twoTone,
      sizes: TWO_TONE_SIZES,
      today,
    }).map((size) => ({
      route: GAME_ROUTE.TWO_TONE,
      play: String(size),
      label: size === TWO_TONE_HEX_SIZE ? 'Hex' : `${size}×${size}`,
    })),
    ...unsolvedSizes({
      games: saves.sightlines,
      sizes: SIGHTLINES_SIZES,
      today,
    }).map((size) => ({
      route: GAME_ROUTE.SIGHTLINES,
      play: String(size),
      label: size === SIGHTLINES_HEX_SIZE ? 'Hex' : `${size}×${size}`,
    })),
    ...(wordDone
      ? []
      : [
          {
            route: GAME_ROUTE.FIVE_LETTERS,
            play: TODAY_PLAY,
            label: 'Word',
          },
        ]),
    ...unsolvedSizes({ games: saves.kakuro, sizes: KAKURO_SIZES, today }).map(
      (size) => ({
        route: GAME_ROUTE.KAKURO,
        play: String(size),
        label: size === KAKURO_HEX_SIZE ? 'Hex' : `${size}×${size}`,
      }),
    ),
    ...unsolvedLevels({
      games: saves.slideOut,
      levels: SLIDE_OUT_LEVELS,
      today,
    }).map((level) => ({
      route: GAME_ROUTE.SLIDE_OUT,
      play: level,
      label: capitalise(level),
    })),
    ...unsolvedLevels({
      games: saves.wordWheel,
      levels: WORD_WHEEL_LEVELS,
      today,
    }).map((level) => ({
      route: GAME_ROUTE.WORD_WHEEL,
      play: level,
      label: `${capitalise(level)} letters`,
    })),
    ...unsolvedSizes({
      games: saves.crossword,
      sizes: CROSSWORD_SIZES,
      today,
    }).map((size) => ({
      route: GAME_ROUTE.CROSSWORD,
      play: String(size),
      label: crosswordSizeLabel(size),
    })),
    ...unsolvedLevels({
      games: saves.codeBreaker,
      levels: CODE_BREAKER_LEVELS,
      today,
    }).map((level) => ({
      route: GAME_ROUTE.CODE_BREAKER,
      play: level,
      label: capitalise(level),
    })),
    ...unsolvedLevels({
      games: saves.mines,
      levels: MINES_LEVELS,
      today,
    }).map((level) => ({
      route: GAME_ROUTE.MINES,
      play: level,
      label: capitalise(level),
    })),
    ...unsolvedLevels({
      games: saves.chess,
      levels: CHESS_LEVELS,
      today,
    }).map((level) => ({
      route: GAME_ROUTE.CHESS,
      play: level,
      label: capitalise(level),
    })),
  ]
  return all.filter((daily) => daily.route === route)
}

function capitalise(text: string) {
  return text.charAt(0).toUpperCase() + text.slice(1)
}

function solvedPuzzles(games: { puzzleId: string; status: string }[]) {
  return new Set(
    games
      .filter((game) => game.status === PUZZLE_STATUS.SOLVED)
      .map((game) => game.puzzleId),
  )
}

function unsolvedLevels<T extends string>({
  games,
  levels,
  today,
}: {
  games: { puzzleId: string; status: string }[]
  levels: readonly T[]
  today: string
}): T[] {
  const solved = solvedPuzzles(games)
  return levels.filter(
    (level) => !solved.has(`${DAILY_PREFIX}${today}_${level}`),
  )
}

function unsolvedSizes({
  games,
  sizes,
  today,
}: {
  games: { puzzleId: string; status: string }[]
  sizes: readonly number[]
  today: string
}): number[] {
  const solved = solvedPuzzles(games)
  return sizes.filter(
    (size) => !solved.has(dailyPuzzleId({ date: today, size })),
  )
}
