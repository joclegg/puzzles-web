import { MinesLabView } from '@/app/MinesLabView/MinesLabView'
import { useRoute } from '@/shared/lib/route.hooks'

export function MinesLabPage() {
  const [method = ''] = useRoute()
  return <MinesLabView method={method} />
}
