/**
 * Search text for the prerendered pages (used by scripts/prerender.ts only, never by the app bundle).
 * Each page gets a title that leads with what people search for, a description, real text in the page
 * body (heading, intro, crawlable lists and links) and structured data. React replaces the body text
 * when the app starts, so this only has to be correct and readable, not pretty.
 */
import { DICTS, type Lang } from '../i18n'
import { ITEMS, type Item } from './items'
import { MATERIAL_ITEMS, type MaterialItem } from './materials'
import { MELEE_WEAPONS } from '../data/weapons'
import { MATERIALS } from '../data/materials'
import { bestFuses } from './fuse'
import { ARMOR_SETS } from '../data/armorSets'
import { PIECES, setName, sourcesFor, spotsFor } from './armor'
import { COUNTS } from '../data/counts'

export interface SeoPage {
  /** Path without the language, e.g. "/item/royal-claymore" or "" for home. */
  path: string
  title: Record<Lang, string>
  description: Record<Lang, string>
  body: Record<Lang, string>
  jsonLd: Record<Lang, object[]>
  image?: string
}

export const esc = (s: string) =>
  s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')
const both = <T,>(f: (lang: Lang) => T): Record<Lang, T> => ({ vi: f('vi'), en: f('en') })
const nf = (lang: Lang, n: number) => n.toLocaleString(lang === 'vi' ? 'vi-VN' : 'en-US')

const MAIN: [string, (l: Lang) => string][] = [
  ['/weapons', (l) => DICTS[l].nav.lookup],
  ['/forge', (l) => DICTS[l].nav.forge],
  ['/materials', (l) => DICTS[l].nav.materials],
  ['/fuse', (l) => DICTS[l].nav.fuse],
  ['/cooking', (l) => DICTS[l].nav.cooking],
  ['/map', (l) => DICTS[l].nav.map],
  ['/armor', (l) => DICTS[l].nav.armor],
  ['/mechanics', (l) => DICTS[l].nav.mechanics],
]

/** Page frame: site link, links to every tool, then the page's own text. */
function frame(lang: Lang, h1: string, intro: string, rest = ''): string {
  const t = DICTS[lang]
  const nav = MAIN.map(([p, label]) => `<a href="/${lang}${p}">${esc(label(lang))}</a>`).join(' · ')
  return `<div class="prerender"><p><a href="/${lang}">${esc(t.brand)}</a> · ${nav}</p><h1>${esc(h1)}</h1><p>${esc(intro)}</p>${rest}</div>`
}

const ul = (items: string[]) => `<ul>${items.map((i) => `<li>${i}</li>`).join('')}</ul>`

function breadcrumbs(lang: Lang, site: string, trail: [string, string][]): object {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: trail.map(([name, path], i) => ({ '@type': 'ListItem', position: i + 1, name, item: `${site}/${lang}${path}` })),
  }
}

