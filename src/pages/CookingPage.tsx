import { Fragment } from 'react'
import { usePageTitle } from '../hooks/usePageTitle'
import { RECIPE_GROUPS, RECIPES } from '../data/recipes'
import { RefChip } from '../components/RefChip'
import { useLang } from '../i18n'

export function CookingPage() {
  const { lang, t } = useLang()
  usePageTitle(t.nav.cooking)

  return (
    <section className="band">
      <div className="wrap">
        <h1>{t.cooking.h}</h1>
        <p>{t.cooking.sub}</p>

        <nav className="cook-jump" aria-label={t.cooking.h}>
          {RECIPE_GROUPS.map((g) => (
            <a key={g} className="cook-pill" href={`#cook-${g}`}>
              {t.cooking.groups[g]}
            </a>
          ))}
        </nav>

        {RECIPE_GROUPS.map((g) => (
          <Fragment key={g}>
            <h3 className="section-gap" id={`cook-${g}`}>
              {t.cooking.groups[g]}
            </h3>
            <div className="combo-grid">
              {RECIPES.filter((r) => r.group === g).map((r, i) => (
                <article className="combo-card" key={i}>
                  <span className="chip">{r.dish}</span>
                  <div className="cc-formula">
                    {r.ings.map(([name, n], j) => (
                      <Fragment key={name}>
                        {j > 0 && (
                          <span className="cc-plus" aria-hidden="true">
                            +
                          </span>
                        )}
                        <span className="cook-ing">
                          <span className="cook-n" aria-label={`${n}×`}>
                            ×{n}
                          </span>
                          <RefChip r={{ kind: 'ext', name, note: r.hint?.[name]?.[lang] }} />
                        </span>
                      </Fragment>
                    ))}
                  </div>
                  <p className="cc-result">{r.result[lang]}</p>
                  {r.tip && <p className="cc-why">{r.tip[lang]}</p>}
                  <a className="cook-src" href={r.source.url} target="_blank" rel="noopener noreferrer">
                    {t.cooking.source}: {r.source.label} ↗
                  </a>
                </article>
              ))}
            </div>
          </Fragment>
        ))}

        <h3 className="section-gap">{t.cooking.tipsH}</h3>
        <ul className="cook-tips">
          {t.cooking.tips.map((tip) => (
            <li key={tip}>{tip}</li>
          ))}
        </ul>
        <p className="note">{t.cooking.note}</p>
      </div>
    </section>
  )
}
