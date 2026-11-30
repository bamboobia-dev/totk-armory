import { beforeEach, describe, expect, it, vi } from 'vitest'
import { clearCompendiumCache, droppedBy, fetchMonsters, type CompendiumMonster } from '../src/lib/compendium'
import { MATERIAL_ITEMS, findMaterial, materialRank } from '../src/lib/materials'

const monsters: CompendiumMonster[] = [
  { id: 150, name: 'silver lynel', common_locations: ['Hyrule Field'], drops: ['silver lynel saber horn', 'lynel guts'] },
  { id: 179, name: 'molduga', common_locations: ['Gerudo Desert'], drops: ['molduga jaw', 'molduga guts'] },
  { id: 1, name: 'keese', common_locations: null, drops: null },
]

describe('materials', () => {
  beforeEach(() => clearCompendiumCache())

  it('has unique slugs that resolve back', () => {
    const slugs = MATERIAL_ITEMS.map((m) => m.slug)
    expect(new Set(slugs).size).toBe(slugs.length)
    expect(findMaterial('molduga-jaw')?.power).toBe(32)
    expect(findMaterial('boulder')?.i18nKey).toBe('boulder')
  })

  it('ranks by Fuse Attack Power', () => {
    expect(materialRank(findMaterial('silver-lynel-saber-horn')!)).toEqual({ rank: 1, of: MATERIAL_ITEMS.length })
  })

  it('finds monsters that drop a material, case-insensitively', () => {
    expect(droppedBy('Silver Lynel Saber Horn', monsters).map((m) => m.name)).toEqual(['silver lynel'])
    expect(droppedBy('Molduga Jaw', monsters).map((m) => m.id)).toEqual([179])
    expect(droppedBy('Ruby', monsters)).toEqual([])
  })

  it('fetches the monster list once and retries after a failure', async () => {
    const bad = vi.fn(() => Promise.resolve(new Response('{}', { status: 500 })))
    await expect(fetchMonsters(bad as unknown as typeof fetch)).rejects.toThrow()
    const good = vi.fn(() => Promise.resolve(new Response(JSON.stringify({ data: monsters }), { status: 200 })))
    expect((await fetchMonsters(good as unknown as typeof fetch)).length).toBe(3)
    await fetchMonsters(good as unknown as typeof fetch)
    expect(good).toHaveBeenCalledTimes(1)
  })
})