function itemPage(i: Item, site: string): SeoPage {
  const melee = i.fusable ? MELEE_WEAPONS.find((w) => w.name === i.name) : undefined
  const best = melee ? bestFuses(melee, MATERIALS, 3) : []
  const label = (l: Lang) => {
    const t = DICTS[l]
    return i.category === 'shield' ? t.guard : i.category === 'bow' ? t.perShot : t.dmg
  }
  return {
    path: `/item/${i.slug}`,
    title: {
      vi: `${i.name} (TOTK): ${label('vi').toLowerCase()} ${i.primary}, độ bền ${i.durability}`,
      en: `${i.name} (TOTK): ${i.primary} ${label('en').toLowerCase()}, ${i.durability} durability`,
    },
    description: both((l) => {
      const t = DICTS[l]
      const dec = i.decayed ? ` · ${t.item.decayed}: ${i.decayed.primary} / ${i.decayed.durability}` : ''
      const note = i.note ? ` · ${t.notes[i.note]}` : ''
      const fuse = best[0] ? (l === 'vi' ? ` · Gắn ${best[0].material.name}: ${best[0].attack}` : ` · With ${best[0].material.name}: ${best[0].attack}`) : ''
      return `Zelda: Tears of the Kingdom · ${t.groups[i.category]} · ${label(l)} ${i.primary} · ${t.durL} ${i.durability}${dec}${note}${fuse}`
    }),
    body: both((l) => {
      const t = DICTS[l]
      const facts = [
        `${esc(t.groups[i.category])}`,
        `${esc(label(l))}: ${i.primary}`,
        `${esc(t.durL)}: ${i.durability}`,
        ...(i.decayed ? [`${esc(t.item.decayed)}: ${i.decayed.primary} / ${i.decayed.durability}`] : []),
        ...(i.note ? [esc(t.notes[i.note])] : []),
      ]
      const fuse = best.length
        ? `<h2>${esc(t.item.bestH)}</h2>${ul(best.map((b) => `${esc(b.material.name)} (+${b.material.power}): ${b.attack}`))}`
        : ''
      return frame(l, i.name, `${i.name} · Zelda: Tears of the Kingdom`, ul(facts) + fuse)
    }),
    jsonLd: both((l) => [breadcrumbs(l, site, [[DICTS[l].nav.lookup, '/weapons'], [i.name, `/item/${i.slug}`]])]),
  }
}

function materialPage(m: MaterialItem, site: string): SeoPage {
  const name = (l: Lang) => (m.i18nKey ? DICTS[l].forge.mats[m.i18nKey] : m.name)
  return {
    path: `/material/${m.slug}`,
    title: { vi: `${name('vi')} (TOTK): Fuse +${m.power}`, en: `${name('en')} (TOTK): +${m.power} Fuse attack` },
    description: both((l) => {
      const t = DICTS[l]
      const tag = m.tag ? ` · ${t.materials.tags[m.tag]}` : ''
      return `Zelda: Tears of the Kingdom · ${t.materials.power} +${m.power} · ${t.forge.mgroup[m.group]}${tag}`
    }),
    body: both((l) => {
      const t = DICTS[l]
      return frame(l, name(l), `${t.materials.power} +${m.power} · ${t.forge.mgroup[m.group]} · Zelda: Tears of the Kingdom`)
    }),
    jsonLd: both((l) => [breadcrumbs(l, site, [[DICTS[l].nav.materials, '/materials'], [name(l), `/material/${m.slug}`]])]),
  }
}

