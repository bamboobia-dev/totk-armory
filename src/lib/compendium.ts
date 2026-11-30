/**
 * Hyrule Compendium API client (https://github.com/gadhagod/Hyrule-Compendium-API).
 * Community API serving in-game compendium data; descriptions are English only.
 */
export const COMPENDIUM_BASE = 'https://api.hyrule-compendium.com/v3'

export interface CompendiumEntry {
  id: number
  name: string
  category: string
  description: string
  common_locations: string[] | null
  drops?: string[] | null
  image?: string
  properties?: {
    attack?: number
    defense?: number
    effect?: string
    type?: string
  }
}

/** "Royal Guard's Claymore" -> "royal_guard's_claymore" (the API's name format). */
export function entrySlug(name: string): string {
  return name.trim().toLowerCase().replace(/\s+/g, '_')
}

export function entryUrl(name: string): string {
  return `${COMPENDIUM_BASE}/compendium/entry/${encodeURIComponent(entrySlug(name))}?game=totk`
}

/** Image route of an entry; works without fetching the JSON first. */
export function imageUrl(name: string): string {
  return `${COMPENDIUM_BASE}/compendium/entry/${encodeURIComponent(entrySlug(name))}/image?game=totk`
}

const cache = new Map<string, Promise<CompendiumEntry | null>>()

/**
 * Fetch one TotK entry. Resolves null when the API has no entry for the name.
 * Results are cached for the session; failed requests are not cached.
 */
export function fetchEntry(name: string, fetchImpl: typeof fetch = fetch): Promise<CompendiumEntry | null> {
  const key = entrySlug(name)
  const hit = cache.get(key)
  if (hit) return hit
  const p = fetchImpl(entryUrl(name))
    .then(async (res) => {
      if (res.status === 404) return null
      if (!res.ok) throw new Error(`Compendium API ${res.status}`)
      const body = (await res.json()) as { data?: CompendiumEntry | Record<string, never> }
      const data = body.data
      return data && 'id' in data ? (data as CompendiumEntry) : null
    })
    .catch((err) => {
      cache.delete(key)
      throw err
    })
  cache.set(key, p)
  return p
}

/** For tests. */
export function clearCompendiumCache(): void {
  cache.clear()
}
