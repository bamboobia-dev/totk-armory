import { useEffect } from 'react'
import { useLang } from '../i18n'

/** Sets the browser tab title: "<page> · Lookout Landing". */
export function usePageTitle(page: string | undefined): void {
  const { t } = useLang()
  useEffect(() => {
    document.title = page ? `${page} · ${t.brand}` : `${t.brand} · ${t.title}`
  }, [page, t])
}
