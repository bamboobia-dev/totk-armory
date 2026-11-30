export type MeleeCategory = 'one' | 'two' | 'spear'
export type EquipmentCategory = MeleeCategory | 'bow' | 'shield'

/** Keys into the i18n `notes` dictionary. */
export type NoteKey = 'gloom' | 'ms' | 'bp' | 'sf' | 'flurry' | 'wet' | 'sneak' | 'trident' | 'dk'

/**
 * Weapon traits that change Fuse maths:
 * - strongFusion: Gerudo, doubles the material's Fuse Attack Power
 * - waterWarrior: Zora, whole weapon x2 while Link is wet
 * - flurryRush:   Royal, whole weapon x2 during a Flurry Rush
 * - bone:         counts as bone gear for Bone Weapon Proficiency
 */
export type WeaponTrait = 'strongFusion' | 'waterWarrior' | 'flurryRush' | 'bone'

export interface MeleeWeapon {
  name: string
  category: MeleeCategory
  attack: number
  durability: number
  decayed?: { attack: number; durability: number }
  note?: NoteKey
  traits?: WeaponTrait[]
  /** Zonaite-Powered: added to base attack when a Zonai material is fused (+3 / +5 / +10). */
  zonaiteBonus?: number
}

export interface Bow {
  name: string
  /** Damage per arrow. */
  attack: number
  durability: number
  /** Arrows fired per shot. One shot always costs 1 durability. */
  arrows: number
  note?: NoteKey
  /** Counts as bone gear (Bone Weapon Proficiency). */
  bone?: boolean
}

export interface Shield {
  name: string
  guard: number
  durability: number
  bone?: boolean
}

export type MaterialGroup =
  | 'lynel' | 'boss' | 'dragon' | 'silver' | 'black' | 'blue' | 'basic' | 'zonai' | 'bone' | 'ore' | 'other'

export type MaterialTag = 'bone' | 'zonai' | 'element'

export interface Material {
  name: string
  power: number
  group: MaterialGroup
  tag?: MaterialTag
  /** Name comes from i18n `mats` instead of `name` (generic objects like Boulder). */
  i18nKey?: 'boulder' | 'rock'
  noWikiPage?: boolean
  /** Not doubled by Gerudo Strong Fusion (Gibdo Bone). */
  noStrongFusion?: boolean
  breaksAfterOneHit?: boolean
  /** Flux Construct cores cannot be carried; fuse on the spot. */
  fuseOnSpotOnly?: boolean
}
