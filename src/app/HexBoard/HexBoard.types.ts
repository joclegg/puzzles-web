export interface Hex {
  q: number
  r: number
}

export interface HexShape {
  cells: Hex[]
  index: Map<string, number>
}

export interface Constraint {
  cells: readonly number[]
  ok: (values: readonly number[]) => boolean
}
