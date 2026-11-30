import { MATERIALS } from '../data/materials'
import type { Material } from '../data/types'
import { itemSlug } from './items'

export interface MaterialItem extends Material {
  slug: string
}

/** URL slug of a material (generic objects use their i18n key: "boulder", "rock"). */
export const materialSlug = (m: Material) => itemSlug(m.i18nKey ?? m.name)

export const MATERIAL_ITEMS: MaterialItem[] = MATERIALS.map((m) => ({ ...m, slug: materialSlug(m) }))

const BY_SLUG = new Map(MATERIAL_ITEMS.map((m) => [m.slug, m]))

export function findMaterial(slug: string | undefined): MaterialItem | undefined {
  return slug ? BY_SLUG.get(slug) : undefined
}

/** Rank by Fuse Attack Power among all materials (highest = 1). */
export function materialRank(m: Material): { rank: number; of: number } {
  return { rank: 1 + MATERIALS.filter((x) => x.power > m.power).length, of: MATERIALS.length }
}

export const MAX_FUSE_POWER = Math.max(...MATERIALS.map((m) => m.power))

/** Materials that have their own Compendium entry (generic objects and Flux blocks do not). */
export const hasCompendiumEntry = (m: Material) => !m.noWikiPage
