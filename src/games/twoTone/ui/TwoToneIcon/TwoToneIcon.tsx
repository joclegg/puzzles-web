import { useHasHexName } from '@/shared/game/alternativeNames.hooks'
import { HexTrio } from '@/shared/ui/HexTrio/HexTrio'

export function TwoToneIcon() {
  if (useHasHexName('Two Tone')) {
    return (
      <HexTrio
        testId="hex_icon_two_tone"
        tiles
        cells={[
          { className: 'fill-tt-red stroke-tt-red' },
          { className: 'fill-tt-blue stroke-tt-blue' },
          { className: 'fill-tt-yellow stroke-tt-yellow' },
        ]}
      />
    )
  }
  return (
    <span className="grid grid-cols-2 gap-1" aria-hidden>
      <span className="size-5 rounded-sm bg-tt-red" />
      <span className="size-5 rounded-sm bg-tt-blue" />
      <span className="size-5 rounded-sm bg-tt-blue" />
      <span className="size-5 rounded-sm bg-tt-red" />
    </span>
  )
}
