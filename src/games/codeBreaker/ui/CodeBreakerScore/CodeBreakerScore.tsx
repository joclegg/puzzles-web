import { cn } from '@/shared/lib/utils.functions'

export function CodeBreakerScore({
  exact,
  partial,
  pegs,
}: {
  exact: number
  partial: number
  pegs: number
}) {
  const marks = Array.from({ length: pegs }, (_, index) =>
    index < exact ? 'exact' : index < exact + partial ? 'partial' : 'none',
  )
  return (
    <span
      aria-hidden
      className={cn(
        'grid w-10 gap-1',
        pegs > 4 ? 'grid-cols-3' : 'w-6 grid-cols-2',
      )}
    >
      {marks.map((mark, index) => (
        <span
          key={index}
          className={cn(
            'size-2.5 rounded-full',
            mark === 'exact' && 'bg-cb-exact',
            mark === 'partial' && 'ring-2 ring-cb-partial ring-inset',
            mark === 'none' && 'bg-cb-slot',
          )}
        />
      ))}
    </span>
  )
}
