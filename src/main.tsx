import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { RouterProvider } from 'react-router/dom'
import { createAppRouter } from './router'
import './styles.css'

// Old links used hash routing (/#/vi/item/x). Move them to the clean path before routing.
if (location.hash.startsWith('#/')) {
  history.replaceState(null, '', location.hash.slice(1))
}

const router = createAppRouter()

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <RouterProvider router={router} />
  </StrictMode>,
)
