import type { ReactNode } from 'react'

import { CodeBreakerPeg } from '@/games/codeBreaker/ui/CodeBreakerPeg/CodeBreakerPeg'

export function CodeBreakerAnswer({
  title,
  code,
  showNumbers,
  children,
}: {
  title: string
  code: number[]
  showNumbers: boolean
  children: ReactNode
}) {
  return (
    <section
      aria-label="The code"
      className="flex flex-col items-center gap-3 rounded-xl p-4 ring-1 ring-border"
    >
      <p role="status" className="font-semibold">
        {title}
      </p>
      <span className="flex gap-2">
        {code.map((colour, slot) => (
          <CodeBreakerPeg key={slot} colour={colour} showNumber={showNumbers} />
        ))}
      </span>
      <div className="flex gap-2">{children}</div>
    </section>
  )
}
