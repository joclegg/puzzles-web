export const FRIEND_CODE_KEY = 'friends.pendingCode'
export const FRIENDS_CHANGED_EVENT = 'puzzles:friends'
export const MAX_CODE_LENGTH = 16
export const MAX_NAME_LENGTH = 30
export const MIN_CODE_LENGTH = 4
export const FILLED_KEY = 'friends.filled'
export const UPLOADED_KEY = 'friends.uploaded'
export const MY_CODE_KEY = 'friends.myCode'
export const FRIEND_COUNT_KEY = 'friends.count'
export const PLAY_ORDER: readonly string[] = [
  'today',
  'fast',
  'beginner',
  'easy',
  'medium',
  'hard',
  'expert',
  'evil',
  'five',
  'six',
  'seven',
]
export const HEX_GROUP_WORDS: readonly string[] = ['classic', 'hex']
export const BOARD_PARAM = {
  GAME: 'g',
  DATE: 'd',
  PLAY: 'p',
} as const
export const HEX_PLAY_LABEL: Readonly<
  Record<string, Readonly<Record<string, string>>>
> = {
  crossword: { 4: 'Hex easy', 5: 'Hex medium', 6: 'Hex hard' },
  kakuro: { 5: 'Hex easy', 7: 'Hex medium', 9: 'Hex hard' },
  mines: { hex: 'Hex medium', hexeasy: 'Hex easy', hexhard: 'Hex hard' },
  sightlines: { 10: 'Hex medium', 11: 'Hex easy', 12: 'Hex hard' },
  'two-tone': { 5: 'Hex easy', 7: 'Hex medium', 9: 'Hex hard' },
}
