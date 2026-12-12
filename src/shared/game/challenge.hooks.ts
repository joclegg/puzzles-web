import { useEffect } from 'react'

import {
  APP_LINK_EVENT,
  APP_LINK_KEY,
  CHALLENGE_KEY,
  CHALLENGE_PARAM,
} from '@/shared/game/challenge.constants'
import { appLink, challengeFromHash } from '@/shared/game/challenge.functions'
import { hashParams, parseHash } from '@/shared/lib/route.functions'
import { replaceStored } from '@/shared/storage/storage.functions'
import { FRIEND_CODE_KEY } from '@/shared/sync/friends.constants'
import { friendCodeFrom } from '@/shared/sync/friends.functions'
import { STORED_EVENT } from '@/shared/sync/sync.constants'

export function captureLink(hash: string): void {
  const challenge = challengeFromHash(hash)
  if (challenge !== null) {
    replaceStored({ key: CHALLENGE_KEY, value: challenge })
  }
  const code =
    friendCodeFrom(parseHash(hash)) ??
    hashParams(hash).get(CHALLENGE_PARAM.FRIEND)?.toUpperCase() ??
    null
  const validCode = code !== null && /^[A-Z0-9]{4,16}$/.test(code)
  if (validCode) {
    replaceStored({ key: FRIEND_CODE_KEY, value: code })
    window.dispatchEvent(new Event(STORED_EVENT))
  }
  if (challenge !== null || validCode) {
    replaceStored({ key: APP_LINK_KEY, value: appLink(hash) })
    window.dispatchEvent(new Event(APP_LINK_EVENT))
  }
}

export function useLinkCapture(): void {
  useEffect(() => {
    function onHashChange(event: HashChangeEvent) {
      captureLink(new URL(event.newURL).hash)
    }
    window.addEventListener('hashchange', onHashChange)
    return () => window.removeEventListener('hashchange', onHashChange)
  }, [])
}
