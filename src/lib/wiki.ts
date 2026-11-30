const WIKI_BASE = 'https://zeldawiki.wiki/wiki/'

/** Zelda Wiki page for an item, built from its English name. */
export function wikiUrl(name: string): string {
  return WIKI_BASE + encodeURIComponent(name.replace(/ /g, '_'))
}
