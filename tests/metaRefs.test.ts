import { describe, expect, it } from 'vitest'
import { META } from '../src/data/meta'
import { ARROW_REFS, COMBO_REFS, SHIELD_REFS, type Ref } from '../src/data/metaRefs'
import { findItem } from '../src/lib/items'
import { findMaterial } from '../src/lib/materials'

const resolves = (r: Ref) => (r.kind === 'item' ? !!findItem(r.slug) : r.kind === 'material' ? !!findMaterial(r.slug) : r.name.length > 0)

describe('combo item references', () => {
  it('has one entry per combo row in every language', () => {
    for (const lang of ['vi', 'en'] as const) {
      expect(COMBO_REFS.length).toBe(META[lang].combos.length)
      expect(ARROW_REFS.length).toBe(META[lang].arrows.length)
      expect(SHIELD_REFS.length).toBe(META[lang].shields.length)
    }
  })

  it('points only at items and materials that exist', () => {
    const all = [
      ...COMBO_REFS.flatMap((c) => [...(c.base ?? []), ...c.material]),
      ...ARROW_REFS.flat(),
      ...SHIELD_REFS.flatMap((c) => [...(c.base ?? []), ...c.material]),
    ]
    expect(all.filter((r) => !resolves(r))).toEqual([])
    for (const c of COMBO_REFS) {
      if (c.forge) {
        expect(findItem(c.forge.w)).toBeTruthy()
        expect(findMaterial(c.forge.m)).toBeTruthy()
      }
    }
  })
})
