import {
  HEX_TRIO_CELLS,
  HEX_TRIO_CENTRES,
  HEX_TRIO_OUTLINE,
  HEX_TRIO_SLASH,
  HEX_TRIO_TILES,
} from '@/shared/ui/HexTrio/HexTrio.constants'
import { cn } from '@/shared/lib/utils.functions'

export function HexTrio({
  testId,
  cells,
  tiles = false,
  slashClass,
  outlineClass,
  labelClass,
}: {
  testId: string
  cells: readonly { className: string; label?: string }[]
  tiles?: boolean
  slashClass?: string
  outlineClass?: string
  labelClass?: string
}) {
  const shapes = tiles ? HEX_TRIO_TILES : HEX_TRIO_CELLS
  return (
    <svg
      viewBox="0 0 56 56"
      className="size-11 overflow-visible"
      data-testid={testId}
      aria-hidden
    >
      {cells.map(({ className }, index) => (
        <polygon
          key={index}
          points={shapes[index]}
          strokeLinejoin="round"
          className={cn(tiles ? 'stroke-[3.2]' : 'stroke-1', className)}
        />
      ))}
      {slashClass && <path d={HEX_TRIO_SLASH} className={slashClass} />}
      {outlineClass && (
        <polygon
          points={HEX_TRIO_OUTLINE}
          strokeLinejoin="round"
          className={cn('fill-none stroke-[2.4]', outlineClass)}
        />
      )}
      {cells.map(
        ({ label }, index) =>
          label && (
            <text
              key={index}
              {...HEX_TRIO_CENTRES[index]}
              textAnchor="middle"
              dominantBaseline="central"
              className={labelClass}
            >
              {label}
            </text>
          ),
      )}
    </svg>
  )
}
