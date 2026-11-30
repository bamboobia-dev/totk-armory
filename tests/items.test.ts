import { describe, expect, it } from 'vitest'
import { findItem, neighbours, queryItems, rankInCategory, statsFor, type Query } from '../src/lib/items'

const base: Query = { category: 'one', q: '', sort: 'primary', dir: 'desc', version: 'pristine', traits: [] }

describe('queryItems', () => {
  it('lists one category sorted by damage', () => {
    const r = queryItems(base)
    expect(r.every((i) => i.category === 'one')).toBe(true)
    expect(r[0].name).toBe('Gloom Sword')
  })

  it('searches every category when a term is typed', () => {
    const r = queryItems({ ...base, q: 'royal' })
    const cats = new Set(r.map((i) => i.category))
    expect(cats.has('one') && cats.has('two') && cats.has('bow') && cats.has('shield')).toBe(true)
  })

  it('filters by traits (all must match)', () => {
    const zora = queryItems({ ...base, category: 'all', traits: ['zora'] }).map((i) => i.name)
    expect(zora).toEqual(expect.arrayContaining(['Lightscale Trident', 'Zora Sword', 'Zora Spear', 'Zora Longsword']))
    expect(queryItems({ ...base, category: 'all', traits: ['bone'] }).map((i) => i.name)).toEqual(
      expect.arrayContaining(['Moblin Arm', 'Dragonbone Boko Bow', 'Spiked Boko Shield']),
    )
    expect(queryItems({ ...base, category: 'all', traits: ['royal', 'decayed'] }).every((i) => i.decayed)).toBe(true)
  })

  it('sorts by decayed stats when the Decayed version is selected', () => {
    const r = queryItems({ ...base, category: 'two', version: 'decayed' })
    const vals = r.map((i) => statsFor(i, 'decayed').primary)
    expect([...vals].sort((a, b) => b - a)).toEqual(vals)
  })
})

describe('item page helpers', () => {
  it('ranks within the category', () => {
    const tri = findItem('lightscale-trident')!
    expect(rankInCategory(tri, 'durability')).toEqual({ rank: 1, of: 23 })
  })

  it('finds previous and next items in the same category', () => {
    const { prev, next } = neighbours(findItem('master-sword')!)
    expect(prev?.category).toBe('one')
    expect(next?.category).toBe('one')
  })
})
