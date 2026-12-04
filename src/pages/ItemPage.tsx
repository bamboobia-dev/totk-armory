import { usePageTitle } from '../hooks/usePageTitle'
import { Link, useParams } from 'react-router'
import { useLang } from '../i18n'
import { categoryMax, findItem, neighbours, rankInCategory } from '../lib/items'
import { entryUrl } from '../lib/compendium'
import { useCompendiumEntry } from '../lib/useCompendium'
import { ItemImage } from '../components/ItemImage'
import { StatBar } from '../components/StatBar'
import { WikiLink } from '../components/WikiLink'
import { MELEE_WEAPONS } from '../data/weapons'
import { MATERIALS } from '../data/materials'
import { bestFuses } from '../lib/fuse'
import { materialSlug } from '../lib/materials'

/** Item detail: framed picture, stats with rank in type, Compendium entry, prev/next in type. */
export function ItemPage() {
  const { lang, t } = useLang()
  const { slug } = useParams()
  const item = findItem(slug)
  const compendium = useCompendiumEntry(item?.name)
  usePageTitle(item?.name)

  if (!item) {
    return (
      <section className="band">
        <div className="wrap">
          <p>{t.item.notFound}</p>
          <Link to={`/${lang}/weapons`}>{t.item.back}</Link>
        </div>
      </section>
    )
  }

  const { prev, next } = neighbours(item)
  const isShield = item.category === 'shield'
  const primaryLabel = isShield ? t.guard : item.category === 'bow' ? t.perShot : t.dmg
  const pRank = rankInCategory(item, 'primary')
  const dRank = rankInCategory(item, 'durability')
  const entry = compendium.status === 'ready' ? compendium.entry : undefined
  const melee = item.fusable ? MELEE_WEAPONS.find((w) => w.name === item.name) : undefined
  const best = melee ? bestFuses(melee, MATERIALS, 4) : []

  return (
    <section className="band">
      <div className="wrap item">
        <div className="item-nav">
          <Link className="back" to={`/${lang}/weapons?cat=${item.category}`}>
            {t.item.back}
          </Link>
          <div className="pn">
            {prev && (
              <Link to={`/${lang}/item/${prev.slug}`} title={prev.name}>
                {t.item.prev}
              </Link>
            )}
            {next && (
              <Link to={`/${lang}/item/${next.slug}`} title={next.name}>
                {t.item.next}
              </Link>
            )}
          </div>
        </div>

        <div className="item-hero">
          <div className="frame">
            <ItemImage key={item.name} name={item.name} fallback={item.category} src={entry?.image} eager />
          </div>
          <div className="item-info">
            <span className="chip">{t.groups[item.category]}</span>
            <h1>{item.name}</h1>
            {item.note && <p className="note">{t.notes[item.note]}</p>}
            {item.arrows && item.arrows > 1 && <p className="note">{t.item.arrows(item.arrows)}</p>}

            <div className="bigstats">
              <div className="bs">
                <div className="bs-top">
                  <span>{primaryLabel}</span>
                  <b>{item.primary}</b>
                </div>
                <StatBar value={item.primary} max={categoryMax(item.category, 'primary')} kind="dmg" />
                <small>
                  {t.item.rank(pRank.rank, pRank.of)}
                  {item.perArrow && item.arrows && item.arrows > 1 ? ` · ${t.item.perArrow(item.perArrow)}` : ''}
                </small>
              </div>
              <div className="bs">
                <div className="bs-top">
                  <span>{t.durL}</span>
                  <b>{item.durability}</b>
                </div>
                <StatBar value={item.durability} max={categoryMax(item.category, 'durability')} kind="dur" />
                <small>{t.item.rank(dRank.rank, dRank.of)}</small>
              </div>
            </div>

            {item.decayed && (
              <p className="decline">
                <span className="tag">{t.item.decayed}</span> {primaryLabel} {item.decayed.primary} · {t.durL}{' '}
                {item.decayed.durability}
              </p>
            )}

            <div className="actions">
              {item.fusable && (
                <Link className="cta" to={`/${lang}/forge?w=${item.slug}`}>
                  ⚒ {t.item.fuseThis}
                </Link>
              )}
              <WikiLink name={item.name} className="mini dark">
                Zelda Wiki ↗
              </WikiLink>
              <a className="mini dark" href={entryUrl(item.name)} target="_blank" rel="noopener noreferrer">
                {t.item.raw}
              </a>
            </div>
          </div>
        </div>

        {item.decayed && item.name !== 'Master Sword' && (
          <div className="card howto">
            <h2>{t.item.pristineHowH}</h2>
            <p>{t.item.pristineHow(item.name)}</p>
          </div>
        )}

        {best.length > 0 && (
          <div className="card best">
            <h2>{t.item.bestH}</h2>
            <ol className="best-list">
              {best.map(({ material: m, attack }) => (
                <li key={m.name}>
                  <Link to={`/${lang}/material/${materialSlug(m)}`}>{m.i18nKey ? t.forge.mats[m.i18nKey] : m.name}</Link>
                  <span className="note">+{m.power}</span>
                  <b>{attack}</b>
                  <Link className="mini dark" to={`/${lang}/forge?w=${item.slug}&m=${materialSlug(m)}`}>{t.item.tryIt}</Link>
                </li>
              ))}
            </ol>
            <p className="note">{t.item.bestNote}</p>
          </div>
        )}

        {compendium.status === 'error' ? (
          <p className="note offline">
            {t.item.offline} <button className="linkbtn" onClick={compendium.retry}>{t.item.retry}</button>
          </p>
        ) : compendium.status === 'missing' ? null : (
        <div className="card compendium">
          <h2>
            {t.item.compendium}
            {entry && <small className="note"> · {t.item.compendiumNo(entry.id)}</small>}
          </h2>
          {compendium.status === 'loading' && <p className="note">{t.item.loading}</p>}
          {entry && (
            <>
              <blockquote lang="en">{entry.description}</blockquote>
              <p className="note">{t.item.descNote}</p>
              {entry.properties?.effect && (
                <p>
                  <b>{t.item.effect}:</b> {entry.properties.effect}
                </p>
              )}
              {!!entry.common_locations?.length && (
                <div className="kv">
                  <b>{t.item.locations}</b>
                  <div className="chips">
                    {entry.common_locations.map((l) => (
                      <span className="chip" key={l}>
                        {l}
                      </span>
                    ))}
                  </div>
                </div>
              )}
              {!!entry.drops?.length && (
                <div className="kv">
                  <b>{t.item.drops}</b>
                  <div className="chips">
                    {entry.drops.map((d) => (
                      <span className="chip" key={d}>
                        {d}
                      </span>
                    ))}
                  </div>
                </div>
              )}
              {entry.properties?.attack != null && !isShield && (
                <p className="note">{t.item.apiStats(entry.properties.attack, entry.properties.defense ?? 0)}</p>
              )}
            </>
          )}
        </div>
        )}
      </div>
    </section>
  )
}
