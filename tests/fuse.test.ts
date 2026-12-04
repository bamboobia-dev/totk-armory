import { describe, expect, it } from 'vitest'
import { bestFuses, calculateFuse } from '../src/lib/fuse'
import { MELEE_WEAPONS } from '../src/data/weapons'
import { MATERIALS } from '../src/data/materials'

const weapon = (name: string) => {
  const w = MELEE_WEAPONS.find((x) => x.name === name)
  if (!w) throw new Error(`missing weapon ${name}`)
  return w
}
const material = (name: string) => {
  const m = MATERIALS.find((x) => x.name === name)
  if (!m) throw new Error(`missing material ${name}`)
  return m
}

describe('calculateFuse', () => {
  it('matches the in-game Captain II Reaper (Strong Zonaite Sword + Captain Construct II Horn = 27)', () => {
    const r = calculateFuse(weapon('Strong Zonaite Sword'), material('Captain Construct II Horn'))
    expect(r.zonaiteBonus).toBe(5)
    expect(r.attack).toBe(27)
  })

  it('gives no Zonaite bonus for a non-Zonai material', () => {
    const r = calculateFuse(weapon('Strong Zonaite Sword'), material('Silver Lynel Saber Horn'))
    expect(r.zonaiteBonus).toBe(0)
    expect(r.attack).toBe(7 + 55)
  })

  it('applies Mighty Zonaite +10 with a Flux Construct III Core', () => {
    expect(calculateFuse(weapon('Mighty Zonaite Sword'), material('Flux Construct III Core')).attack).toBe(52)
  })

  it('doubles the material with Strong Fusion (Scimitar of the Seven + Silver Lynel Saber Horn = 138)', () => {
    const r = calculateFuse(weapon('Scimitar of the Seven'), material('Silver Lynel Saber Horn'))
    expect(r.strongFusion).toBe(true)
    expect(r.attack).toBe(138)
    expect(r.bonusDurability).toBe(25)
  })

  it('does not double Gibdo Bone and gives other Gerudo weapons only 5 bonus durability', () => {
    const r = calculateFuse(weapon('Gerudo Scimitar'), material('Gibdo Bone'))
    expect(r.strongFusion).toBe(false)
    expect(r.attack).toBe(17 + 40)
    expect(r.bonusDurability).toBe(5)
  })

  it('doubles Zora weapons only when wet', () => {
    const w = weapon('Lightscale Trident')
    const m = material('Silver Lynel Saber Horn')
    expect(calculateFuse(w, m).attack).toBe(77)
    expect(calculateFuse(w, m, { wet: true }).attack).toBe(154)
  })

  it('doubles Royal weapons only during Flurry Rush', () => {
    const w = weapon('Royal Claymore')
    const m = material('Silver Lynel Saber Horn')
    expect(calculateFuse(w, m).attack).toBe(89)
    expect(calculateFuse(w, m, { flurryRush: true }).attack).toBe(178)
  })

  it('applies Bone Weapon Proficiency x1.8 only to bone combos', () => {
    expect(calculateFuse(weapon('Royal Claymore'), material('Molduga Jaw'), { boneProficiency: true }).attack).toBe(118.8)
    expect(calculateFuse(weapon('Moblin Arm'), material('Silver Lynel Saber Horn'), { boneProficiency: true }).attack).toBe(149.4)
    expect(calculateFuse(weapon('Royal Claymore'), material('Silver Lynel Saber Horn'), { boneProficiency: true }).attack).toBe(89)
  })

  it('counts total hits as base durability + 25 bonus', () => {
    const r = calculateFuse(weapon('Bokoblin Arm'), material('Ruby'))
    expect(r.totalHits).toBe(30)
  })
})

describe('bestFuses', () => {
  const find = (name: string) => MELEE_WEAPONS.find((w) => w.name === name)!
  it('puts the Silver Lynel Saber Horn first on a plain weapon', () => {
    const best = bestFuses(find("Biggoron's Sword"), MATERIALS, 3)
    expect(best[0].material.name).toBe('Silver Lynel Saber Horn')
    expect(best[0].attack).toBe(36 + 55)
    expect(best).toHaveLength(3)
    expect(best[0].attack).toBeGreaterThanOrEqual(best[1].attack)
  })
  it('counts Strong Fusion (Gerudo) twice', () => {
    const best = bestFuses(find('Gerudo Scimitar'), MATERIALS, 1)
    expect(best[0].attack).toBe(17 + 55 * 2)
  })
})
