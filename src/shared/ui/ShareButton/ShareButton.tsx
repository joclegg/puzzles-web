import { useGameText } from '@/shared/game/alternativeNames.hooks'
import { Share2 } from 'lucide-react'
import { useState } from 'react'

import { Button } from '@/shared/ui/Button/Button'
import { BUTTON_VARIANT } from '@/shared/ui/Button/Button.constants'

export function ShareButton({ label, text }: { label: string; text: string }) {
  const gameText = useGameText()
  const share = gameText(text)
  const [copied, setCopied] = useState(false)

  async function onShare() {
    if (navigator.share) {
      await navigator.share({ text: share }).catch(() => undefined)
      return
    }
    await navigator.clipboard.writeText(share)
    setCopied(true)
  }

  return (
    <Button
      variant={BUTTON_VARIANT.OUTLINE}
      aria-label={label}
      onClick={() => void onShare()}
    >
      <Share2 className="size-4" />
      {copied ? 'Copied' : 'Share'}
    </Button>
  )
}
