import { createHashRouter, Navigate, useParams } from 'react-router'
import type { ReactNode } from 'react'
import { Layout } from './components/Layout'
import { LookupPage } from './pages/LookupPage'
import { ForgePage } from './pages/ForgePage'
import { FuseMetaPage } from './pages/FuseMetaPage'
import { MechanicsPage } from './pages/MechanicsPage'
import { NotFoundPage } from './pages/NotFoundPage'
import { ItemPage } from './pages/ItemPage'
import { isLang, storedLang } from './i18n'

/** Rejects unknown language segments such as /fr/... */
function LangGuard({ children }: { children: ReactNode }) {
  const { lang } = useParams()
  return isLang(lang) ? children : <Navigate to={`/${storedLang()}`} replace />
}

// Hash routing (#/vi/fuse) works on GitHub Pages without server rewrites.
export const router = createHashRouter([
  { path: '/', element: <Navigate to={`/${storedLang()}`} replace /> },
  {
    path: '/:lang',
    element: (
      <LangGuard>
        <Layout />
      </LangGuard>
    ),
    children: [
      { index: true, element: <LookupPage /> },
      { path: 'forge', element: <ForgePage /> },
      { path: 'fuse', element: <FuseMetaPage /> },
      { path: 'mechanics', element: <MechanicsPage /> },
      { path: 'item/:slug', element: <ItemPage /> },
      { path: '*', element: <NotFoundPage /> },
    ],
  },
])
