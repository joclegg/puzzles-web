export interface Friend {
  userId: string
  name: string
}

export interface FriendTime {
  userId: string
  name: string
  ms: number
  moves: number | null
  hints: number | null
  mistakes: number | null
  retries: number | null
  isMe: boolean
}

export interface LeaderboardRow {
  puzzleId: string
  time: FriendTime
}

export interface LeaderboardTab {
  play: string
  label: string
  times: FriendTime[]
}

export interface Profile {
  name: string
  friendCode: string
}

export interface ResultRow {
  game: string
  puzzle_id: string
  time_ms: number
  moves: number | null
  hints: number | null
  mistakes: number | null
  retries: number
}
