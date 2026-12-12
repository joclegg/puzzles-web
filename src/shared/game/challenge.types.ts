export interface Challenge {
  route: string
  play: string
  date: string
  ms: number | null
  moves: number | null
}

export interface FinishedDaily {
  game: string
  route: string
  puzzleId: string
  date: string
  play: string
  ms: number
  moves: number | null
  hints: number | null
  mistakes: number | null
  retries: number
  finishedAt: number
}

export interface Score {
  ms: number
  moves: number | null
  hints?: number | null
  mistakes?: number | null
  retries?: number | null
}
