import { Bomb, Flag } from 'lucide-react'

export function MinesIcon() {
  return (
    <span className="grid grid-cols-2 gap-1" aria-hidden>
      <span className="flex size-5 items-center justify-center rounded-sm bg-mn-open text-xs font-bold text-mn-n1">
        1
      </span>
      <span className="flex size-5 items-center justify-center rounded-sm bg-mn-hidden">
        <Flag className="size-3 fill-mn-flag text-mn-flag" />
      </span>
      <span className="flex size-5 items-center justify-center rounded-sm bg-mn-open text-xs font-bold text-mn-n2">
        2
      </span>
      <span className="flex size-5 items-center justify-center rounded-sm bg-mn-hidden">
        <Bomb className="size-3 text-mn-mine" />
      </span>
    </span>
  )
}
