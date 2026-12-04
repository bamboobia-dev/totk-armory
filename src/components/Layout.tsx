import { useEffect, useRef, useState, type ChangeEvent } from 'react'
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router'
import { rememberLang, useLang, type Dict } from '../i18n'
import { useInstallPrompt } from '../hooks/useInstallPrompt'
import { SaveProvider, useSave } from '../lib/save'
import { NotASaveError, tally } from '../lib/progress'
import { armorTally } from '../lib/armor'

type PageKey = 'weapons' | 'mechanics' | 'forge' | 'materials' | 'fuse' | 'cooking' | 'map' | 'armor'
interface Group { key: string; label: (t: Dict) => string; pages: PageKey[] }

/** Desktop menu: two small groups, then the big tools on their own. */
const MENU: (Group | PageKey)[] = [
  { key: 'weapons', label: (t) => t.nav.weapons, pages: ['weapons', 'mechanics'] },
  { key: 'fuse', label: (t) => t.nav.fuseGroup, pages: ['forge', 'materials', 'fuse'] },
  'cooking',
  'map',
  'armor',
]
const pageLabel = (t: Dict, p: PageKey) =>
  ({ weapons: t.nav.lookup, mechanics: t.nav.mechanics, forge: t.nav.forge, materials: t.nav.materials, fuse: t.nav.fuse, cooking: t.nav.cooking, map: t.nav.map, armor: t.nav.armor })[p]
/** The page a path belongs to (item pages belong to the lookup, material pages to materials). */
function pageOf(path: string): PageKey | 'home' | undefined {
  const seg = path.split('/')[2] ?? ''
  if (!seg) return 'home'
  if (seg === 'item') return 'weapons'
  if (seg === 'material') return 'materials'
  return seg as PageKey
}

export function Layout() {
  return (
    <SaveProvider>
      <Shell />
    </SaveProvider>
  )
}

