import { usePageTitle } from '../hooks/usePageTitle'
import { useMemo } from 'react'
import { Link, useSearchParams } from 'react-router'
import { useLang } from '../i18n'
import { MATERIAL_ITEMS, MAX_FUSE_POWER, hasCompendiumEntry } from '../lib/materials'
import { MATERIAL_GROUPS } from '../data/materials'
import { ItemImage } from '../components/ItemImage'
import { StatBar } from '../components/StatBar'

/** All Fuse materials, grouped, with search kept in the URL (?q=). */
export function MaterialsPage() {
  const { lang, t } = useLang()
  usePageTitle(t.materials.h)
  const [params, setParams] = useSearchParams()
  const q = params.get('q') ?? ''
  const list = useMemo(() => {
    const s = q.trim().toLowerCase()
    return s
      ? MATERIAL_ITEMS.filter((m) => (m.i18nKey ? t.forge.mats[m.i18nKey] : m.name).toLowerCase().includes(s))
      : MATERIAL_ITEMS
  }, [q, t])

  return (
    <section className="band">
      <div className="wrap">
        <div className="page-head">
          <h1>{t.materials.h}</h1>
          <p className="sub-ink">{t.materials.sub}</p>
        </div>
        <div className="searchbox">
          <input
            type="search"
            aria-label={t.materials.searchPh}
            placeholder={t.materials.searchPh}
            value={q}
            onChange={(e) => setParams(e.target.value ? { q: e.target.value } : {}, { replace: true })}
            autoComplete="off"
          />
        </div>
        <p className="count" aria-live="polite">
          {t.materials.count(list.length)}
        </p>
        {list.length === 0 && <div className="empty">{t.materials.none(q)}</div>}
        {MATERIAL_GROUPS.map((g) => {
          const rows = list.filter((m) => m.group === g)
          if (!rows.length) return null
          return (
            <div key={g} className="mgroup">
              <h2 className="mgroup-h">{t.forge.mgroup[g]}</h2>
              <div className="itable">
                {rows.map((m) => (
                  <div className="irow mrow" key={m.slug}>
                    <div className="thumb">
                      <ItemImage key={m.slug} name={m.name} fallback="fuse" disabled={!hasCompendiumEntry(m)} />
                    </div>
                    <div className="iname">
                      <Link className="nm-link" to={`/${lang}/material/${m.slug}`}>
                        {m.i18nKey ? t.forge.mats[m.i18nKey] : m.name}
                      </Link>
                      {m.tag && (
                        <div className="meta-line">
                          <span className="chip">{t.forge.matTag[m.tag]}</span>
                        </div>
                      )}
                    </div>
                    <div className="stat">
                      <span className="v">
                        <small className="m-lab">⚔</small>+{m.power}
                      </span>
                      <StatBar value={m.power} max={MAX_FUSE_POWER} kind="dmg" />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )
        })}
      </div>
    </section>
  )
}
