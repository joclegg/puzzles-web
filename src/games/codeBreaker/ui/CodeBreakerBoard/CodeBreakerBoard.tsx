import { MAX_GUESSES } from '@/games/codeBreaker/engine/codeBreaker.constants'
import { feedback } from '@/games/codeBreaker/engine/codeBreaker.functions'
import type { CodeBreakerGame } from '@/games/codeBreaker/engine/codeBreaker.types'
import { CodeBreakerPeg } from '@/games/codeBreaker/ui/CodeBreakerPeg/CodeBreakerPeg'
import { CodeBreakerScore } from '@/games/codeBreaker/ui/CodeBreakerScore/CodeBreakerScore'
import { cn } from '@/shared/lib/utils.functions'

export function CodeBreakerBoard({
  game,
  over,
  showNumbers,
  selectedSlot,
  onSlot,
}: {
  game: CodeBreakerGame
  over: boolean
  showNumbers: boolean
  selectedSlot: number | undefined
  onSlot: (slot: number) => void
}) {
  const rows = Array.from({ length: MAX_GUESSES }, (_, index) => index)
  return (
    <ol
      aria-label="Board"
      className="flex w-full max-w-sm flex-col gap-1.5 rounded-xl bg-cb-board p-3"
    >
      {rows.map((row) => {
        const guess = game.guesses[row]
        const current = !over && row === game.guesses.length
        if (guess !== undefined) {
          const score = feedback({ code: game.puzzle.code, guess })
          return (
            <li
              key={row}
              aria-label={`Guess ${row + 1}: ${score.exact} right, ${score.partial} wrong place`}
              className="flex items-center gap-2"
            >
              <span className="w-5 text-right text-xs text-muted-foreground tabular-nums">
                {row + 1}
              </span>
              <span className="flex flex-1 gap-1.5">
                {guess.map((colour, slot) => (
                  <CodeBreakerPeg
                    key={slot}
                    colour={colour}
                    showNumber={showNumbers}
                  />
                ))}
              </span>
              <CodeBreakerScore
                exact={score.exact}
                partial={score.partial}
                pegs={game.puzzle.pegs}
              />
            </li>
          )
        }
        return (
          <li
            key={row}
            aria-label={current ? 'Your guess' : undefined}
            aria-current={current ? 'step' : undefined}
            className={cn(
              'flex items-center gap-2 rounded-lg',
              current && 'ring-2 ring-game',
            )}
          >
            <span className="w-5 text-right text-xs text-muted-foreground tabular-nums">
              {row + 1}
            </span>
            <span className="flex flex-1 gap-1.5">
              {game.draft.map((colour, slot) =>
                current ? (
                  <button
                    key={slot}
                    type="button"
                    aria-label={`Peg ${slot + 1}`}
                    aria-pressed={slot === selectedSlot}
                    disabled={game.revealed.includes(slot)}
                    onClick={() => onSlot(slot)}
                    className="rounded-full"
                  >
                    <CodeBreakerPeg
                      colour={colour}
                      showNumber={showNumbers}
                      className={cn(
                        game.revealed.includes(slot) && 'ring-2 ring-cb-hint',
                        slot === selectedSlot && 'ring-2 ring-game',
                      )}
                    />
                  </button>
                ) : (
                  <CodeBreakerPeg key={slot} colour={null} showNumber={false} />
                ),
              )}
            </span>
            <CodeBreakerScore exact={0} partial={0} pegs={game.puzzle.pegs} />
          </li>
        )
      })}
    </ol>
  )
}
