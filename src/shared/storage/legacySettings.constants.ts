import { HINT_STYLE } from '@/shared/game/assists.constants'
import { GAMES_KEY as CROSSWORD_GAMES } from '@/games/crossword/engine/crosswordSaves.constants'
import {
  DEFAULT_SETTINGS as FIVE_LETTERS_DEFAULTS,
  GAMES_KEY as FIVE_LETTERS_GAMES,
  SETTINGS_KEY as FIVE_LETTERS_SETTINGS,
} from '@/games/fiveLetters/engine/fiveLettersSaves.constants'
import { MISTAKE_CHECK as KAKURO_MISTAKE_CHECK } from '@/games/kakuro/engine/kakuro.constants'
import {
  DEFAULT_SETTINGS as KAKURO_DEFAULTS,
  GAMES_KEY as KAKURO_GAMES,
  SETTINGS_KEY as KAKURO_SETTINGS,
} from '@/games/kakuro/engine/kakuroSaves.constants'
import {
  DEFAULT_SETTINGS as SIGHTLINES_DEFAULTS,
  GAMES_KEY as SIGHTLINES_GAMES,
  SETTINGS_KEY as SIGHTLINES_SETTINGS,
} from '@/games/sightlines/engine/sightlinesSaves.constants'
import {
  DEFAULT_SETTINGS as SLIDE_OUT_DEFAULTS,
  GAMES_KEY as SLIDE_OUT_GAMES,
  SETTINGS_KEY as SLIDE_OUT_SETTINGS,
} from '@/games/slideOut/engine/slideOutSaves.constants'
import {
  DEFAULT_SETTINGS as SOLITAIRE_DEFAULTS,
  GAMES_KEY as SOLITAIRE_GAMES,
  SETTINGS_KEY as SOLITAIRE_SETTINGS,
} from '@/games/solitaire/engine/solitaireSaves.constants'
import {
  HIGHLIGHT_STYLE,
  MISTAKE_CHECK as SUDOKU_MISTAKE_CHECK,
} from '@/games/sudoku/engine/sudoku.constants'
import {
  DEFAULT_SETTINGS as SUDOKU_DEFAULTS,
  DIGIT_COUNTS,
  GAMES_KEY as SUDOKU_GAMES,
  SETTINGS_KEY as SUDOKU_SETTINGS,
} from '@/games/sudoku/engine/sudokuSaves.constants'
import {
  DEFAULT_SETTINGS as TWO_TONE_DEFAULTS,
  GAMES_KEY as TWO_TONE_GAMES,
  SETTINGS_KEY as TWO_TONE_SETTINGS,
} from '@/games/twoTone/engine/twoToneSaves.constants'
import {
  DEFAULT_SETTINGS as WORD_WHEEL_DEFAULTS,
  GAMES_KEY as WORD_WHEEL_GAMES,
  SETTINGS_KEY as WORD_WHEEL_SETTINGS,
} from '@/games/wordWheel/engine/wordWheelSaves.constants'

import { GAMES_KEY as CODE_BREAKER_GAMES } from '@/games/codeBreaker/engine/codeBreakerSaves.constants'
import { GAMES_KEY as MINES_GAMES } from '@/games/mines/engine/minesSaves.constants'
import { GAMES_KEY as CHESS_GAMES } from '@/games/chess/engine/chessSaves.constants'

const LEGACY_ASSISTS = {
  showHints: true,
  showTutorial: true,
  allowReveal: true,
  hintStyle: HINT_STYLE.POINT,
}

const LEGACY_SUDOKU_MODE = {
  mistakeCheck: SUDOKU_MISTAKE_CHECK.SHOW_WRONG,
  showMistakeCount: true,
  highlightHouses: true,
  highlightCage: true,
  sameNumberStyle: HIGHLIGHT_STYLE.CELL,
  notesStyle: HIGHLIGHT_STYLE.CELL,
  autoRemoveNotes: true,
  digitCounts: DIGIT_COUNTS.COUNT_UP,
  disableCompletedDigits: true,
  highlightLastPlaced: true,
}

export const GAMES_KEYS = [
  SUDOKU_GAMES,
  SOLITAIRE_GAMES,
  TWO_TONE_GAMES,
  SIGHTLINES_GAMES,
  FIVE_LETTERS_GAMES,
  KAKURO_GAMES,
  SLIDE_OUT_GAMES,
  WORD_WHEEL_GAMES,
  CROSSWORD_GAMES,
  CODE_BREAKER_GAMES,
  MINES_GAMES,
  CHESS_GAMES,
]

export const LEGACY_SETTINGS: Record<string, object> = {
  [SUDOKU_SETTINGS]: {
    ...SUDOKU_DEFAULTS,
    ...LEGACY_ASSISTS,
    classic: {
      ...SUDOKU_DEFAULTS.classic,
      ...LEGACY_ASSISTS,
      ...LEGACY_SUDOKU_MODE,
    },
    killer: {
      ...SUDOKU_DEFAULTS.killer,
      ...LEGACY_ASSISTS,
      ...LEGACY_SUDOKU_MODE,
    },
  },
  [SOLITAIRE_SETTINGS]: {
    ...SOLITAIRE_DEFAULTS,
    ...LEGACY_ASSISTS,
    warnUnwinnable: true,
  },
  [TWO_TONE_SETTINGS]: {
    ...TWO_TONE_DEFAULTS,
    ...LEGACY_ASSISTS,
    markBrokenRules: true,
    showProgress: true,
  },
  [SIGHTLINES_SETTINGS]: {
    ...SIGHTLINES_DEFAULTS,
    ...LEGACY_ASSISTS,
    markBrokenRules: true,
    showProgress: true,
  },
  [FIVE_LETTERS_SETTINGS]: { ...FIVE_LETTERS_DEFAULTS, ...LEGACY_ASSISTS },
  [KAKURO_SETTINGS]: {
    ...KAKURO_DEFAULTS,
    ...LEGACY_ASSISTS,
    mistakeCheck: KAKURO_MISTAKE_CHECK.SHOW_WRONG,
    showMistakeCount: true,
    autoRemoveNotes: true,
    highlightRuns: true,
    greyUsedDigits: true,
  },
  [SLIDE_OUT_SETTINGS]: { ...SLIDE_OUT_DEFAULTS, ...LEGACY_ASSISTS },
  [WORD_WHEEL_SETTINGS]: { ...WORD_WHEEL_DEFAULTS, ...LEGACY_ASSISTS },
}
