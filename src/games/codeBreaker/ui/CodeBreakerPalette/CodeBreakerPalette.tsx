import { COLOUR_NAMES } from '@/games/codeBreaker/engine/codeBreaker.constants'
import { CodeBreakerPeg } from '@/games/codeBreaker/ui/CodeBreakerPeg/CodeBreakerPeg'

export function CodeBreakerPalette({
  colours,
  showNumbers,
  disabled,
  selectedColour,
  onColour,
}: {
  colours: number
  showNumbers: boolean
  disabled: boolean
  selectedColour?: number
  onColour: (colour: number) => void
}) {
  return (
    <div
      role="group"
      aria-label="Colours"
      className="flex flex-wrap justify-center gap-1.5"
    >
      {Array.from({ length: colours }, (_, colour) => (
        <button
          key={colour}
          type="button"
          aria-label={COLOUR_NAMES[colour]}
          aria-pressed={colour === selectedColour}
          disabled={disabled}
          onClick={() => onColour(colour)}
          className="rounded-full disabled:opacity-50 aria-pressed:ring-2 aria-pressed:ring-game"
        >
          <CodeBreakerPeg
            colour={colour}
            showNumber={showNumbers}
            className="size-[min(10.5vw,2.75rem)]"
          />
        </button>
      ))}
    </div>
  )
}
