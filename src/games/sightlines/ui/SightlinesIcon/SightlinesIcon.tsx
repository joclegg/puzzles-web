import { useHasHexName } from '@/shared/game/alternativeNames.hooks'
import { HexTrio } from '@/shared/ui/HexTrio/HexTrio'

export function SightlinesIcon() {
  if (useHasHexName('Sightlines')) {
    return (
      <HexTrio
        testId="hex_icon_sightlines"
        tiles
        labelClass="fill-sl-number text-[15px] font-bold"
        cells={[
          { className: 'fill-sl-blue stroke-sl-blue', label: '2' },
          { className: 'fill-sl-blue stroke-sl-blue', label: '1' },
          { className: 'fill-sl-red stroke-sl-red' },
        ]}
      />
    )
  }
  return (
    <span
      className="grid size-11 grid-cols-2 gap-[3px] text-[0.7rem] leading-none font-bold text-sl-number"
      aria-hidden
    >
      <span className="flex items-center justify-center rounded-sm bg-sl-blue">
        2
      </span>
      <span className="rounded-sm bg-sl-red" />
      <span className="rounded-sm bg-sl-blue" />
      <span className="flex items-center justify-center rounded-sm bg-sl-blue">
        1
      </span>
    </span>
  )
}
