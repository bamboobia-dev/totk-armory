import { MELEE_WEAPONS } from '../data/weapons'
import { BOWS } from '../data/bows'
import { SHIELDS } from '../data/shields'
import type { Bow, EquipmentCategory, MeleeWeapon, Shield } from '../data/types'

export type Item =
  | { kind: 'melee'; category: EquipmentCategory; data: MeleeWeapon }
  | { kind: 'bow'; category: 'bow'; data: Bow }
  | { kind: 'shield'; category: 'shield'; data: Shield }

/** URL segment for an item page: "Royal Guard's Claymore" -> "royal-guards-claymore". */
export function itemSlug(name: string): string {
  return name
    .toLowerCase()
    .replace(/['’]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
}

const ALL: Item[] = [
  ...MELEE_WEAPONS.map((w): Item => ({ kind: 'melee', category: w.category, data: w })),
  ...BOWS.map((b): Item => ({ kind: 'bow', category: 'bow', data: b })),
  ...SHIELDS.map((s): Item => ({ kind: 'shield', category: 'shield', data: s })),
]

const BY_SLUG = new Map(ALL.map((i) => [itemSlug(i.data.name), i]))

export function findItem(slug: string | undefined): Item | undefined {
  return slug ? BY_SLUG.get(slug) : undefined
}
