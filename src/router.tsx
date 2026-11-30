import { createBrowserRouter, Navigate, useParams } from 'react-router'
import type { ReactNode } from 'react'
import { Layout } from './components/Layout'
import { LookupPage } from './pages/LookupPage'
import { ForgePage } from './pages/ForgePage'
import { FuseMetaPage } from './pages/FuseMetaPage'
import { MechanicsPage } from './pages/MechanicsPage'
import { NotFoundPage } from './pages/NotFoundPage'
import { ItemPage } from './pages/ItemPage'
import { MaterialsPage } from './pages/MaterialsPage'
import { MaterialPage } from './pages/MaterialPage'
import { isLang, storedLang } from './i18n'

/** Rejects unknown language segments such as /fr/... */
function LangGuard({ children }: { children: ReactNode }) {
  const { lang } = useParams()
  return isLang(lang) ? children : <Navigate to={`/${storedLang()}`} replace />
}

// Clean URLs (/vi/item/royal-claymore); vercel.json sends unknown paths to index.html.
export const createAppRouter = () =>
  createBrowserRouter([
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
      { path: 'materials', element: <MaterialsPage /> },
      { path: 'material/:slug', element: <MaterialPage /> },
      { path: '*', element: <NotFoundPage /> },
    ],
  },
])
