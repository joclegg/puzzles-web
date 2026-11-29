import { COLOUR_NAMES } from '@/games/codeBreaker/engine/codeBreaker.constants'
import { PEG_CLASS } from '@/games/codeBreaker/ui/CodeBreakerPeg/CodeBreakerPeg.constants'
import { cn } from '@/shared/lib/utils.functions'

export function CodeBreakerPeg({
  colour,
  showNumber,
  className,
}: {
  colour: number | null
  showNumber: boolean
  className?: string
}) {
  return (
    <span
      className={cn(
        'flex size-[min(8.5vw,2.25rem)] shrink-0 items-center justify-center rounded-full text-sm font-semibold text-black/70 shadow-inner',
        colour === null ? 'bg-cb-slot' : PEG_CLASS[colour],
        className,
      )}
    >
      {showNumber && colour !== null ? colour + 1 : null}
      <span className="sr-only">
        {colour === null ? 'Empty' : COLOUR_NAMES[colour]}
      </span>
    </span>
  )
}
