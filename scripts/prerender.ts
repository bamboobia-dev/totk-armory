/**
 * Writes one HTML file per page into dist/ (dist/vi/item/royal-claymore/index.html, …).
 * Each file is the built app shell with its own <title>, description, canonical and hreflang links,
 * Open Graph / Twitter tags, structured data, and real text inside #root (heading, intro, lists and
 * links) so search engines and link previews see the content before any JavaScript runs.
 * The React app replaces that text when it starts. Also writes sitemap.xml and robots.txt.
 * Page text and titles live in src/lib/seo.ts.
 */
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { DICTS, LANGS, type Lang } from '../src/i18n'
import { ITEMS } from '../src/lib/items'
import { MATERIAL_ITEMS, hasCompendiumEntry } from '../src/lib/materials'
import { imageUrl } from '../src/lib/compendium'
import { esc, seoPages, type SeoPage } from '../src/lib/seo'

const SITE = (process.env.SITE_URL ?? 'https://lookout-landing.vercel.app').replace(/\/$/, '')
const DIST = 'dist'
const shell = readFileSync(join(DIST, 'index.html'), 'utf8')

// Pictures for link previews: the Compendium image where there is one.
const IMAGES = new Map<string, string>([
  ...ITEMS.map((i) => [`/item/${i.slug}`, imageUrl(i.name)] as [string, string]),
  ...MATERIAL_ITEMS.filter(hasCompendiumEntry).map((m) => [`/material/${m.slug}`, imageUrl(m.name)] as [string, string]),
])
const pages: SeoPage[] = seoPages(SITE).map((p) => ({ ...p, image: IMAGES.get(p.path) }))

function render(page: SeoPage, lang: Lang): string {
  const t = DICTS[lang]
  const url = `${SITE}/${lang}${page.path}`
  const title = page.path === '' ? page.title[lang] : `${page.title[lang]} · ${t.brand}`
  const desc = page.description[lang]
  const image = page.image ?? `${SITE}/og.png`
  const card = page.image ? 'summary' : 'summary_large_image'
  const tags = [
    `<meta name="description" content="${esc(desc)}" />`,
    `<link rel="canonical" href="${url}" />`,
    ...LANGS.map((l) => `<link rel="alternate" hreflang="${l}" href="${SITE}/${l}${page.path}" />`),
    `<link rel="alternate" hreflang="x-default" href="${SITE}/vi${page.path}" />`,
    `<meta property="og:type" content="website" />`,
    `<meta property="og:site_name" content="${t.brand}" />`,
    `<meta property="og:title" content="${esc(title)}" />`,
    `<meta property="og:description" content="${esc(desc)}" />`,
    `<meta property="og:url" content="${url}" />`,
    `<meta property="og:image" content="${esc(image)}" />`,
    `<meta property="og:locale" content="${lang === 'vi' ? 'vi_VN' : 'en_US'}" />`,
    `<meta name="twitter:card" content="${card}" />`,
    `<meta name="twitter:title" content="${esc(title)}" />`,
    `<meta name="twitter:description" content="${esc(desc)}" />`,
    `<meta name="twitter:image" content="${esc(image)}" />`,
    ...page.jsonLd[lang].map((d) => `<script type="application/ld+json">${JSON.stringify(d).replace(/</g, '\\u003c')}</script>`),
  ].join('\n    ')
  return shell
    .replace(/<html lang="[^"]*">/, `<html lang="${lang}">`)
    .replace(/<title>.*?<\/title>/, `<title>${esc(title)}</title>`)
    .replace(/\s*<meta name="description"[^>]*>/, '')
    .replace('<!--seo-->', tags)
    .replace('<div id="root"></div>', `<div id="root">${page.body[lang]}</div>`)
}

let count = 0
for (const page of pages) {
  for (const lang of LANGS) {
    const file = join(DIST, lang, page.path, 'index.html')
    mkdirSync(dirname(file), { recursive: true })
    writeFileSync(file, render(page, lang))
    count++
  }
}

// Root: default (Vietnamese) home; the app redirects to the remembered language.
writeFileSync(join(DIST, 'index.html'), render(pages[0], 'vi').replace(`<link rel="canonical" href="${SITE}/vi" />`, `<link rel="canonical" href="${SITE}/" />`))

const urls = pages.flatMap((p) => LANGS.map((l) => `${SITE}/${l}${p.path}`))
writeFileSync(
  join(DIST, 'sitemap.xml'),
  `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls
    .map((u) => `  <url><loc>${u}</loc></url>`)
    .join('\n')}\n</urlset>\n`,
)
writeFileSync(join(DIST, 'robots.txt'), `User-agent: *\nAllow: /\nSitemap: ${SITE}/sitemap.xml\n`)

console.log(`prerendered ${count} pages, sitemap with ${urls.length} URLs`)
