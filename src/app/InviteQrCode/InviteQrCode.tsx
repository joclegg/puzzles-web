import { toString } from 'qrcode'
import { useEffect, useState } from 'react'

export function InviteQrCode({ link }: { link: string }) {
  const [svg, setSvg] = useState<string | null>(null)

  useEffect(() => {
    let active = true
    void toString(link, { type: 'svg', margin: 1 }).then((made) => {
      if (active) setSvg(made)
    })
    return () => {
      active = false
    }
  }, [link])

  return svg === null ? (
    <div className="mx-auto size-56" />
  ) : (
    <img
      alt="Invite QR code"
      data-testid="friends_qr"
      className="mx-auto size-56 rounded-xl bg-white p-2"
      src={`data:image/svg+xml;utf8,${encodeURIComponent(svg)}`}
    />
  )
}
