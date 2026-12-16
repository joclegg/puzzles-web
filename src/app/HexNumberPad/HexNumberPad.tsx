import { Button } from '@/shared/ui/Button/Button'
import { BUTTON_VARIANT } from '@/shared/ui/Button/Button.constants'

export function HexNumberPad({
  max,
  onPick,
}: {
  max: number
  onPick: (value: number) => void
}) {
  return (
    <div className="flex flex-wrap justify-center gap-2">
      {Array.from({ length: max }, (_, i) => i + 1).map((value) => (
        <Button
          key={value}
          variant={BUTTON_VARIANT.OUTLINE}
          className="size-11 text-lg"
          onClick={() => onPick(value)}
        >
          {value}
        </Button>
      ))}
      <Button
        variant={BUTTON_VARIANT.OUTLINE}
        className="h-11"
        onClick={() => onPick(0)}
      >
        Clear
      </Button>
    </div>
  )
}
