import { Link } from 'react-router'
import { useLang } from '../i18n'

export function NotFoundPage() {
  const { lang, t } = useLang()
  return (
    <div className="notfound">
      <h2>404</h2>
      <Link to={`/${lang}`}>{t.nav.lookup}</Link>
    </div>
  )
}
