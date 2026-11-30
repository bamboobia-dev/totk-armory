import type { ReactNode } from 'react'
import { wikiUrl } from '../lib/wiki'
import { useLang } from '../i18n'

interface Props {
  /** English item name, used for the wiki URL. */
  name: string
  /** Set false for objects with no wiki page (Boulder, Rock…). */
  hasPage?: boolean
  className?: string
  children?: ReactNode
}

/** Item name that opens its Zelda Wiki page in a new tab. */
export function WikiLink({ name, hasPage = true, className = 'wk', children }: Props) {
  const { t } = useLang()
  if (!hasPage) return <span>{children ?? name}</span>
  return (
    <a className={className} href={wikiUrl(name)} target="_blank" rel="noopener noreferrer" title={t.wikiTip}>
      {children ?? name}
      {className === 'wk' && (
        <svg viewBox="0 0 12 12" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true">
          <path d="M4 2h6v6M10 2L3 9" />
        </svg>
      )}
    </a>
  )
}
