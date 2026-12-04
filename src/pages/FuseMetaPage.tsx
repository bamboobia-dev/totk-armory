import { Fragment } from 'react'
import { Link } from 'react-router'
import { usePageTitle } from '../hooks/usePageTitle'
import { META } from '../data/meta'
import { ARROW_REFS, COMBO_REFS, SHIELD_REFS, type Ref } from '../data/metaRefs'
import { RefChip } from '../components/RefChip'
import { useLang } from '../i18n'

/** Alternatives ("Ruby or Sapphire or Topaz") as picture chips. */
function Alternatives({ refs, fallback }: { refs?: Ref[]; fallback: string }) {
  const { t } = useLang()
  if (!refs?.length) return <span className="cc-text">{fallback}</span>
  return (
    <span className="cc-alts">
      {refs.map((r, i) => (
        <Fragment key={i}>
          {i > 0 && <span className="cc-or">{t.meta.or}</span>}
          <RefChip r={r} />
        </Fragment>
      ))}
    </span>
  )
}

export function FuseMetaPage() {
  const { lang, t } = useLang()
  usePageTitle(t.nav.fuse)
  const meta = META[lang]

  return (
    <section className="band">
      <div className="wrap">
        <div className="page-head">
          <h1>{t.nav.fuse}</h1>
          <p className="sub-ink">{t.meta.intro}</p>
        </div>
        <h2>{t.meta.comboH}</h2>
        <div className="combo-grid">
          {meta.combos.map(([stage, base, material, result, why], i) => {
            const refs = COMBO_REFS[i]
            return (
              <article className="combo-card" key={i}>
                <span className="chip">{stage}</span>
                <div className="cc-formula">
                  <Alternatives refs={refs?.base} fallback={base} />
                  <span className="cc-plus" aria-hidden="true">
                    +
                  </span>
                  <Alternatives refs={refs?.material} fallback={material} />
                </div>
                <p className="cc-result">{result}</p>
                <p className="cc-why">{why}</p>
                {refs?.forge && (
                  <Link className="mini dark" to={`/${lang}/forge?w=${refs.forge.w}&m=${refs.forge.m}`}>
                    {t.meta.tryIt}
                  </Link>
                )}
              </article>
            )
          })}
        </div>

        <h2 className="section-gap">{t.meta.arrowH}</h2>
        <div className="combo-grid">
          {meta.arrows.map(([material, effect, when], i) => (
            <article className="combo-card" key={i}>
              <div className="cc-formula">
                <Alternatives refs={ARROW_REFS[i]} fallback={material} />
              </div>
              <p className="cc-result">{effect}</p>
              <p className="cc-why">{when}</p>
            </article>
          ))}
        </div>

        <h2 className="section-gap">{t.meta.shieldH}</h2>
        <p>{t.meta.shieldIntro}</p>
        <div className="combo-grid">
          {meta.shields.map(([combo, what, notes], i) => {
            const refs = SHIELD_REFS[i]
            const baseText = combo.split('+')[0].trim()
            return (
              <article className="combo-card" key={i}>
                <div className="cc-formula">
                  <Alternatives refs={refs?.base} fallback={baseText} />
                  <span className="cc-plus" aria-hidden="true">
                    +
                  </span>
                  <Alternatives refs={refs?.material} fallback={combo} />
                </div>
                <p className="cc-result">{what}</p>
                <p className="cc-why">{notes}</p>
              </article>
            )
          })}
        </div>
        <p className="note" style={{ marginTop: 10 }}>
          {t.meta.shieldTip}
        </p>
      </div>
    </section>
  )
}
