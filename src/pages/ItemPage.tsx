import { Link, useParams } from 'react-router'
import { useLang } from '../i18n'
import { findItem } from '../lib/items'
import { entryUrl } from '../lib/compendium'
import { useCompendiumEntry } from '../lib/useCompendium'
import { Icon } from '../components/Icon'
import { WikiLink } from '../components/WikiLink'

/** Detail page: our stats plus the in-game compendium entry from the Hyrule Compendium API. */
export function ItemPage() {
  const { lang, t } = useLang()
  const { slug } = useParams()
  const item = findItem(slug)
  const compendium = useCompendiumEntry(item?.data.name)

  if (!item) {
    return (
      <section className="band">
        <div className="wrap">
          <p>{t.item.notFound}</p>
          <Link to={`/${lang}`}>{t.item.back}</Link>
        </div>
      </section>
    )
  }

  const { data } = item
  return (
    <section className="band">
      <div className="wrap item">
        <Link className="back" to={`/${lang}`}>
          {t.item.back}
        </Link>

        <div className="item-head">
          <div className="ic big-ic">
            <Icon name={item.category} />
          </div>
          <div>
            <p className="note">{t.groups[item.category]}</p>
            <h1>{data.name}</h1>
            <div className="links">
              <WikiLink name={data.name} className="mini dark">
                Zelda Wiki ↗
              </WikiLink>
              <a className="mini dark" href={entryUrl(data.name)} target="_blank" rel="noopener noreferrer">
                {t.item.raw}
              </a>
            </div>
          </div>
        </div>

        <div className="grid2">
          <div className="card">
            <h3>{t.item.ourStats}</h3>
            <table>
              <tbody>
                {item.kind === 'melee' && (
                  <>
                    <tr>
                      <th>{t.item.pristine}</th>
                      <td className="num">
                        {t.item.attack} {item.data.attack} · {t.durL} {item.data.durability}
                      </td>
                    </tr>
                    {item.data.decayed && (
                      <tr>
                        <th>{t.item.decayed}</th>
                        <td className="num">
                          {t.item.attack} {item.data.decayed.attack} · {t.durL} {item.data.decayed.durability}
                        </td>
                      </tr>
                    )}
                  </>
                )}
                {item.kind === 'bow' && (
                  <tr>
                    <th>{t.item.attack}</th>
                    <td className="num">
                      {item.data.attack}
                      {item.data.arrows > 1 ? ` ×${item.data.arrows}` : ''} · {t.durL} {item.data.durability}
                    </td>
                  </tr>
                )}
                {item.kind === 'shield' && (
                  <tr>
                    <th>{t.guard}</th>
                    <td className="num">
                      {item.data.guard} · {t.durL} {item.data.durability}
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
            {'note' in data && data.note && <p className="note">{t.notes[data.note]}</p>}
            {item.kind === 'bow' && item.data.arrows > 1 && <p className="note">{t.item.arrows(item.data.arrows)}</p>}
          </div>

          <div className="card">
            <h3>{t.item.compendium}</h3>
            {compendium.status === 'loading' && <p className="note">{t.item.loading}</p>}
            {compendium.status === 'error' && <p className="note">{t.item.error}</p>}
            {compendium.status === 'missing' && <p className="note">{t.item.missing}</p>}
            {compendium.status === 'ready' && (
              <>
                <p className="note">{t.item.compendiumNo(compendium.entry.id)}</p>
                <blockquote lang="en">{compendium.entry.description}</blockquote>
                <p className="note">{t.item.descNote}</p>
                {compendium.entry.properties?.effect && (
                  <p>
                    <b>{t.item.effect}:</b> {compendium.entry.properties.effect}
                  </p>
                )}
                {!!compendium.entry.common_locations?.length && (
                  <p>
                    <b>{t.item.locations}:</b> {compendium.entry.common_locations.join(', ')}
                  </p>
                )}
                {!!compendium.entry.drops?.length && (
                  <p>
                    <b>{t.item.drops}:</b> {compendium.entry.drops.join(', ')}
                  </p>
                )}
                {compendium.entry.properties?.attack != null && item.kind !== 'shield' && (
                  <p className="note">
                    {t.item.apiStats(compendium.entry.properties.attack, compendium.entry.properties.defense ?? 0)}
                  </p>
                )}
                {compendium.entry.image && (
                  <a className="mini dark" href={compendium.entry.image} target="_blank" rel="noopener noreferrer">
                    {t.item.image}
                  </a>
                )}
              </>
            )}
          </div>
        </div>
      </div>
    </section>
  )
}
