import { useCallback, useMemo } from 'react'
import { useSearchParams } from 'react-router'
import type { EquipmentCategory } from '../data/types'
import { CATEGORIES, TRAIT_FILTERS, type Query, type SortDir, type SortKey, type TraitFilter } from '../lib/items'

export type View = 'list' | 'grid'

export interface LookupState extends Query {
  view: View
}

const DEFAULTS: LookupState = {
  category: 'one',
  q: '',
  sort: 'primary',
  dir: 'desc',
  version: 'pristine',
  traits: [],
  view: 'list',
}

const isCategory = (v: string | null): v is EquipmentCategory | 'all' =>
  v === 'all' || CATEGORIES.includes(v as EquipmentCategory)
const isSort = (v: string | null): v is SortKey => v === 'primary' || v === 'durability' || v === 'name'

/**
 * Lookup filters live in the URL (#/vi?cat=two&q=royal&sort=durability…), so the back
 * button restores them and links can be shared. Defaults are omitted from the URL.
 */
export function useLookupQuery(): [LookupState, (patch: Partial<LookupState>) => void] {
  const [params, setParams] = useSearchParams()

  const state = useMemo<LookupState>(() => {
    const cat = params.get('cat')
    const sort = params.get('sort')
    const traits = (params.get('f') ?? '')
      .split(',')
      .filter((t): t is TraitFilter => TRAIT_FILTERS.includes(t as TraitFilter))
    return {
      category: isCategory(cat) ? cat : DEFAULTS.category,
      q: params.get('q') ?? '',
      sort: isSort(sort) ? sort : DEFAULTS.sort,
      dir: params.get('dir') === 'asc' ? 'asc' : params.get('dir') === 'desc' ? 'desc' : defaultDir(isSort(sort) ? sort : DEFAULTS.sort),
      version: params.get('v') === 'decayed' ? 'decayed' : 'pristine',
      traits,
      view: params.get('view') === 'grid' ? 'grid' : 'list',
    }
  }, [params])

  const update = useCallback(
    (patch: Partial<LookupState>) => {
      const next = { ...state, ...patch }
      const p = new URLSearchParams()
      if (next.category !== DEFAULTS.category) p.set('cat', next.category)
      if (next.q) p.set('q', next.q)
      if (next.sort !== DEFAULTS.sort) p.set('sort', next.sort)
      if (next.dir !== defaultDir(next.sort)) p.set('dir', next.dir)
      if (next.version !== DEFAULTS.version) p.set('v', next.version)
      if (next.traits.length) p.set('f', next.traits.join(','))
      if (next.view !== DEFAULTS.view) p.set('view', next.view)
      // Typing in the search box replaces history instead of adding an entry per keystroke.
      setParams(p, { replace: 'q' in patch && Object.keys(patch).length === 1 })
    },
    [state, setParams],
  )

  return [state, update]
}

export function defaultDir(sort: SortKey): SortDir {
  return sort === 'name' ? 'asc' : 'desc'
}
