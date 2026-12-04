/**
 * Writes one HTML file per page into dist/ (dist/vi/item/royal-claymore/index.html, …).
 * Each file is the built app shell with its own <title>, description, canonical link and
 * Open Graph / Twitter tags, so shared links show a preview and search engines can read
 * every page. The React app still renders the page in the browser.
 * Also writes sitemap.xml and robots.txt.
 */
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { DICTS, LANGS, type Lang } from '../src/i18n'
import { ITEMS } from '../src/lib/items'
import { MATERIAL_ITEMS, hasCompendiumEntry } from '../src/lib/materials'
import { imageUrl } from '../src/lib/compendium'

const SITE = (process.env.SITE_URL ?? 'https://lookout-landing.vercel.app').replace(/\/$/, '')
const DIST = 'dist'
const shell = readFileSync(join(DIST, 'index.html'), 'utf8')

interface Page {
  path: string // without language, e.g. "/item/royal-claymore" or ""
  title: Record<Lang, string>
  description: Record<Lang, string>
  image?: string
}

const esc = (s: string) =>
  s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')

const both = (f: (lang: Lang) => string): Record<Lang, string> => ({ vi: f('vi'), en: f('en') })

const pages: Page[] = [
  {
    path: '',
    title: both((l) => DICTS[l].lookup.h),
    description: both((l) => DICTS[l].lookup.sub),
  },
  {
    path: '/materials',
    title: both((l) => DICTS[l].materials.h),
    description: both((l) => DICTS[l].materials.sub),
  },
  {
    path: '/forge',
    title: both((l) => DICTS[l].forge.h),
    description: both((l) => DICTS[l].forge.sub),
  },
  {
    path: '/fuse',
    title: both((l) => DICTS[l].nav.fuse),
    description: both((l) => DICTS[l].meta.shieldIntro),
  },
  {
    path: '/cooking',
    title: both((l) => DICTS[l].cooking.h),
    description: both((l) => DICTS[l].cooking.sub),
  },
  {
    path: '/armor',
    title: both((l) => DICTS[l].armor.h),
    description: both((l) => DICTS[l].armor.sub),
  },
  {
    path: '/map',
    title: both((l) => DICTS[l].map.h),
    description: both((l) => DICTS[l].map.sub),
  },
  {
    path: '/mechanics',
    title: both((l) => DICTS[l].mechH),
    description: both((l) => DICTS[l].mech.map((c) => c.points[0]).join(' ')),
  },
  ...ITEMS.map(
    (i): Page => ({
      path: `/item/${i.slug}`,
      title: both(() => i.name),
      description: both((l) => {
        const t = DICTS[l]
        const primary = i.category === 'shield' ? t.guard : i.category === 'bow' ? t.perShot : t.dmg
        const dec = i.decayed ? ` · ${t.item.decayed}: ${i.decayed.primary} / ${i.decayed.durability}` : ''
        const note = i.note ? ` · ${t.notes[i.note]}` : ''
        return `${t.groups[i.category]} · ${primary} ${i.primary} · ${t.durL} ${i.durability}${dec}${note}`
      }),
      image: imageUrl(i.name),
    }),
  ),
  ...MATERIAL_ITEMS.map(
    (m): Page => ({
      path: `/material/${m.slug}`,
      title: both((l) => (m.i18nKey ? DICTS[l].forge.mats[m.i18nKey] : m.name)),
      description: both((l) => {
        const t = DICTS[l]
        const tag = m.tag ? ` · ${t.materials.tags[m.tag]}` : ''
        return `${t.materials.power} +${m.power} · ${t.forge.mgroup[m.group]}${tag}`
      }),
      image: hasCompendiumEntry(m) ? imageUrl(m.name) : undefined,
    }),
  ),
]

function render(page: Page, lang: Lang): string {
  const t = DICTS[lang]
  const url = `${SITE}/${lang}${page.path}`
  const title = `${page.title[lang]} · ${t.brand}`
  const desc = page.description[lang]
  const image = page.image ?? `${SITE}/og.png`
  const card = page.image ? 'summary' : 'summary_large_image'
  const tags = [
    `<meta name="description" content="${esc(desc)}" />`,
    `<link rel="canonical" href="${url}" />`,
    ...LANGS.map((l) => `<link rel="alternate" hreflang="${l}" href="${SITE}/${l}${page.path}" />`),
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
  ].join('\n    ')
  return shell
    .replace(/<html lang="[^"]*">/, `<html lang="${lang}">`)
    .replace(/<title>.*?<\/title>/, `<title>${esc(title)}</title>`)
    .replace(/\s*<meta name="description"[^>]*>/, '')
    .replace('<!--seo-->', tags)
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

// Root: default (Vietnamese) tags; the app redirects to the remembered language.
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
