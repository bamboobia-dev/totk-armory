/**
 * Which items each combo row uses, by index in META[lang].combos / arrows / shields.
 * - item:     a weapon/bow/shield page in this app (slug)
 * - material: a material page in this app (slug)
 * - ext:      something the app has no page for (Zonai devices, fruits, Chuchu Jelly…);
 *             shown with its Compendium picture and a Zelda Wiki link.
 * `note` is a short suffix kept in English (version, modifier, durability state).
 */
export type Ref =
  | { kind: 'item'; slug: string; note?: string }
  | { kind: 'material'; slug: string; note?: string }
  | { kind: 'ext'; name: string; note?: string }

export interface ComboRefs {
  base?: Ref[]
  material: Ref[]
  /** Calculator link: weapon + material slugs when both are pages in the app. */
  forge?: { w: string; m: string }
}

const item = (slug: string, note?: string): Ref => ({ kind: 'item', slug, note })
const mat = (slug: string, note?: string): Ref => ({ kind: 'material', slug, note })
const ext = (name: string, note?: string): Ref => ({ kind: 'ext', name, note })

export const COMBO_REFS: ComboRefs[] = [
  { base: [item('zonaite-sword')], material: [mat('captain-construct-i-horn')], forge: { w: 'zonaite-sword', m: 'captain-construct-i-horn' } },
  { base: [item('thick-stick')], material: [mat('boulder')], forge: { w: 'thick-stick', m: 'boulder' } },
  { base: [item('zora-sword', 'Decayed')], material: [mat('black-lizalfos-horn')], forge: { w: 'zora-sword', m: 'black-lizalfos-horn' } },
  { base: [item('gerudo-scimitar')], material: [mat('black-lizalfos-horn')], forge: { w: 'gerudo-scimitar', m: 'black-lizalfos-horn' } },
  { base: [item('royal-claymore', '✨')], material: [mat('captain-construct-iv-horn')], forge: { w: 'royal-claymore', m: 'captain-construct-iv-horn' } },
  { base: [item('forest-dwellers-sword'), item('forest-dwellers-spear')], material: [ext('Puffshroom'), ext('Muddle Bud')] },
  { base: [item('lightscale-trident')], material: [mat('silver-lynel-saber-horn')], forge: { w: 'lightscale-trident', m: 'silver-lynel-saber-horn' } },
  { base: [item('scimitar-of-the-seven')], material: [mat('silver-lynel-saber-horn')], forge: { w: 'scimitar-of-the-seven', m: 'silver-lynel-saber-horn' } },
  { base: [item('royal-claymore', '✨')], material: [mat('silver-lynel-saber-horn')], forge: { w: 'royal-claymore', m: 'silver-lynel-saber-horn' } },
  { base: [item('eightfold-blade', '✨')], material: [mat('silver-lynel-saber-horn')], forge: { w: 'eightfold-blade', m: 'silver-lynel-saber-horn' } },
  { material: [mat('gleeok-frost-horn')] },
  { base: [item('royal-guards-claymore', '✨ Attack Up')], material: [mat('molduga-jaw', '1 durability')], forge: { w: 'royal-guards-claymore', m: 'molduga-jaw' } },
]

export const ARROW_REFS: Ref[][] = [
  [ext('Bomb Flower')],
  [mat('keese-eyeball'), mat('aerocuda-eyeball'), ext('Octorok Eyeball')],
  [mat('fire-keese-eyeball'), mat('ice-keese-eyeball'), mat('electric-keese-eyeball')],
  [ext('White Chuchu Jelly'), ext('Ice Fruit'), mat('sapphire')],
  [ext('Red Chuchu Jelly'), ext('Fire Fruit'), mat('ruby')],
  [ext('Yellow Chuchu Jelly'), ext('Shock Fruit'), mat('topaz')],
  [ext('Chuchu Jelly'), ext('Splash Fruit'), mat('opal')],
  [ext('Muddle Bud')],
  [ext('Puffshroom')],
  [ext('Keese Wing')],
  [ext('Ancient Blade')],
]

export const SHIELD_REFS: ComboRefs[] = [
  { base: [item('pot-lid')], material: [ext('Rocket')] },
  { material: [ext('Mine Cart')] },
  { material: [ext('Sled')] },
  { material: [ext('Wing')] },
  { base: [item('mighty-zonaite-shield')], material: [ext('Frost Emitter'), ext('Flame Emitter'), ext('Beam Emitter')] },
  { base: [item('zonaite-shield')], material: [ext('Cannon')] },
  { base: [item('zonaite-shield')], material: [ext('Hydrant')] },
  { material: [mat('ruby'), mat('sapphire'), mat('topaz')] },
  { base: [item('lynel-shield')], material: [mat('lynel-saber-horn')] },
  { material: [ext('Puffshroom'), ext('Muddle Bud')] },
]