function Shell() {
  const { lang, t } = useLang()
  const navigate = useNavigate()
  const { pathname, search } = useLocation()
  const install = useInstallPrompt()
  const [open, setOpen] = useState<string | null>(null) // open menu group, 'save' or 'more'
  const current = pageOf(pathname)

  useEffect(() => {
    document.documentElement.lang = lang
    rememberLang(lang)
  }, [lang, t])
  useEffect(() => setOpen(null), [pathname])
  useEffect(() => {
    if (!open) return
    const close = (e: Event) => {
      if (e instanceof KeyboardEvent ? e.key === 'Escape' : !(e.target as Element).closest?.('[data-pop]')) setOpen(null)
    }
    document.addEventListener('pointerdown', close)
    document.addEventListener('keydown', close)
    return () => {
      document.removeEventListener('pointerdown', close)
      document.removeEventListener('keydown', close)
    }
  }, [open])

  // Same page and filters, other language: /vi/forge?w=… -> /en/forge?w=…
  const switchLang = () => {
    const other = lang === 'vi' ? 'en' : 'vi'
    navigate(pathname.replace(/^\/(vi|en)/, `/${other}`) + search)
  }
  const to = (p: PageKey) => `/${lang}/${p}`
  const toggle = (k: string) => setOpen((o) => (o === k ? null : k))

  return (
    <>
      <a className="skip" href="#main">{t.nav.skip}</a>
      <header className="topbar">
        <div className="bar-inner">
          <Link to={`/${lang}`} className="brand">{t.brand}</Link>
          <nav className="mainnav" aria-label={t.nav.label}>
            {MENU.map((m) =>
              typeof m === 'string' ? (
                <NavLink key={m} to={to(m)}>{pageLabel(t, m)}</NavLink>
              ) : (
                <div key={m.key} className="navgroup" data-pop>
                  <button
                    className={m.pages.includes(current as PageKey) ? 'active' : undefined}
                    aria-expanded={open === m.key}
                    onClick={() => toggle(m.key)}
                  >
                    {m.label(t)} <span aria-hidden="true">▾</span>
                  </button>
                  {open === m.key && (
                    <ul className="pop navpop">
                      {m.pages.map((p) => (
                        <li key={p}>
                          <NavLink to={to(p)}>
                            <b>{pageLabel(t, p)}</b>
                            <small>{t.navDesc[p]}</small>
                          </NavLink>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              ),
            )}
          </nav>
          <div className="head-actions">
            <SaveChip open={open === 'save'} onToggle={() => toggle('save')} />
            {install && (
              <button className="langbtn install" onClick={install}>⤓ {t.install}</button>
            )}
            <button className="langbtn" onClick={switchLang} aria-label={t.switchLabel} title={t.switchLabel}>
              {t.switchTo}
            </button>
          </div>
        </div>
      </header>
      <main id="main">
        <Outlet />
      </main>

      {/* Phones: the main tools as a tab bar; everything else under "More" */}
      <nav className="tabbar" aria-label={t.nav.label}>
        {(['weapons', 'forge', 'map', 'armor'] as const).map((p) => (
          <NavLink key={p} to={to(p)} className={(p === 'forge' ? ['forge', 'materials', 'fuse'] : p === 'weapons' ? ['weapons', 'mechanics'] : [p]).includes(current ?? '') ? 'active' : undefined}>
            <TabIcon name={p} />
            {p === 'forge' ? t.nav.fuseGroup : p === 'weapons' ? t.nav.weapons : pageLabel(t, p)}
          </NavLink>
        ))}
        <button data-pop aria-expanded={open === 'more'} onClick={() => toggle('more')}>
          <TabIcon name="more" />
          {t.nav.more}
        </button>
      </nav>
      {open === 'more' && (
        <div className="sheet" data-pop role="dialog" aria-label={t.nav.more}>
          <ul>
            {(['weapons', 'mechanics', 'forge', 'materials', 'fuse', 'cooking', 'map', 'armor'] as const).map((p) => (
              <li key={p}>
                <NavLink to={to(p)}>
                  <b>{pageLabel(t, p)}</b>
                  <small>{t.navDesc[p]}</small>
                </NavLink>
              </li>
            ))}
          </ul>
          <div className="sheet-actions">
            <button className="cta ghost" onClick={switchLang}>{t.switchLabel}</button>
            {install && <button className="cta ghost" onClick={install}>⤓ {t.install}</button>}
          </div>
        </div>
      )}
    </>
  )
}

/** Header chip: which save is open, with a small panel to open another or forget it. */
function SaveChip({ open, onToggle }: { open: boolean; onToggle: () => void }) {
  const { t, lang } = useLang()
  const s = t.save
  const save = useSave()
  const input = useRef<HTMLInputElement>(null)
  const [msg, setMsg] = useState('')
  const has = save.flags.size > 0
  const c = tally(save.flags, save.marks)
  const a = armorTally(save.flags, save.marks)

  const pick = async (e: ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0]
    e.target.value = ''
    if (!f) return
    try {
      await save.open(f)
      setMsg('')
    } catch (err) {
      setMsg(err instanceof NotASaveError ? t.map.notSave(f.name) : String(err))
    }
  }

  return (
    <div className="savechip" data-pop>
      <button className={`chipbtn${has ? ' on' : ''}`} aria-expanded={open} onClick={onToggle} title={has ? save.saveName : s.none}>
        <i aria-hidden="true" />
        <span className="chip-long">{has ? s.summary(c.seeds, a.owned) : s.open}</span>
        <span className="chip-short">{s.short}</span>
      </button>
      <input ref={input} type="file" accept=".sav" hidden onChange={pick} />
      {open && (
        <div className="pop savepop">
          {has ? (
            <>
              <p><b>{save.saveName}</b></p>
              <dl className="map-dl">
                <dt>Korok</dt><dd>{c.seeds} / 1000</dd>
                <dt>{t.map.kind.shrine}</dt><dd>{c.shrinesDone} / 152</dd>
                <dt>{t.map.kind.armor}</dt><dd>{a.owned} / {a.total}</dd>
              </dl>
            </>
          ) : (
            <p className="note">{s.why}</p>
          )}
          {msg && <p className="note" role="alert">{msg}</p>}
          <div className="sheet-actions">
            <button className="cta" onClick={() => input.current?.click()}>{has ? s.other : s.open}</button>
            {has && <button className="cta ghost" onClick={save.forget}>{t.map.forget}</button>}
          </div>
          <p className="note">{t.map.savePath}</p>
          <p className="note"><Link to={`/${lang}/map`}>{t.nav.map} →</Link> · <Link to={`/${lang}/armor`}>{t.nav.armor} →</Link></p>
        </div>
      )}
    </div>
  )
}

/** Simple line icons for the phone tab bar (original drawings). */
function TabIcon({ name }: { name: 'weapons' | 'forge' | 'map' | 'armor' | 'more' }) {
  const d = {
    weapons: 'M5 19l9-9m0 0l4-6 1 1-6 4m-7 9l-1 1',
    forge: 'M12 3v5m0 8v5M3 12h5m8 0h5M7 7l2.5 2.5m5 5L17 17M17 7l-2.5 2.5m-5 5L7 17',
    map: 'M9 4L3 6v14l6-2 6 2 6-2V4l-6 2-6-2zm0 0v14m6-12v14',
    armor: 'M12 3l7 3v5c0 5-3 8-7 10-4-2-7-5-7-10V6l7-3z',
    more: 'M5 12h.01M12 12h.01M19 12h.01',
  }[name]
  return (
    <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
      <path d={d} />
    </svg>
  )
}
