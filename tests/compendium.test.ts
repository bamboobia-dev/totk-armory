import { beforeEach, describe, expect, it, vi } from 'vitest'
import { clearCompendiumCache, entrySlug, entryUrl, fetchEntry, imageUrl } from '../src/lib/compendium'
import { findItem, itemSlug } from '../src/lib/items'
import { MELEE_WEAPONS } from '../src/data/weapons'
import { BOWS } from '../src/data/bows'
import { SHIELDS } from '../src/data/shields'

const json = (status: number, body: unknown) =>
  Promise.resolve(new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json' } }))

describe('compendium client', () => {
  beforeEach(() => clearCompendiumCache())

  it('builds API slugs and URLs', () => {
    expect(entrySlug("Royal Guard's Claymore")).toBe("royal_guard's_claymore")
    expect(imageUrl("Royal Guard's Claymore")).toBe(
      "https://api.hyrule-compendium.com/v3/compendium/entry/royal_guard's_claymore/image?game=totk",
    )
    expect(entryUrl('Royal Claymore')).toBe('https://api.hyrule-compendium.com/v3/compendium/entry/royal_claymore?game=totk')
  })

  it('returns the entry and caches it', async () => {
    const f = vi.fn(() => json(200, { data: { id: 381, name: 'royal claymore', category: 'equipment', description: 'x', common_locations: [] } }))
    const a = await fetchEntry('Royal Claymore', f as unknown as typeof fetch)
    const b = await fetchEntry('Royal Claymore', f as unknown as typeof fetch)
    expect(a?.id).toBe(381)
    expect(b).toBe(a)
    expect(f).toHaveBeenCalledTimes(1)
  })

  it('returns null for 404 and for empty data', async () => {
    expect(await fetchEntry('Nope', (() => json(404, {})) as unknown as typeof fetch)).toBeNull()
    expect(await fetchEntry('Empty', (() => json(200, { data: {} })) as unknown as typeof fetch)).toBeNull()
  })

  it('does not cache failures', async () => {
    const bad = vi.fn(() => json(500, {}))
    await expect(fetchEntry('Royal Bow', bad as unknown as typeof fetch)).rejects.toThrow()
    const good = vi.fn(() => json(200, { data: { id: 1, name: 'royal bow', category: 'equipment', description: '', common_locations: null } }))
    expect((await fetchEntry('Royal Bow', good as unknown as typeof fetch))?.id).toBe(1)
  })
})

describe('item slugs', () => {
  it('are unique and resolve back to the item', () => {
    const names = [...MELEE_WEAPONS, ...BOWS, ...SHIELDS].map((x) => x.name)
    const slugs = names.map(itemSlug)
    expect(new Set(slugs).size).toBe(slugs.length)
    expect(itemSlug("Royal Guard's Claymore")).toBe('royal-guards-claymore')
    expect(findItem('royal-guards-claymore')?.data.name).toBe("Royal Guard's Claymore")
  })
})
