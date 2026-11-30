import { usePageTitle } from '../hooks/usePageTitle'
import { useDeferredValue, useMemo } from 'react'
import { useLang } from '../i18n'
import { CATEGORIES, ITEMS, TRAIT_FILTERS, queryItems, type SortKey } from '../lib/items'
import { defaultDir, useLookupQuery } from '../hooks/useLookupQuery'
import { Icon } from '../components/Icon'
import { ItemTable } from '../components/ItemTable'
import { ItemGrid } from '../components/ItemGrid'
import type { EquipmentCategory } from '../data/types'

const TABS: (EquipmentCategory | 'all')[] = ['all', ...CATEGORIES]
const MELEE = new Set<string>(['one', 'two', 'spear'])

export function LookupPage() {
  const { lang, t } = useLang()
  usePageTitle(t.lookup.h)
  const [state, update] = useLookupQuery()
  const searching = state.q.trim().length > 0
  const effectiveCategory = searching ? 'all' : state.category
  // Typing stays responsive on slow phones: the list re-renders with the deferred query.
  const deferred = useDeferredValue(state)
  const items = useMemo(() => queryItems(deferred), [deferred])

  const primaryLabel =
    effectiveCategory === 'shield' ? t.guard : effectiveCategory === 'bow' ? t.perShot : t.dmg
  const showDecayed = effectiveCategory === 'all' || MELEE.has(effectiveCategory)
  const filtersApply = effectiveCategory === 'all' || effectiveCategory !== 'shield' || state.traits.length > 0

  const onSort = (key: SortKey) =>
    update(state.sort === key ? { dir: state.dir === 'asc' ? 'desc' : 'asc' } : { sort: key, dir: defaultDir(key) })
  const toggleTrait = (tr: (typeof TRAIT_FILTERS)[number]) =>
    update({ traits: state.traits.includes(tr) ? state.traits.filter((x) => x !== tr) : [...state.traits, tr] })
  const count = (c: EquipmentCategory | 'all') => (c === 'all' ? ITEMS.length : ITEMS.filter((i) => i.category === c).length)

  return (
    <section className="band">
      <div className="wrap">
        <div className="page-head">
          <h1>{t.lookup.h}</h1>
          <p className="sub-ink">{t.lookup.sub}</p>
        </div>

        <div className="searchbox">
          <label htmlFor="q" className="sr-only">
            {t.lookup.searchLabel}
          </label>
          <input
            id="q"
            type="search"
            placeholder={t.lookup.searchPh}
            value={state.q}
            onChange={(e) => update({ q: e.target.value })}
            autoComplete="off"
          />
          {searching && (
            <button className="clear" onClick={() => update({ q: '' })}>
              {t.lookup.clear}
            </button>
          )}
        </div>

        <div className="tabs" role="tablist" aria-label={t.lookup.h}>
          {TABS.map((c) => (
            <button
              key={c}
              className="tab"
              role="tab"
              aria-selected={!searching && state.category === c}
              disabled={searching}
              onClick={() => update({ category: c })}
            >
              {c !== 'all' && <Icon name={c} />}
              {t.groups[c]} <span className="note">{count(c)}</span>
            </button>
          ))}
        </div>

        <div className="toolbar">
          <label className="sel">
            <span>{t.lookup.sortLabel}</span>
            <select
              value={`${state.sort}:${state.dir}`}
              onChange={(e) => {
                const [sort, dir] = e.target.value.split(':') as [SortKey, 'asc' | 'desc']
                update({ sort, dir })
              }}
            >
              <option value="primary:desc">{effectiveCategory === 'shield' ? t.lookup.sortGuard : t.lookup.sortPrimary}</option>
              <option value="durability:desc">{t.lookup.sortDurability}</option>
              <option value="name:asc">{t.lookup.sortName}</option>
            </select>
          </label>

          {showDecayed && (
            <div className="seg" role="group" aria-label={t.lookup.versionLabel} title={t.lookup.versionHelp}>
              <button aria-pressed={state.version === 'pristine'} onClick={() => update({ version: 'pristine' })}>
                {t.lookup.pristine}
              </button>
              <button aria-pressed={state.version === 'decayed'} onClick={() => update({ version: 'decayed' })}>
                {t.lookup.decayed}
              </button>
            </div>
          )}

          <div className="seg small" role="group" aria-label="View">
            <button aria-pressed={state.view === 'list'} onClick={() => update({ view: 'list' })}>
              ☰ {t.lookup.viewList}
            </button>
            <button aria-pressed={state.view === 'grid'} onClick={() => update({ view: 'grid' })}>
              ▦ {t.lookup.viewGrid}
            </button>
          </div>
        </div>
        {showDecayed && (
          <details className="hint">
            <summary>{t.lookup.versionWhat}</summary>
            {t.lookup.versionHelp}
          </details>
        )}

        {filtersApply && (
          <div className="chips" role="group" aria-label={t.lookup.filtersLabel}>
            <span className="chips-label">{t.lookup.filtersLabel}:</span>
            {TRAIT_FILTERS.map((tr) => (
              <button key={tr} className="fchip" aria-pressed={state.traits.includes(tr)} onClick={() => toggleTrait(tr)}>
                {t.lookup.traits[tr]}
              </button>
            ))}
          </div>
        )}

        <p className="count" aria-live="polite">
          {searching ? t.lookup.searching(items.length) : t.lookup.count(items.length)}
        </p>

        {items.length === 0 ? (
          <div className="empty">{searching ? t.lookup.none(state.q) : t.lookup.noneFiltered}</div>
        ) : state.view === 'grid' ? (
          <ItemGrid items={items} lang={lang} t={t} version={state.version} showCategory={effectiveCategory === 'all'} />
        ) : (
          <ItemTable
            items={items}
            lang={lang}
            t={t}
            version={state.version}
            sort={state.sort}
            dir={state.dir}
            showCategory={effectiveCategory === 'all'}
            showDecayed={showDecayed}
            primaryLabel={primaryLabel}
            onSort={onSort}
          />
        )}
        {effectiveCategory === 'shield' && <p className="note" style={{ marginTop: 10 }}>{t.lookup.shieldNote}</p>}
      </div>
    </section>
  )
}
