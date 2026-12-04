import { Link } from 'react-router'
import { usePageTitle } from '../hooks/usePageTitle'
import { useLang } from '../i18n'
import { COUNTS } from '../data/counts'

/** Home: what the site is, the tools with their counts, and a few common questions (also for search). */
export function HomePage() {
  const { t, lang } = useLang()
  const h = t.home
  usePageTitle(undefined)
  const tools = [
    { key: 'weapons', n: COUNTS.weapons, to: 'weapons' },
    { key: 'forge', n: COUNTS.materials, to: 'materials' },
    { key: 'cooking', n: COUNTS.recipes, to: 'cooking' },
    { key: 'korok', n: COUNTS.seeds, to: 'map' },
    { key: 'shrine', n: COUNTS.shrines, to: 'map?t=shrine' },
    { key: 'armor', n: COUNTS.armor, to: 'armor' },
  ] as const

  return (
    <>
      <section className="home-hero band">
        <svg className="contours" aria-hidden="true" viewBox="0 0 600 520" preserveAspectRatio="xMaxYMin slice">
          <g fill="none" stroke="currentColor" strokeWidth="1">
            <path d="M60 40c120 40 220 10 330 70s120 160 60 240-200 80-260 160" />
            <path d="M100 80c100 30 190 10 280 60s100 130 50 200-170 70-220 140" />
            <path d="M140 120c80 20 160 10 230 50s80 100 40 160-140 60-180 120" />
            <path d="M180 160c60 15 130 10 180 40s60 70 30 120-110 50-140 100" />
          </g>
        </svg>
        <div className="wrap">
          <p className="eyebrow">{h.eyebrow}</p>
          <h1 className="home-h">{h.h}</h1>
          <p className="home-lead">{h.lead}</p>
          <div className="actions">
            <Link className="cta" to={`/${lang}/map`}>{h.ctaMap}</Link>
            <Link className="cta ghost" to={`/${lang}/weapons`}>{h.ctaWeapons}</Link>
          </div>
        </div>
      </section>

      <section className="band home-tools" aria-labelledby="tools-h">
        <div className="wrap">
          <h2 id="tools-h" className="sr-only">{h.toolsH}</h2>
          <ul className="ledger">
            {tools.map((x) => (
              <li key={x.key}>
                <Link to={`/${lang}/${x.to}`}>
                  <span className="ledger-n">{x.n.toLocaleString(lang === 'vi' ? 'vi-VN' : 'en-US')}</span>
                  <b>{h.tools[x.key][0]}</b>
                  <small>{h.tools[x.key][1]}</small>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="band home-faq" aria-labelledby="faq-h">
        <div className="wrap">
          <h2 id="faq-h">{h.faqH}</h2>
          <div className="faq">
            {h.faq.map(([q, a]) => (
              <div key={q}>
                <h3>{q}</h3>
                <p>{a}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </>
  )
}
