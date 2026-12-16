import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'

import { HexLabPage } from '@/app/HexLabPage/HexLabPage'
import '@/index.css'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <HexLabPage />
  </StrictMode>,
)
