import { useEffect, useMemo, useState } from 'react'
import { Link, useLocation } from 'react-router'
import { usePageTitle } from '../hooks/usePageTitle'
import { useLang } from '../i18n'
import { ARMOR_SETS, type ArmorSet } from '../data/armorSets'
import { PIECES, armorTally, pieceOwned, setName, sourcesFor, spotsFor } from '../lib/armor'
import { useSave } from '../lib/save'

type Show = 'all' | 'worth'

/** Every armor set and lone piece: effect, set bonus, how to get each piece, links to the map. */
export function ArmorPage() {
  const { t, lang } = useLang()
  const a = t.armor
  usePageTitle(t.nav.armor)
  const { hash } = useLocation()
  const { flags, marks } = useSave()
  const hasSave = flags.size > 0
  const count = armorTally(flags, marks)
  const [q, setQ] = useState('')
  const [show, setShow] = useState<Show>('all')
  const [missingOnly, setMissingOnly] = useState(false)

  const owned = (s: ArmorSet) => s.pieces.filter((id) => pieceOwned(id, flags, marks)).length
  const list = useMemo(() => {
    const needle = q.trim().toLowerCase()
    return ARMOR_SETS.filter((s) => {
      if (show === 'worth' && !s.worth) return false
      if (missingOnly && owned(s) === s.pieces.length) return false
      if (!needle) return true
      return [setName(s, lang), ...s.pieces.map((id) => PIECES.get(id)!.name)].some((n) => n.toLowerCase().includes(needle))
    })
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [q, show, missingOnly, lang, flags, marks])

  // Open on #set-key (links from the map)
  useEffect(() => {
    if (!hash) return
    document.getElementById(decodeURIComponent(hash.slice(1)))?.scrollIntoView({ block: 'start' })
  }, [hash])

  const groups: [string, ArmorSet[]][] = [
    [a.sections.worth, list.filter((s) => s.worth)],
    [a.sections.sets, list.filter((s) => !s.worth && !s.single)],
    [a.sections.single, list.filter((s) => !s.worth && s.single)],
  ]

  return (
    <section className="band">
      <div className="wrap">
        <div className="page-head">
          <h1>{a.h}</h1>
          <p className="sub-ink">{a.sub}</p>
          <p className="note">
            {hasSave ? a.saveNote(count.owned, count.total) : a.noSave}{' '}
            <Link to={`/${lang}/map?t=armor`}>{t.nav.map} →</Link>
          </p>
        </div>

        <div className="armor-tools">
          <div className="searchbox">
            <input type="search" aria-label={a.searchPh} placeholder={a.searchPh} value={q} onChange={(e) => setQ(e.target.value)} autoComplete="off" />
          </div>
          <div className="seg small" role="group" aria-label={a.showLabel}>
            {(['all', 'worth'] as const).map((v) => (
              <button key={v} aria-pressed={show === v} onClick={() => setShow(v)}>{a.show[v]}</button>
            ))}
          </div>
          <label className="sel">
            <span>{a.jump}</span>
            <select value="" onChange={(e) => { if (e.target.value) document.getElementById(e.target.value)?.scrollIntoView({ block: 'start' }) }}>
              <option value="">{a.jumpPh}</option>
              {ARMOR_SETS.map((s) => <option key={s.key} value={s.key}>{setName(s, lang)}</option>)}
            </select>
          </label>
          {hasSave && (
            <label className="map-row"><input type="checkbox" checked={missingOnly} onChange={(e) => setMissingOnly(e.target.checked)} /> {a.missingOnly}</label>
          )}
        </div>

        {!list.length && <p className="note">{a.empty}</p>}
        {groups.map(([title, sets]) =>
          sets.length ? (
            <div key={title} className="armor-group">
              <h2>{title}</h2>
              <div className="armor-grid">
                {sets.map((s) => <SetCard key={s.key} set={s} flags={flags} marks={marks} hasSave={hasSave} have={owned(s)} />)}
              </div>
            </div>
          ) : null,
        )}
        <p className="note">{a.credits}</p>
      </div>
    </section>
  )
}

function SetCard({ set, flags, marks, hasSave, have }: {
  set: ArmorSet; flags: Map<number, number>; marks: Set<number>; hasSave: boolean; have: number
}) {
  const { t, lang } = useLang()
  const a = t.armor
  const mapLink = (id: string) => `/${lang}/map?t=armor&p=${encodeURIComponent(id)}`
  return (
    <article id={set.key} className="card armor-card">
      <header>
        <h3>{setName(set, lang)}</h3>
        {set.worth && <span className="tag">{a.worthTag}</span>}
        {hasSave && set.pieces.length > 1 && <span className={`chip${have === set.pieces.length ? ' done' : ''}`}>{a.owned(have, set.pieces.length)}</span>}
      </header>
      {set.worth && <p className="armor-worth">{set.worth[lang]}</p>}
      {(set.effect || set.bonus) && (
        <dl className="map-dl">
          {set.effect && (<><dt>{a.effect}</dt><dd>{set.effect[lang]}</dd></>)}
          {set.bonus && (<><dt>{a.bonus}</dt><dd>{set.bonus[lang]}</dd></>)}
        </dl>
      )}
      <ul className="armor-pieces">
        {set.pieces.map((id) => {
          const p = PIECES.get(id)!
          const own = pieceOwned(id, flags, marks)
          const chests = spotsFor(id).filter((s) => s.chest)
          const sources = sourcesFor(id)
          return (
            <li key={id} className={own ? 'own' : undefined}>
              <img src={p.icon} alt="" width={40} height={40} loading="lazy" onError={(e) => { e.currentTarget.style.visibility = 'hidden' }} />
              <div>
                <b>{p.name}</b>{own && <span className="armor-check" aria-label="✓"> ✓</span>}
                {chests.map((c) => (
                  <div key={c.id} className="armor-how">
                    {a.chest} · {c.place || a.layer[c.layer]}{c.place ? ` (${a.layer[c.layer]})` : ''} · <Link to={mapLink(c.id)}>{a.openMap}</Link>
                  </div>
                ))}
                {sources.map((src, i) => {
                  const pinId = `${set.key}-${(set.sources ?? []).indexOf(src)}-0`
                  const price = src.prices?.[id]
                  return (
                    <div key={i} className="armor-how">
                      {a.kind[src.kind]} · {src.where[lang]}{price ? ` · ${a.price(price)}` : ''} · <Link to={mapLink(pinId)}>{a.openMap}</Link>
                    </div>
                  )
                })}
              </div>
            </li>
          )
        })}
      </ul>
      {(set.sources ?? []).map((src, i) => (
        <p key={i} className="note"><b>{src.where[lang]}:</b> {src.how[lang]}</p>
      ))}
      {set.note && <p className="note">{set.note[lang]}</p>}
    </article>
  )
}