export function seoPages(site: string): SeoPage[] {
  const home: SeoPage = {
    path: '',
    title: {
      vi: 'Lookout Landing: tra cứu Zelda Tears of the Kingdom (TOTK) bằng tiếng Việt',
      en: 'Lookout Landing: Zelda Tears of the Kingdom (TOTK) weapons, Fuse, Korok map & armor',
    },
    description: both((l) => DICTS[l].home.lead),
    body: both((l) => {
      const h = DICTS[l].home
      const tools = ul(MAIN.map(([p, label]) => `<a href="/${l}${p}">${esc(label(l))}</a>: ${esc(DICTS[l].navDesc[p.slice(1) as keyof typeof DICTS.vi.navDesc] ?? '')}`))
      const faq = `<h2>${esc(h.faqH)}</h2>` + h.faq.map(([q, a]) => `<h3>${esc(q)}</h3><p>${esc(a)}</p>`).join('')
      return frame(l, h.h, h.lead, tools + faq)
    }),
    jsonLd: both((l) => [
      { '@context': 'https://schema.org', '@type': 'WebSite', name: 'Lookout Landing', url: `${site}/${l}`, inLanguage: l, description: DICTS[l].home.lead },
      {
        '@context': 'https://schema.org',
        '@type': 'FAQPage',
        mainEntity: DICTS[l].home.faq.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })),
      },
    ]),
  }

  const simple = (
    path: string,
    title: Record<Lang, string>,
    h1: (l: Lang) => string,
    intro: (l: Lang) => string,
    rest: (l: Lang) => string = () => '',
  ): SeoPage => ({
    path,
    title,
    description: both(intro),
    body: both((l) => frame(l, h1(l), intro(l), rest(l))),
    jsonLd: both(() => []),
  })

  const weapons = simple(
    '/weapons',
    { vi: `Vũ khí TOTK: sát thương, độ bền ${COUNTS.weapons} vũ khí, cung, khiên`, en: `TOTK weapons list: damage and durability of all ${COUNTS.weapons} weapons, bows and shields` },
    (l) => DICTS[l].lookup.h,
    (l) => `${DICTS[l].lookup.sub} Zelda: Tears of the Kingdom.`,
    (l) => {
      const t = DICTS[l]
      return ul(ITEMS.map((i) => `<a href="/${l}/item/${i.slug}">${esc(i.name)}</a>: ${esc(t.groups[i.category])}, ${i.primary} / ${i.durability}`))
    },
  )
  const materials = simple(
    '/materials',
    { vi: `Nguyên liệu Fuse TOTK: sát thương của ${COUNTS.materials} món`, en: `TOTK Fuse materials: attack power of all ${COUNTS.materials}` },
    (l) => DICTS[l].materials.h,
    (l) => DICTS[l].materials.sub,
    (l) => ul(MATERIAL_ITEMS.map((m) => `<a href="/${l}/material/${m.slug}">${esc(m.i18nKey ? DICTS[l].forge.mats[m.i18nKey] : m.name)}</a>: +${m.power}`)),
  )
  const armor = simple(
    '/armor',
    { vi: 'Giáp TOTK: vị trí và cách lấy mọi bộ giáp', en: 'TOTK armor guide: every set, where it is and how to get it' },
    (l) => DICTS[l].armor.h,
    (l) => DICTS[l].armor.sub,
    (l) =>
      ARMOR_SETS.map((s) => {
        const pieces = s.pieces.map((id) => {
          const chest = spotsFor(id).find((x) => x.chest)
          const src = sourcesFor(id)[0]
          const how = chest ? `${DICTS[l].armor.chest}: ${chest.place || DICTS[l].armor.layer[chest.layer]}` : src ? src.where[l] : ''
          return `${esc(PIECES.get(id)!.name)}${how ? `: ${esc(how)}` : ''}`
        })
        const bonus = s.bonus ? `<p>${esc(DICTS[l].armor.bonus)}: ${esc(s.bonus[l])}</p>` : ''
        return `<h2>${esc(setName(s, l))}</h2>${bonus}${ul(pieces)}`
      }).join(''),
  )

  return [
    home,
    weapons,
    materials,
    simple('/forge', { vi: 'Tính sát thương Fuse TOTK', en: 'TOTK Fuse damage calculator' }, (l) => DICTS[l].forge.h, (l) => DICTS[l].forge.sub),
    simple('/fuse', { vi: 'Combo Fuse TOTK mạnh nhất cho vũ khí, mũi tên, khiên', en: 'Best TOTK Fuse combos for weapons, arrows and shields' }, (l) => DICTS[l].nav.fuse, (l) => DICTS[l].meta.intro),
    simple('/cooking', { vi: 'Công thức nấu ăn TOTK: tăng công, hồi máu, trị Gloom', en: 'TOTK recipes: the best attack, hearts and Gloom meals' }, (l) => DICTS[l].cooking.h, (l) => DICTS[l].cooking.sub),
    simple(
      '/map',
      { vi: `Bản đồ Korok TOTK: ${nf('vi', COUNTS.koroks)} vị trí, ${COUNTS.shrines} đền thờ, rương giáp`, en: `TOTK Korok map: all ${COUNTS.koroks} locations, ${COUNTS.shrines} shrines and armor chests` },
      (l) => DICTS[l].map.h,
      (l) => DICTS[l].map.sub,
    ),
    armor,
    simple('/mechanics', { vi: 'Độ bền vũ khí TOTK: khi nào bị trừ', en: 'TOTK durability: how weapons, shields and bows wear down' }, (l) => DICTS[l].mechH, (l) => DICTS[l].mechSub),
    ...ITEMS.map((i) => itemPage(i, site)),
    ...MATERIAL_ITEMS.map((m) => materialPage(m, site)),
  ]
}
