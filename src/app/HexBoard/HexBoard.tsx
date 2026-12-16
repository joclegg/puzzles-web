import type { ReactNode } from 'react'

import { corners, pixel } from '@/app/HexBoard/HexBoard.functions'
import type { HexShape } from '@/app/HexBoard/HexBoard.types'
import { cn } from '@/shared/lib/utils.functions'

export function HexBoard({
  shape,
  fill,
  label,
  selected,
  onTap,
  onAltTap,
}: {
  shape: HexShape
  fill: (cell: number) => string
  label?: (cell: number) => ReactNode
  selected?: number | null
  onTap?: (cell: number) => void
  onAltTap?: (cell: number) => void
}) {
  const points = shape.cells.map(pixel)
  const xs = points.map((it) => it.x)
  const ys = points.map((it) => it.y)
  const minX = Math.min(...xs) - 1
  const minY = Math.min(...ys) - 1.1
  const width = Math.max(...xs) + 1 - minX
  const height = Math.max(...ys) + 1.1 - minY
  const polygon = corners()
  return (
    <svg
      viewBox={`${minX} ${minY} ${width} ${height}`}
      className="mx-auto w-full max-w-xl touch-manipulation select-none"
    >
      {points.map(({ x, y }, cell) => (
        <g
          key={cell}
          transform={`translate(${x} ${y})`}
          className="cursor-pointer"
          onClick={() => onTap?.(cell)}
          onContextMenu={(event) => {
            event.preventDefault()
            onAltTap?.(cell)
          }}
        >
          <polygon
            points={polygon}
            className={cn(
              'stroke-border',
              fill(cell),
              selected === cell && 'stroke-foreground',
            )}
            strokeWidth={selected === cell ? 0.12 : 0.05}
          />
          {label?.(cell)}
        </g>
      ))}
    </svg>
  )
}
