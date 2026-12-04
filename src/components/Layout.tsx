import { useEffect } from 'react'
import { NavLink, Outlet, useLocation, useNavigate } from 'react-router'
import { rememberLang, useLang } from '../i18n'
import { useInstallPrompt } from '../hooks/useInstallPrompt'
import { SaveProvider } from '../lib/save'

/** Compact header: brand + language switch, and one scrollable row of page tabs. */
export function Layout() {
  const { lang, t } = useLang()
  const navigate = useNavigate()
  const { pathname, search } = useLocation()
  const install = useInstallPrompt()

  useEffect(() => {
    document.documentElement.lang = lang
    rememberLang(lang)
  }, [lang, t])

  // Same page and filters, other language: /vi/forge?w=… -> /en/forge?w=…
  const switchLang = () => {
    const other = lang === 'vi' ? 'en' : 'vi'
    navigate(pathname.replace(/^\/(vi|en)/, `/${other}`) + search)
  }

  return (
    <SaveProvider>
      <header className="topbar">
        <div className="bar-inner">
          <NavLink to={`/${lang}`} end className="brand">
            {t.brand}
          </NavLink>
          <nav className="nav" aria-label="Main">
            <NavLink to={`/${lang}`} end>
              {t.nav.lookup}
            </NavLink>
            <NavLink to={`/${lang}/materials`}>{t.nav.materials}</NavLink>
            <NavLink to={`/${lang}/forge`}>{t.nav.forge}</NavLink>
            <NavLink to={`/${lang}/fuse`}>{t.nav.fuse}</NavLink>
            <NavLink to={`/${lang}/cooking`}>{t.nav.cooking}</NavLink>
            <NavLink to={`/${lang}/map`}>{t.nav.map}</NavLink>
            <NavLink to={`/${lang}/armor`}>{t.nav.armor}</NavLink>
            <NavLink to={`/${lang}/mechanics`}>{t.nav.mechanics}</NavLink>
          </nav>
          <div className="head-actions">
            {install && (
              <button className="langbtn install" onClick={install}>
                ⤓ {t.install}
              </button>
            )}
          <button className="langbtn" onClick={switchLang} aria-label={t.switchLabel} title={t.switchLabel}>
            {t.switchTo}
          </button>
          </div>
        </div>
      </header>
      <main>
        <Outlet />
      </main>
    </SaveProvider>
  )
}
