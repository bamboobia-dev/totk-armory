import { Link } from 'react-router'
import type { Dict } from '../i18n'
import { statsFor, type Item, type Version } from '../lib/items'
import { ItemImage } from './ItemImage'

interface Props {
  items: Item[]
  lang: string
  t: Dict
  version: Version
  showCategory: boolean
}

/** Picture-first browsing: one card per item. */
export function ItemGrid({ items, lang, t, version, showCategory }: Props) {
  return (
    <div className="igrid">
      {items.map((item) => {
        const s = statsFor(item, version)
        return (
          <Link className="gcard" key={item.slug} to={`/${lang}/item/${item.slug}`}>
            <div className="gimg">
              <ItemImage key={item.name} name={item.name} fallback={item.category} />
            </div>
            <div className="gname">{item.name}</div>
            {showCategory && <span className="chip">{t.groups[item.category]}</span>}
            <div className="gstats">
              <span title={item.category === 'shield' ? t.guard : t.dmg}>
                {item.category === 'shield' ? '🛡' : '⚔'} {s.primary}
              </span>
              <span title={t.durL}>⛨ {s.durability}</span>
            </div>
            {s.isDecayed && <span className="tag">{t.lookup.decTag}</span>}
          </Link>
        )
      })}
    </div>
  )
}
