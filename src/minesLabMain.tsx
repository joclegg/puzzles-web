import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'

import { MinesLabPage } from '@/app/MinesLabPage/MinesLabPage'
import '@/index.css'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <MinesLabPage />
  </StrictMode>,
)
