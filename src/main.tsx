import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'

import { captureLink } from '@/shared/game/challenge.hooks'
import { AppView } from '@/app/AppView/AppView'
import '@/index.css'

captureLink(window.location.hash)

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <AppView />
  </StrictMode>,
)
