import type { MenuAccent } from '@/shared/screens/MenuScreen/MenuScreen.types'

export const MENU_ACCENT = {
  SUDOKU: 'sudoku',
  SOLITAIRE: 'solitaire',
  TWO_TONE: 'twoTone',
  SIGHTLINES: 'sightlines',
  FIVE_LETTERS: 'fiveLetters',
  KAKURO: 'kakuro',
  SLIDE_OUT: 'slideOut',
  WORD_WHEEL: 'wordWheel',
  CROSSWORD: 'crossword',
  CODE_BREAKER: 'codeBreaker',
  MINES: 'mines',
  CHESS: 'chess',
} as const

export const MENU_ACCENT_CLASS: Record<MenuAccent, string> = {
  [MENU_ACCENT.SUDOKU]: '[--game:var(--sd-accent)]',
  [MENU_ACCENT.SOLITAIRE]: '[--game:var(--sol-accent)]',
  [MENU_ACCENT.TWO_TONE]: '[--game:var(--tt-accent)]',
  [MENU_ACCENT.SIGHTLINES]: '[--game:var(--sl-accent)]',
  [MENU_ACCENT.FIVE_LETTERS]: '[--game:var(--fl-accent)]',
  [MENU_ACCENT.KAKURO]: '[--game:var(--kk-accent)]',
  [MENU_ACCENT.SLIDE_OUT]: '[--game:var(--so-accent)]',
  [MENU_ACCENT.WORD_WHEEL]: '[--game:var(--ww-accent)]',
  [MENU_ACCENT.CROSSWORD]: '[--game:var(--cw-accent)]',
  [MENU_ACCENT.CODE_BREAKER]: '[--game:var(--cb-accent)]',
  [MENU_ACCENT.MINES]: '[--game:var(--mn-accent)]',
  [MENU_ACCENT.CHESS]: '[--game:var(--ch-accent)]',
}
