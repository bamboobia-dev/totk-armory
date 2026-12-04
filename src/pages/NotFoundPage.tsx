import { Link } from 'react-router'
import { useLang } from '../i18n'
import { usePageTitle } from '../hooks/usePageTitle'

const PAGES = ['weapons', 'forge', 'materials', 'cooking', 'map', 'armor'] as const

export function NotFoundPage() {
  const { lang, t } = useLang()
  usePageTitle(t.item.nf.h)
  return (
    <section className="band">
      <div className="wrap notfound">
        <p className="eyebrow">404</p>
        <h1>{t.item.nf.h}</h1>
        <p className="sub-ink">{t.item.nf.p}</p>
        <ul className="nf-links">
          {PAGES.map((p) => (
            <li key={p}>
              <Link to={`/${lang}/${p}`}>
                <b>{p === 'weapons' ? t.nav.lookup : t.nav[p === 'forge' ? 'forge' : p]}</b>
                <small>{t.navDesc[p]}</small>
              </Link>
            </li>
          ))}
        </ul>
        <Link className="cta" to={`/${lang}`}>{t.brand} →</Link>
      </div>
    </section>
  )
}
