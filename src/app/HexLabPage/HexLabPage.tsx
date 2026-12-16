import { HexLabView } from '@/app/HexLabView/HexLabView'
import { SCREEN } from '@/shared/lib/route.constants'
import { useRoute } from '@/shared/lib/route.hooks'

export function HexLabPage() {
  const [, screen = SCREEN.HOME] = useRoute()
  return <HexLabView screen={screen} standalone />
}
