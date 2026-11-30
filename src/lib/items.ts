import { MELEE_WEAPONS } from '../data/weapons'
import { BOWS } from '../data/bows'
import { SHIELDS } from '../data/shields'
import type { EquipmentCategory, NoteKey } from '../data/types'

export type Version = 'pristine' | 'decayed'
export type TraitFilter = 'zora' | 'royal' | 'gerudo' | 'zonaite' | 'bone' | 'decayed'
export const TRAIT_FILTERS: TraitFilter[] = ['zora', 'royal', 'gerudo', 'zonaite', 'bone', 'decayed']
export const CATEGORIES: EquipmentCategory[] = ['one', 'two', 'spear', 'bow', 'shield']

/** One row of the lookup, normalised across weapons, bows and shields. */
export interface Item {
  slug: string
  name: string
  category: EquipmentCategory
  /** Attack for weapons, damage per shot (all arrows) for bows, Shield Guard for shields. */
  primary: number
  /** Damage per arrow for bows. */
  perArrow?: number
  arrows?: number
  durability: number
  decayed?: { primary: number; durability: number }
  note?: NoteKey
  traits: Set<TraitFilter>
  /** Melee weapons can be a Fuse base in the calculator. */
  fusable: boolean
}

/** URL segment for an item page: "Royal Guard's Claymore" -> "royal-guards-claymore". */
export function itemSlug(name: string): string {
  return name
    .toLowerCase()
    .replace(/['’]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
}

export const ITEMS: Item[] = [
  ...MELEE_WEAPONS.map((w): Item => {
    const traits = new Set<TraitFilter>()
    if (w.traits?.includes('waterWarrior')) traits.add('zora')
    if (w.traits?.includes('flurryRush')) traits.add('royal')
    if (w.traits?.includes('strongFusion')) traits.add('gerudo')
    if (w.traits?.includes('bone')) traits.add('bone')
    if (w.zonaiteBonus) traits.add('zonaite')
    if (w.decayed) traits.add('decayed')
    return {
      slug: itemSlug(w.name),
      name: w.name,
      category: w.category,
      primary: w.attack,
      durability: w.durability,
      decayed: w.decayed && { primary: w.decayed.attack, durability: w.decayed.durability },
      note: w.note,
      traits,
      fusable: true,
    }
  }),
  ...BOWS.map(
    (b): Item => ({
      slug: itemSlug(b.name),
      name: b.name,
      category: 'bow',
      primary: b.attack * b.arrows,
      perArrow: b.attack,
      arrows: b.arrows,
      durability: b.durability,
      note: b.note,
      traits: new Set(b.bone ? ['bone'] : []),
      fusable: false,
    }),
  ),
  ...SHIELDS.map(
    (s): Item => ({
      slug: itemSlug(s.name),
      name: s.name,
      category: 'shield',
      primary: s.guard,
      durability: s.durability,
      traits: new Set(s.bone ? ['bone'] : []),
      fusable: false,
    }),
  ),
]

const BY_SLUG = new Map(ITEMS.map((i) => [i.slug, i]))

export function findItem(slug: string | undefined): Item | undefined {
  return slug ? BY_SLUG.get(slug) : undefined
}

/** Stats for the chosen version; items without a decayed version keep their only stats. */
export function statsFor(item: Item, version: Version): { primary: number; durability: number; isDecayed: boolean } {
  if (version === 'decayed' && item.decayed) return { ...item.decayed, isDecayed: true }
  return { primary: item.primary, durability: item.durability, isDecayed: false }
}

export type SortKey = 'primary' | 'durability' | 'name'
export type SortDir = 'asc' | 'desc'

export interface Query {
  category: EquipmentCategory | 'all'
  q: string
  sort: SortKey
  dir: SortDir
  version: Version
  traits: TraitFilter[]
}

/** Filter and sort for the lookup. A search term always searches every category. */
export function queryItems(query: Query): Item[] {
  const q = query.q.trim().toLowerCase()
  let list = ITEMS.filter((i) => (q ? i.name.toLowerCase().includes(q) : query.category === 'all' || i.category === query.category))
  if (query.traits.length) list = list.filter((i) => query.traits.every((t) => i.traits.has(t)))
  const dir = query.dir === 'asc' ? 1 : -1
  return [...list].sort((a, b) => {
    if (query.sort === 'name') return a.name.localeCompare(b.name) * dir
    const sa = statsFor(a, query.version)
    const sb = statsFor(b, query.version)
    const va = query.sort === 'primary' ? sa.primary : sa.durability
    const vb = query.sort === 'primary' ? sb.primary : sb.durability
    return (va - vb) * dir || a.name.localeCompare(b.name)
  })
}

/** 1-based rank of an item's stat within its category (highest = 1), pristine stats. */
export function rankInCategory(item: Item, stat: 'primary' | 'durability'): { rank: number; of: number } {
  const peers = ITEMS.filter((i) => i.category === item.category)
  const rank = 1 + peers.filter((p) => p[stat] > item[stat]).length
  return { rank, of: peers.length }
}

/** Neighbours in the category, ordered by primary stat (same order as the default lookup). */
export function neighbours(item: Item): { prev?: Item; next?: Item } {
  const peers = queryItems({ category: item.category, q: '', sort: 'primary', dir: 'desc', version: 'pristine', traits: [] })
  const i = peers.findIndex((p) => p.slug === item.slug)
  return { prev: peers[i - 1], next: peers[i + 1] }
}

export function categoryMax(category: EquipmentCategory, stat: 'primary' | 'durability'): number {
  if (category === 'shield' && stat === 'durability') return 90 // Hylian Shield (800) would flatten every bar
  return Math.max(...ITEMS.filter((i) => i.category === category).map((i) => i[stat]))
}
