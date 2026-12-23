import { useHasHexName } from '@/shared/game/alternativeNames.hooks'
import { HexTrio } from '@/shared/ui/HexTrio/HexTrio'

export function KakuroIcon() {
  if (useHasHexName('Kakuro')) {
    return (
      <HexTrio
        testId="hex_icon_kakuro"
        slashClass="stroke-kk-line"
        labelClass="fill-kk-digit text-[16px]"
        cells={[
          { className: 'fill-kk-block stroke-kk-line' },
          { className: 'fill-kk-background stroke-kk-line', label: '1' },
          { className: 'fill-kk-background stroke-kk-line', label: '2' },
        ]}
      />
    )
  }
  return (
    <span
      className="grid size-11 grid-cols-2 grid-rows-2 gap-px bg-kk-line p-px text-sm leading-none text-kk-digit"
      aria-hidden
    >
      <span className="bg-kk-block bg-[linear-gradient(to_top_right,transparent_calc(50%-0.5px),var(--kk-line),transparent_calc(50%+0.5px))]" />
      <span className="flex items-center justify-center bg-kk-background">
        1
      </span>
      <span className="flex items-center justify-center bg-kk-background">
        2
      </span>
      <span className="bg-kk-block" />
    </span>
  )
}
