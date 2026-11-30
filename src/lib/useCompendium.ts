import { useEffect, useState } from 'react'
import { fetchEntry, fetchMonsters, type CompendiumEntry, type CompendiumMonster } from './compendium'

export type CompendiumState =
  | { status: 'loading' }
  | { status: 'ready'; entry: CompendiumEntry }
  | { status: 'missing' }
  | { status: 'error' }

export function useCompendiumEntry(name: string | undefined): CompendiumState {
  const [state, setState] = useState<CompendiumState>({ status: 'loading' })
  useEffect(() => {
    if (!name) {
      setState({ status: 'missing' })
      return
    }
    let alive = true
    setState({ status: 'loading' })
    fetchEntry(name).then(
      (entry) => alive && setState(entry ? { status: 'ready', entry } : { status: 'missing' }),
      () => alive && setState({ status: 'error' }),
    )
    return () => {
      alive = false
    }
  }, [name])
  return state
}

export type MonstersState = { status: 'loading' } | { status: 'ready'; monsters: CompendiumMonster[] } | { status: 'error' }

export function useMonsters(): MonstersState {
  const [state, setState] = useState<MonstersState>({ status: 'loading' })
  useEffect(() => {
    let alive = true
    fetchMonsters().then(
      (monsters) => alive && setState({ status: 'ready', monsters }),
      () => alive && setState({ status: 'error' }),
    )
    return () => {
      alive = false
    }
  }, [])
  return state
}
