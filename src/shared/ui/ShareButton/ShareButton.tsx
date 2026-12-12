import { useGameText } from '@/shared/game/alternativeNames.hooks'
import { Share2 } from 'lucide-react'
import { useState } from 'react'

import { Button } from '@/shared/ui/Button/Button'
import { BUTTON_VARIANT } from '@/shared/ui/Button/Button.constants'

export function ShareButton({
  label,
  text,
  iconOnly = false,
}: {
  label: string
  text: string
  iconOnly?: boolean
}) {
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
      variant={iconOnly ? BUTTON_VARIANT.GHOST : BUTTON_VARIANT.OUTLINE}
      aria-label={label}
      onClick={() => void onShare()}
    >
      <Share2 className="size-4" />
      {(!iconOnly || copied) && (copied ? 'Copied' : 'Share')}
    </Button>
  )
}
