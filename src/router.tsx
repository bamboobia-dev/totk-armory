import { createBrowserRouter, Navigate, useLocation, useParams } from 'react-router'
import type { ComponentType, ReactNode } from 'react'
import { Layout } from './components/Layout'
import { HomePage } from './pages/HomePage'
import { NotFoundPage } from './pages/NotFoundPage'
import { isLang, storedLang } from './i18n'

/** Rejects unknown language segments such as /fr/... */
function LangGuard({ children }: { children: ReactNode }) {
  const { lang } = useParams()
  return isLang(lang) ? children : <Navigate to={`/${storedLang()}`} replace />
}

/** /vi?cat=bow (the lookup used to be the home page): keep those links working. */
function Index() {
  const { search } = useLocation()
  return search ? <Navigate to={`weapons${search}`} replace /> : <HomePage />
}

/**
 * Code splitting: the home page ships in the main bundle; every other page is its
 * own chunk, fetched the first time you open it (and precached by the service worker).
 */
const page =
  <K extends string>(load: () => Promise<Record<K, ComponentType>>, name: K) =>
  async () => ({ Component: (await load())[name] })

export const lazyPages = {
  weapons: page(() => import('./pages/LookupPage'), 'LookupPage'),
  forge: page(() => import('./pages/ForgePage'), 'ForgePage'),
  fuse: page(() => import('./pages/FuseMetaPage'), 'FuseMetaPage'),
  mechanics: page(() => import('./pages/MechanicsPage'), 'MechanicsPage'),
  cooking: page(() => import('./pages/CookingPage'), 'CookingPage'),
  item: page(() => import('./pages/ItemPage'), 'ItemPage'),
  materials: page(() => import('./pages/MaterialsPage'), 'MaterialsPage'),
  material: page(() => import('./pages/MaterialPage'), 'MaterialPage'),
  map: page(() => import('./pages/MapPage'), 'MapPage'),
  armor: page(() => import('./pages/ArmorPage'), 'ArmorPage'),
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
        { index: true, element: <Index /> },
        { path: 'weapons', lazy: lazyPages.weapons },
        { path: 'forge', lazy: lazyPages.forge },
        { path: 'fuse', lazy: lazyPages.fuse },
        { path: 'cooking', lazy: lazyPages.cooking },
        { path: 'mechanics', lazy: lazyPages.mechanics },
        { path: 'item/:slug', lazy: lazyPages.item },
        { path: 'materials', lazy: lazyPages.materials },
        { path: 'material/:slug', lazy: lazyPages.material },
        { path: 'map', lazy: lazyPages.map },
        { path: 'armor', lazy: lazyPages.armor },
        { path: '*', element: <NotFoundPage /> },
      ],
    },
  ])
