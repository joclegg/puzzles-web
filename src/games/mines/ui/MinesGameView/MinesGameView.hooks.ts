import { useEffect, useRef } from 'react'

export function useBoardPinch({
  enabled,
  onZoom,
}: {
  enabled: boolean
  onZoom: (zoomed: boolean) => void
}) {
  const boardArea = useRef<HTMLDivElement>(null)
  const pinching = useRef(false)

  useEffect(() => {
    const area = boardArea.current
    if (!enabled || !area) {
      return
    }

    let initialDistance = 0
    let scale = 1
    let tracking = false

    function start(event: TouchEvent) {
      if (event.touches.length < 2) {
        return
      }
      event.preventDefault()
      pinching.current = true
      if (event.touches.length === 2) {
        initialDistance = distance(event.touches)
        scale = 1
        tracking = true
      }
    }

    function move(event: TouchEvent) {
      if (pinching.current) {
        event.preventDefault()
      }
      if (tracking && event.touches.length === 2 && initialDistance > 0) {
        scale = distance(event.touches) / initialDistance
      }
    }

    function end(event: TouchEvent) {
      if (!pinching.current) {
        return
      }
      tracking = false
      if (event.type === 'touchcancel') {
        scale = 1
      }
      if (event.touches.length === 0) {
        if (scale >= 1.15) {
          onZoom(true)
        } else if (scale <= 0.85) {
          onZoom(false)
        }
      }
    }

    area.addEventListener('touchstart', start, { passive: false })
    area.addEventListener('touchmove', move, { passive: false })
    area.addEventListener('touchend', end)
    area.addEventListener('touchcancel', end)
    return () => {
      area.removeEventListener('touchstart', start)
      area.removeEventListener('touchmove', move)
      area.removeEventListener('touchend', end)
      area.removeEventListener('touchcancel', end)
    }
  }, [enabled, onZoom])

  function resetPinch() {
    pinching.current = false
  }

  function suppressCellAction() {
    return pinching.current
  }

  return { boardArea, resetPinch, suppressCellAction }
}

function distance(touches: TouchList) {
  const [first, second] = Array.from(touches)
  return Math.hypot(
    first.clientX - second.clientX,
    first.clientY - second.clientY,
  )
}
