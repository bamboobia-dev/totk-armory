import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { RouterProvider } from 'react-router/dom'
import { createAppRouter } from './router'
// Self-hosted fonts (Vietnamese subsets included); the browser only downloads the subsets a page uses.
import '@fontsource-variable/fraunces/opsz.css'
import '@fontsource/be-vietnam-pro/400.css'
import '@fontsource/be-vietnam-pro/500.css'
import '@fontsource/be-vietnam-pro/600.css'
import '@fontsource/be-vietnam-pro/700.css'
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
