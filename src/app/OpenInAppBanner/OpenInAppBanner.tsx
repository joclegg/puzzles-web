import { X } from 'lucide-react'
import { useEffect, useState } from 'react'

import {
  APP_LINK_EVENT,
  APP_LINK_KEY,
  MOBILE_AGENT,
} from '@/shared/game/challenge.constants'
import { readStored, replaceStored } from '@/shared/storage/storage.functions'

export function OpenInAppBanner() {
  const [link, setLink] = useState(storedLink)

  useEffect(() => {
    function onLink() {
      setLink(storedLink())
    }
    window.addEventListener(APP_LINK_EVENT, onLink)
    return () => window.removeEventListener(APP_LINK_EVENT, onLink)
  }, [])

  if (link === null) return null

  function close() {
    replaceStored({ key: APP_LINK_KEY, value: null })
    setLink(null)
  }

  return (
    <div
      role="region"
      aria-label="Open in app"
      className="fixed inset-x-3 bottom-3 z-40 flex items-center gap-3 rounded-2xl bg-popover px-4 py-3 text-sm text-popover-foreground shadow-xl ring-1 ring-border"
    >
      <span className="flex-1">Got the Puzzles app?</span>
      <a
        href={link}
        onClick={close}
        className="rounded-full bg-primary px-3 py-1.5 font-semibold text-primary-foreground"
      >
        Open in app
      </a>
      <button
        type="button"
        aria-label="Not now"
        onClick={close}
        className="rounded-full p-1 text-muted-foreground hover:bg-muted"
      >
        <X className="size-4" />
      </button>
    </div>
  )
}

function storedLink(): string | null {
  return MOBILE_AGENT.test(navigator.userAgent)
    ? readStored<string | null>({ key: APP_LINK_KEY, fallback: null })
    : null
}
