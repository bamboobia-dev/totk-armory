import { usePageTitle } from '../hooks/usePageTitle'
import { Link, useParams } from 'react-router'
import { useLang } from '../i18n'
import { MAX_FUSE_POWER, findMaterial, hasCompendiumEntry, materialRank } from '../lib/materials'
import { droppedBy } from '../lib/compendium'
import { useCompendiumEntry, useMonsters } from '../lib/useCompendium'
import { ItemImage } from '../components/ItemImage'
import { StatBar } from '../components/StatBar'
import { WikiLink } from '../components/WikiLink'

/** Material detail: Fuse Attack and rank, monsters that drop it (with their locations), Compendium text. */
export function MaterialPage() {
  const { lang, t } = useLang()
  const { slug } = useParams()
  const m = findMaterial(slug)
  const hasEntry = !!m && hasCompendiumEntry(m)
  const compendium = useCompendiumEntry(hasEntry ? m.name : undefined)
  const monsters = useMonsters()
  usePageTitle(m ? (m.i18nKey ? t.forge.mats[m.i18nKey] : m.name) : undefined)

  if (!m) {
    return (
      <section className="band">
        <div className="wrap">
          <p>{t.item.notFound}</p>
          <Link to={`/${lang}/materials`}>{t.materials.back}</Link>
        </div>
      </section>
    )
  }

  const label = m.i18nKey ? t.forge.mats[m.i18nKey] : m.name
  const rank = materialRank(m)
  const entry = compendium.status === 'ready' ? compendium.entry : undefined
  const drops = monsters.status === 'ready' ? droppedBy(m.name, monsters.monsters) : []

  return (
    <section className="band">
      <div className="wrap item">
        <div className="item-nav">
          <Link className="back" to={`/${lang}/materials`}>
            {t.materials.back}
          </Link>
        </div>

        <div className="item-hero">
          <div className="frame">
            <ItemImage key={m.slug} name={m.name} fallback="fuse" src={entry?.image} disabled={!hasEntry} eager />
          </div>
          <div className="item-info">
            <span className="chip">{t.forge.mgroup[m.group]}</span>
            <h1>{label}</h1>
            {m.tag && <p className="note">{t.materials.tags[m.tag]}</p>}
            {m.breaksAfterOneHit && <p className="note">{t.forge.gibdoBreak}</p>}
            {m.noStrongFusion && <p className="note">{t.forge.gibdo}</p>}
            {m.fuseOnSpotOnly && <p className="note">{t.forge.fluxNote}</p>}

            <div className="bigstats one">
              <div className="bs">
                <div className="bs-top">
                  <span>{t.materials.power}</span>
                  <b>+{m.power}</b>
                </div>
                <StatBar value={m.power} max={MAX_FUSE_POWER} kind="dmg" />
                <small>{t.materials.rank(rank.rank, rank.of)}</small>
              </div>
            </div>

            <div className="actions">
              <Link className="cta" to={`/${lang}/forge?m=${m.slug}`}>
                ⚒ {t.materials.fuseThis}
              </Link>
              {!m.noWikiPage && (
                <WikiLink name={m.name} className="mini dark">
                  Zelda Wiki ↗
                </WikiLink>
              )}
            </div>
          </div>
        </div>

        {hasEntry && monsters.status !== 'error' && (
          <div className="card howto">
            <h2>{t.materials.droppedBy}</h2>
            {monsters.status === 'loading' && <p className="note">{t.materials.droppedByLoading}</p>}
            {monsters.status === 'ready' && drops.length === 0 && <p className="note">{t.materials.droppedByNone}</p>}
            {drops.length > 0 && (
              <ul className="drops">
                {drops.map((mon) => (
                  <li key={mon.id}>
                    <b className="cap">{mon.name}</b>
                    {!!mon.common_locations?.length && (
                      <div className="chips">
                        {mon.common_locations.map((l) => (
                          <span className="chip" key={l}>
                            {l}
                          </span>
                        ))}
                      </div>
                    )}
                  </li>
                ))}
              </ul>
            )}
          </div>
        )}

        {hasEntry && (compendium.status === 'error' || monsters.status === 'error') && (
          <p className="note offline">
            {t.item.offline}{' '}
            <button className="linkbtn" onClick={() => { compendium.retry(); monsters.retry() }}>{t.item.retry}</button>
          </p>
        )}
        {!(hasEntry && compendium.status === 'error') && (
        <div className="card compendium">
          <h2>
            {t.item.compendium}
            {entry && <small className="note"> · {t.item.compendiumNo(entry.id)}</small>}
          </h2>
          {!hasEntry && <p className="note">{t.materials.noEntry}</p>}
          {hasEntry && compendium.status === 'loading' && <p className="note">{t.item.loading}</p>}
          {hasEntry && compendium.status === 'missing' && <p className="note">{t.item.missing}</p>}
          {entry && (
            <>
              <blockquote lang="en">{entry.description}</blockquote>
              <p className="note">{t.item.descNote}</p>
              {entry.cooking_effect && (
                <p>
                  <b>{t.materials.cooking}:</b> {entry.cooking_effect}
                </p>
              )}
              {!!entry.common_locations?.length && (
                <div className="kv">
                  <b>{t.materials.foundAt}</b>
                  <div className="chips">
                    {entry.common_locations.map((l) => (
                      <span className="chip" key={l}>
                        {l}
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </>
          )}
        </div>
        )}
      </div>
    </section>
  )
}
