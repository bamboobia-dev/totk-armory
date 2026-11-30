import { useMemo, useState } from 'react'
import { Link } from 'react-router'
import { itemSlug } from '../lib/items'
import { MELEE_WEAPONS } from '../data/weapons'
import { BOWS } from '../data/bows'
import { SHIELDS } from '../data/shields'
import type { EquipmentCategory } from '../data/types'
import { useLang, type Dict } from '../i18n'
import { Icon } from './Icon'
import { ItemImage } from './ItemImage'
import { Gauge } from './Gauge'
import { WikiLink } from './WikiLink'

const TABS: EquipmentCategory[] = ['one', 'two', 'spear', 'bow', 'shield']
type SortKey = 'atk' | 'dur' | 'name'
type Version = 'pristine' | 'decayed'

interface Row {
  name: string
  primary: number
  primaryLabel?: string
  durability: number
  note?: string
  decayed?: boolean
  singleVersion?: boolean
}

const SHIELD_SCALE = 90

function rowsFor(tab: EquipmentCategory, version: Version, t: Dict): Row[] {
  if (tab === 'bow') {
    return BOWS.map((b) => ({
      name: b.name,
      primary: b.attack * b.arrows,
      primaryLabel: b.arrows > 1 ? ` (${b.attack} ×${b.arrows})` : '',
      durability: b.durability,
      note: b.note ? t.notes[b.note] : b.arrows > 1 ? t.multi(b.arrows) : undefined,
    }))
  }
  if (tab === 'shield') {
    return SHIELDS.map((s) => ({ name: s.name, primary: s.guard, durability: s.durability }))
  }
  return MELEE_WEAPONS.filter((w) => w.category === tab).map((w) => {
    const useDecayed = version === 'decayed' && !!w.decayed
    return {
      name: w.name,
      primary: useDecayed ? w.decayed!.attack : w.attack,
      durability: useDecayed ? w.decayed!.durability : w.durability,
      note: w.note ? t.notes[w.note] : undefined,
      decayed: useDecayed,
      singleVersion: version === 'decayed' && !w.decayed,
    }
  })
}

/** Tabbed lookup of every weapon, bow and shield with search and sort. */
export function Ledger() {
  const { lang, t } = useLang()
  const [tab, setTab] = useState<EquipmentCategory>('one')
  const [query, setQuery] = useState('')
  const [sort, setSort] = useState<SortKey>('atk')
  const [version, setVersion] = useState<Version>('pristine')
  const isMelee = tab === 'one' || tab === 'two' || tab === 'spear'

  const all = useMemo(() => rowsFor(tab, version, t), [tab, version, t])
  const rows = useMemo(() => {
    const q = query.trim().toLowerCase()
    const list = q ? all.filter((r) => r.name.toLowerCase().includes(q)) : [...all]
    return list.sort((a, b) =>
      sort === 'atk' ? b.primary - a.primary : sort === 'dur' ? b.durability - a.durability : a.name.localeCompare(b.name),
    )
  }, [all, query, sort])

  const maxPrimary = Math.max(...rowsFor(tab, 'pristine', t).map((r) => r.primary))
  const maxDur = tab === 'shield' ? SHIELD_SCALE : Math.max(...all.map((r) => r.durability))
  const primaryLabel = tab === 'shield' ? t.guard : tab === 'bow' ? t.perShot : t.dmg
  const count = (c: EquipmentCategory) =>
    c === 'bow' ? BOWS.length : c === 'shield' ? SHIELDS.length : MELEE_WEAPONS.filter((w) => w.category === c).length

  return (
    <div>
      <div className="tabs" role="tablist">
        {TABS.map((c) => (
          <button key={c} className="tab" role="tab" aria-selected={tab === c} onClick={() => setTab(c)}>
            <Icon name={c} />
            {t.groups[c]} <span className="note">{count(c)}</span>
          </button>
        ))}
      </div>

      <div className="tools">
        <div>
          <label htmlFor="q" style={{ color: 'var(--mute)' }}>
            {t.search}
          </label>
          <input id="q" type="search" placeholder={t.ph} value={query} onChange={(e) => setQuery(e.target.value)} />
        </div>
        <div>
          <label htmlFor="so" style={{ color: 'var(--mute)' }}>
            {t.sort}
          </label>
          <select id="so" value={sort} onChange={(e) => setSort(e.target.value as SortKey)}>
            <option value="atk">
              {primaryLabel} {t.high}
            </option>
            <option value="dur">{t.durHigh}</option>
            <option value="name">{t.az}</option>
          </select>
        </div>
        {isMelee ? (
          <div className="seg" role="group" aria-label={t.ver}>
            <button aria-pressed={version === 'pristine'} onClick={() => setVersion('pristine')}>
              {t.pristine}
            </button>
            <button aria-pressed={version === 'decayed'} onClick={() => setVersion('decayed')}>
              {t.decayed}
            </button>
          </div>
        ) : (
          <span />
        )}
      </div>

      <p className="hint">{t.wikiHint}</p>
      <div className="list">
        {rows.length ? (
          rows.map((r) => (
            <div className="row" key={r.name}>
              <div className="ic">
                <ItemImage key={r.name} name={r.name} fallback={tab} />
              </div>
              <div>
                <div className="nm">
                  <Link className="wk" to={`/${lang}/item/${itemSlug(r.name)}`}>
                    {r.name}
                  </Link>
                  <WikiLink name={r.name} className="wk-ext">
                    ↗
                  </WikiLink>
                  {r.decayed && <span className="tag">{t.decTag}</span>}
                  {r.singleVersion && <span className="tag">{t.only1}</span>}
                </div>
                {r.note && <div className="note">{r.note}</div>}
              </div>
              <Gauge label={primaryLabel} value={r.primary} max={maxPrimary} kind="dmg" suffix={r.primaryLabel} />
              <Gauge label={t.durL} value={r.durability} max={maxDur} kind="dur" />
            </div>
          ))
        ) : (
          <div className="empty">{t.none(query)}</div>
        )}
      </div>
      {tab === 'shield' && (
        <p className="note" style={{ marginTop: 10 }}>
          {t.shieldNote}
        </p>
      )}
    </div>
  )
}
