import { NotebookPen } from 'lucide-react'

import { NOTE_COLOURS } from '@/games/mines/ui/MinesNotesLayer/MinesNotesLayer.constants'
import { cn } from '@/shared/lib/utils.functions'
import { Button } from '@/shared/ui/Button/Button'
import { BUTTON_VARIANT } from '@/shared/ui/Button/Button.constants'

export function MinesNotesBar({
  noting,
  colour,
  onNoting,
  onColour,
  onClear,
}: {
  noting: boolean
  colour: number
  onNoting: (noting: boolean) => void
  onColour: (colour: number) => void
  onClear: () => void
}) {
  return (
    <div className="flex items-center gap-2 rounded-full bg-background p-1.5 shadow-md ring-1 ring-border">
      <Button
        variant={BUTTON_VARIANT.GHOST}
        aria-pressed={noting}
        className={cn('gap-2 rounded-full px-4', noting && 'bg-muted')}
        onClick={() => onNoting(!noting)}
      >
        <NotebookPen className="size-5" />
        Notes
      </Button>
      {NOTE_COLOURS.map((it, index) => (
        <button
          key={it.id}
          type="button"
          aria-label={`${it.id} notes`}
          aria-pressed={noting && colour === index}
          className={cn(
            'size-7 rounded-full',
            it.swatch,
            noting && colour === index
              ? 'ring-3 ring-foreground ring-offset-2 ring-offset-background'
              : 'opacity-70',
          )}
          onClick={() => {
            if (noting && colour === index) {
              onNoting(false)
              return
            }
            onColour(index)
            onNoting(true)
          }}
        />
      ))}
      <Button
        variant={BUTTON_VARIANT.GHOST}
        className="rounded-full px-3"
        onClick={onClear}
      >
        Clear
      </Button>
    </div>
  )
}
