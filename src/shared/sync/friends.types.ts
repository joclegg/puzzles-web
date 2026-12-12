export interface Friend {
  userId: string
  name: string
}

export interface FriendTime {
  userId: string
  name: string
  ms: number
  moves: number | null
  isMe: boolean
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
}
