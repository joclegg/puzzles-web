import {
  AXES,
  HEX_DIRECTIONS,
  SQRT3,
  UNKNOWN,
} from '@/app/HexBoard/HexBoard.constants'
import type { Constraint, Hex, HexShape } from '@/app/HexBoard/HexBoard.types'
import { shuffled } from '@/shared/lib/random.functions'
import type { Random } from '@/shared/lib/random.types'

const key = ({ q, r }: Hex) => `${q},${r}`

export function hexShape(cells: Hex[]): HexShape {
  return { cells, index: new Map(cells.map((cell, i) => [key(cell), i])) }
}

export function hexagon(radius: number): Hex[] {
  const cells: Hex[] = []
  for (let r = -radius; r <= radius; r++) {
    for (let q = -radius; q <= radius; q++) {
      if (Math.abs(q + r) <= radius) {
        cells.push({ q, r })
      }
    }
  }
  return cells
}

export function block(width: number, height: number): Hex[] {
  const cells: Hex[] = []
  for (let r = 0; r < height; r++) {
    for (let col = 0; col < width; col++) {
      cells.push({ q: col - Math.floor(r / 2), r })
    }
  }
  return cells
}

export function distance({ q, r }: Hex) {
  return (Math.abs(q) + Math.abs(r) + Math.abs(q + r)) / 2
}

export function cellAt(shape: HexShape, hex: Hex) {
  return shape.index.get(key(hex))
}

export function step(hex: Hex, direction: Hex, times = 1): Hex {
  return { q: hex.q + direction.q * times, r: hex.r + direction.r * times }
}

export function neighbours(shape: HexShape, cell: number): number[] {
  return HEX_DIRECTIONS.flatMap((direction) => {
    const next = cellAt(shape, step(shape.cells[cell], direction))
    return next === undefined ? [] : [next]
  })
}

export function ray(shape: HexShape, cell: number, direction: Hex): number[] {
  const result: number[] = []
  let hex = step(shape.cells[cell], direction)
  let next = cellAt(shape, hex)
  while (next !== undefined) {
    result.push(next)
    hex = step(hex, direction)
    next = cellAt(shape, hex)
  }
  return result
}

export function lines(
  shape: HexShape,
  keep: (cell: number) => boolean = () => true,
): { axis: Hex; cells: number[] }[] {
  const result: { axis: Hex; cells: number[] }[] = []
  for (const axis of AXES) {
    shape.cells.forEach((hex, cell) => {
      const before = cellAt(shape, step(hex, axis, -1))
      if (!keep(cell) || (before !== undefined && keep(before))) {
        return
      }
      const cells = [cell, ...ray(shape, cell, axis)]
      const end = cells.findIndex((it) => !keep(it))
      result.push({ axis, cells: end === -1 ? cells : cells.slice(0, end) })
    })
  }
  return result
}

export function pixel({ q, r }: Hex) {
  return { x: SQRT3 * (q + r / 2), y: 1.5 * r }
}

export function corners() {
  return Array.from({ length: 6 }, (_, i) => {
    const angle = (Math.PI / 180) * (60 * i - 30)
    return `${(0.96 * Math.cos(angle)).toFixed(3)},${(0.96 * Math.sin(angle)).toFixed(3)}`
  }).join(' ')
}

export function solutions({
  size,
  domain,
  constraints,
  start,
  limit,
  random,
}: {
  size: number
  domain: readonly number[]
  constraints: readonly Constraint[]
  start: readonly number[]
  limit: number
  random?: Random
}): number[][] {
  const of: Constraint[][] = Array.from({ length: size }, () => [])
  for (const constraint of constraints) {
    for (const cell of constraint.cells) {
      of[cell].push(constraint)
    }
  }
  if (!constraints.every((constraint) => constraint.ok(start))) {
    return []
  }
  const values = [...start]
  const found: number[][] = []
  const candidates = (cell: number) =>
    domain.filter((value) => {
      values[cell] = value
      const good = of[cell].every((constraint) => constraint.ok(values))
      values[cell] = UNKNOWN
      return good
    })
  const search = () => {
    let best = -1
    let options: number[] = []
    for (let cell = 0; cell < size; cell++) {
      if (values[cell] !== UNKNOWN) {
        continue
      }
      const here = candidates(cell)
      if (here.length === 0) {
        return
      }
      if (best === -1 || here.length < options.length) {
        best = cell
        options = here
        if (here.length === 1) {
          break
        }
      }
    }
    if (best === -1) {
      found.push([...values])
      return
    }
    for (const value of random
      ? shuffled({ items: options, random })
      : options) {
      values[best] = value
      search()
      values[best] = UNKNOWN
      if (found.length >= limit) {
        return
      }
    }
  }
  search()
  return found
}

export function dig({
  items,
  random,
  unique,
  minimum = 0,
}: {
  items: readonly number[]
  random: Random
  unique: (kept: ReadonlySet<number>) => boolean
  minimum?: number
}): Set<number> {
  const kept = new Set(items)
  const removed: number[] = []
  for (const item of shuffled({ items, random })) {
    kept.delete(item)
    if (unique(kept)) {
      removed.push(item)
    } else {
      kept.add(item)
    }
  }
  for (const item of removed) {
    if (kept.size >= minimum) {
      break
    }
    kept.add(item)
  }
  return kept
}

export function distinct(values: readonly number[], cells: readonly number[]) {
  const seen = new Set<number>()
  for (const cell of cells) {
    const value = values[cell]
    if (value === UNKNOWN) {
      continue
    }
    if (seen.has(value)) {
      return false
    }
    seen.add(value)
  }
  return true
}

export function solvesLogically({
  size,
  domain,
  constraints,
  start,
}: {
  size: number
  domain: readonly number[]
  constraints: readonly Constraint[]
  start: readonly number[]
}): boolean {
  const of: Constraint[][] = Array.from({ length: size }, () => [])
  for (const constraint of constraints) {
    for (const cell of constraint.cells) {
      of[cell].push(constraint)
    }
  }
  const values = [...start]
  const fits = (cell: number, value: number) => {
    values[cell] = value
    const good = of[cell].every((constraint) => constraint.ok(values))
    values[cell] = UNKNOWN
    return good
  }
  let progress = true
  while (progress) {
    progress = false
    for (let cell = 0; cell < size; cell++) {
      if (values[cell] !== UNKNOWN) {
        continue
      }
      const options = domain.filter((value) => fits(cell, value))
      if (options.length === 0) {
        return false
      }
      if (options.length === 1) {
        values[cell] = options[0]
        progress = true
      }
    }
  }
  return values.every((value) => value !== UNKNOWN)
}
