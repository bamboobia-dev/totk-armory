import { describe, expect, it } from 'vitest'
import { COUNTS } from '../src/data/counts'
import { ITEMS } from '../src/lib/items'
import { MATERIAL_ITEMS } from '../src/lib/materials'
import { RECIPES } from '../src/data/recipes'
import { KOROKS, SHRINES } from '../src/lib/progress'
import { ARMOR_SPOTS, PIECES } from '../src/lib/armor'

describe('headline counts', () => {
  it('match the data', () => {
    expect(COUNTS.weapons).toBe(ITEMS.length)
    expect(COUNTS.materials).toBe(MATERIAL_ITEMS.length)
    expect(COUNTS.recipes).toBe(RECIPES.length)
    expect(COUNTS.koroks).toBe(KOROKS.length)
    expect(COUNTS.seeds).toBe(KOROKS.reduce((n, k) => n + (k.type === 'carry' ? 2 : 1), 0))
    expect(COUNTS.shrines).toBe(SHRINES.length)
    expect(COUNTS.lightroots).toBe(SHRINES.filter((s) => s.lightroot).length)
    expect(COUNTS.armor).toBe(PIECES.size)
    expect(COUNTS.armorChests).toBe(ARMOR_SPOTS.filter((s) => s.chest).length)
  })
})
