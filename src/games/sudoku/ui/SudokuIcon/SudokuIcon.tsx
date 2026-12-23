import { useHasHexName } from '@/shared/game/alternativeNames.hooks'
import { HexTrio } from '@/shared/ui/HexTrio/HexTrio'

export function SudokuIcon() {
  if (useHasHexName('Sudoku')) {
    return (
      <HexTrio
        testId="hex_icon_sudoku"
        outlineClass="stroke-sd-thick"
        labelClass="fill-sd-digit text-[14px] font-bold"
        cells={['5', '3', '7'].map((label) => ({
          className: 'fill-sd-background stroke-sd-thin',
          label,
        }))}
      />
    )
  }
  return (
    <span
      className="grid size-11 grid-cols-3 grid-rows-3 gap-px border-2 border-sd-thick bg-sd-thin text-[0.6rem] font-bold text-sd-digit"
      aria-hidden
    >
      {['5', '', '3', '', '7', '', '1', '', '9'].map((digit, i) => (
        <span
          key={i}
          className="flex items-center justify-center bg-sd-background"
        >
          {digit}
        </span>
      ))}
    </span>
  )
}
