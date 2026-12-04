import type { Material, MeleeWeapon } from '../data/types'

export interface FuseOptions {
  /** Link is wet (Zora weapons, Water Warrior). */
  wet?: boolean
  /** Attacking during a Flurry Rush (Royal weapons). */
  flurryRush?: boolean
  /** Wearing Evil Spirit set or Radiant ★★ (Bone Weapon Proficiency). */
  boneProficiency?: boolean
}

export interface FuseResult {
  /** Final displayed attack after every multiplier. */
  attack: number
  /** base + Zonaite bonus + material contribution, before multipliers. */
  subtotal: number
  multiplier: number
  zonaiteBonus: number
  /** Material contribution (already doubled by Strong Fusion when it applies). */
  materialContribution: number
  strongFusion: boolean
  waterWarrior: boolean
  flurryRush: boolean
  bone: boolean
  /** Bonus durability unlocked by the first Fuse on this weapon. */
  bonusDurability: number
  /** Base durability + bonus durability: hits before the weapon (and its attachment) break. */
  totalHits: number
}

export const BONE_MULTIPLIER = 1.8
export const DEFAULT_FUSE_DURABILITY = 25
export const GERUDO_FUSE_DURABILITY = 5

const has = (w: MeleeWeapon, trait: NonNullable<MeleeWeapon['traits']>[number]) =>
  w.traits?.includes(trait) ?? false

/** Can this weapon/material pair ever get the bone multiplier? */
export function isBoneCombo(weapon: MeleeWeapon, material: Material): boolean {
  return has(weapon, 'bone') || material.tag === 'bone'
}

export function bonusDurability(weapon: MeleeWeapon): number {
  // Gerudo weapons only get 5 fuse durability; Scimitar of the Seven is the exception.
  if (has(weapon, 'strongFusion') && weapon.name !== 'Scimitar of the Seven') return GERUDO_FUSE_DURABILITY
  return DEFAULT_FUSE_DURABILITY
}

/**
 * Damage and durability of a pristine weapon with one fused material.
 * attack = (base + zonaite bonus + material × (Strong Fusion ? 2 : 1)) × (wet 2) × (flurry 2) × (bone 1.8)
 */
export function calculateFuse(weapon: MeleeWeapon, material: Material, opts: FuseOptions = {}): FuseResult {
  const strongFusion = has(weapon, 'strongFusion') && !material.noStrongFusion
  const zonaiteBonus = weapon.zonaiteBonus && material.tag === 'zonai' ? weapon.zonaiteBonus : 0
  const materialContribution = material.power * (strongFusion ? 2 : 1)
  const subtotal = weapon.attack + zonaiteBonus + materialContribution

  const waterWarrior = has(weapon, 'waterWarrior') && !!opts.wet
  const flurryRush = has(weapon, 'flurryRush') && !!opts.flurryRush
  const bone = isBoneCombo(weapon, material) && !!opts.boneProficiency

  let multiplier = 1
  if (waterWarrior) multiplier *= 2
  if (flurryRush) multiplier *= 2
  if (bone) multiplier *= BONE_MULTIPLIER

  const bonus = bonusDurability(weapon)
  return {
    attack: Math.round(subtotal * multiplier * 10) / 10,
    subtotal,
    multiplier,
    zonaiteBonus,
    materialContribution,
    strongFusion,
    waterWarrior,
    flurryRush,
    bone,
    bonusDurability: bonus,
    totalHits: weapon.durability + bonus,
  }
}

/**
 * The strongest materials to fuse onto a weapon, by displayed attack with no situational bonus
 * (not wet, no Flurry Rush, no bone armor). Skips materials that only fuse on the spot or break after one hit.
 */
export function bestFuses(weapon: MeleeWeapon, materials: Material[], n = 4): { material: Material; attack: number }[] {
  return materials
    .filter((m) => !m.fuseOnSpotOnly && !m.breaksAfterOneHit)
    .map((material) => ({ material, attack: calculateFuse(weapon, material).attack }))
    .sort((a, b) => b.attack - a.attack || a.material.name.localeCompare(b.material.name))
    .slice(0, n)
}
