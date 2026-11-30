import { useEffect } from 'react'
import { NavLink, Outlet, useLocation, useNavigate } from 'react-router'
import { rememberLang, useLang } from '../i18n'

/** Top bar with page navigation and the language switch; pages render in <Outlet />. */
export function Layout() {
  const { lang, t } = useLang()
  const navigate = useNavigate()
  const { pathname } = useLocation()

  useEffect(() => {
    document.documentElement.lang = lang
    document.title = t.title
    rememberLang(lang)
  }, [lang, t])

  // Same page, other language: /vi/fuse -> /en/fuse
  const switchLang = () => {
    const other = lang === 'vi' ? 'en' : 'vi'
    navigate(pathname.replace(/^\/(vi|en)/, `/${other}`))
  }

  return (
    <>
      <header className="topbar">
        <div className="wrap">
          <NavLink to={`/${lang}`} end className="brand">
            {t.title}
          </NavLink>
          <nav className="nav" aria-label="Main">
            <NavLink to={`/${lang}`} end>
              {t.nav.armory}
            </NavLink>
            <NavLink to={`/${lang}/fuse`}>{t.nav.fuse}</NavLink>
            <NavLink to={`/${lang}/mechanics`}>{t.nav.mechanics}</NavLink>
          </nav>
          <button className="langbtn" onClick={switchLang} aria-label="Switch language">
            {t.switchTo}
          </button>
        </div>
      </header>
      <main>
        <Outlet />
      </main>
    </>
  )
}
