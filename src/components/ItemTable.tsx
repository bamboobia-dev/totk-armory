import { Link } from 'react-router'
import type { Dict } from '../i18n'
import { categoryMax, statsFor, type Item, type SortKey, type Version } from '../lib/items'
import { ItemImage } from './ItemImage'
import { StatBar } from './StatBar'
import { WikiLink } from './WikiLink'
import type { SortDir } from '../lib/items'

interface Props {
  items: Item[]
  lang: string
  t: Dict
  version: Version
  sort: SortKey
  dir: SortDir
  showCategory: boolean
  showDecayed: boolean
  primaryLabel: string
  onSort: (key: SortKey) => void
}

/**
 * Lookup results. Desktop: a table with sortable column headers.
 * Phones: the same rows collapse to ~72px (picture, name, two numbers with thin bars).
 */
export function ItemTable({ items, lang, t, version, sort, dir, showCategory, showDecayed, primaryLabel, onSort }: Props) {
  const arrow = (key: SortKey) => (sort === key ? (dir === 'asc' ? ' ▲' : ' ▼') : '')
  const ariaSort = (key: SortKey) => (sort === key ? (dir === 'asc' ? 'ascending' : 'descending') : 'none')

  return (
    <div className={`itable${showDecayed ? ' with-dec' : ''}`} role="table">
      <div className="ihead" role="row">
        <span role="columnheader" />
        <button role="columnheader" aria-sort={ariaSort('name')} onClick={() => onSort('name')}>
          {t.lookup.colName}
          {arrow('name')}
        </button>
        <button role="columnheader" aria-sort={ariaSort('primary')} onClick={() => onSort('primary')} className="num">
          {primaryLabel}
          {arrow('primary')}
        </button>
        <button role="columnheader" aria-sort={ariaSort('durability')} onClick={() => onSort('durability')} className="num">
          {t.durL}
          {arrow('durability')}
        </button>
        {showDecayed && (
          <span role="columnheader" className="num">
            {t.lookup.colDecayed}
          </span>
        )}
      </div>

      {items.map((item) => {
        const s = statsFor(item, version)
        const isShield = item.category === 'shield'
        return (
          <div className="irow" role="row" key={item.slug}>
            <div className="thumb" role="cell">
              <ItemImage key={item.name} name={item.name} fallback={item.category} />
            </div>
            <div className="iname" role="cell">
              <Link to={`/${lang}/item/${item.slug}`} className="nm-link">
                {item.name}
              </Link>
              <WikiLink name={item.name} className="wk-ext">
                Wiki ↗
              </WikiLink>
              <div className="meta-line">
                {showCategory && <span className="chip">{t.groups[item.category]}</span>}
                {s.isDecayed && <span className="tag">{t.lookup.decTag}</span>}
                {version === 'decayed' && !item.decayed && <span className="tag soft">{t.lookup.onlyOne}</span>}
                {item.note && <span className="note">{t.notes[item.note]}</span>}
                {!item.note && item.arrows && item.arrows > 1 && <span className="note">{t.lookup.multi(item.arrows)}</span>}
              </div>
            </div>
            <div className="stat" role="cell">
              <span className="v">
                <small className="m-lab">{isShield ? '🛡' : '⚔'}</small>
                {s.primary}
                {item.arrows && item.arrows > 1 && <small className="sub">{` ${item.perArrow}×${item.arrows}`}</small>}
                {showCategory && isShield && <small className="sub"> Guard</small>}
              </span>
              <StatBar value={s.primary} max={categoryMax(item.category, 'primary')} kind="dmg" />
            </div>
            <div className="stat" role="cell">
              <span className="v">
                <small className="m-lab">⛨</small>
                {s.durability}
              </span>
              <StatBar value={s.durability} max={categoryMax(item.category, 'durability')} kind="dur" />
            </div>
            {showDecayed && (
              <div className="dec num" role="cell">
                {item.decayed ? `${item.decayed.primary} / ${item.decayed.durability}` : t.lookup.noDecayed}
              </div>
            )}
          </div>
        )
      })}
    </div>
  )
}
