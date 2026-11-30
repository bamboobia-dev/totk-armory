import { Link } from 'react-router'
import type { Ref } from '../data/metaRefs'
import { findItem } from '../lib/items'
import { findMaterial, hasCompendiumEntry } from '../lib/materials'
import { useLang } from '../i18n'
import { wikiUrl } from '../lib/wiki'
import { ItemImage } from './ItemImage'

/** Picture + name of an item used in a combo; links to its page here, or to Zelda Wiki. */
export function RefChip({ r }: { r: Ref }) {
  const { lang, t } = useLang()

  if (r.kind === 'item') {
    const it = findItem(r.slug)
    if (!it) return null
    return (
      <Link className="rchip" to={`/${lang}/item/${it.slug}`}>
        <span className="rpic">
          <ItemImage name={it.name} fallback={it.category} />
        </span>
        <span className="rname">
          {it.name}
          {r.note && <small>{r.note}</small>}
        </span>
      </Link>
    )
  }

  if (r.kind === 'material') {
    const m = findMaterial(r.slug)
    if (!m) return null
    return (
      <Link className="rchip" to={`/${lang}/material/${m.slug}`}>
        <span className="rpic">
          <ItemImage name={m.name} fallback="fuse" disabled={!hasCompendiumEntry(m)} />
        </span>
        <span className="rname">
          {m.i18nKey ? t.forge.mats[m.i18nKey] : m.name}
          <small>
            +{m.power}
            {r.note ? ` · ${r.note}` : ''}
          </small>
        </span>
      </Link>
    )
  }

  return (
    <a className="rchip ext" href={wikiUrl(r.name)} target="_blank" rel="noopener noreferrer" title={t.wikiTip}>
      <span className="rpic">
        <ItemImage name={r.name} fallback="fuse" />
      </span>
      <span className="rname">
        {r.name} <span aria-hidden="true">↗</span>
        {r.note && <small>{r.note}</small>}
      </span>
    </a>
  )
}
