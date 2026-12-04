import { useEffect, useState } from 'react'
import { fetchEntry, fetchMonsters, type CompendiumEntry, type CompendiumMonster } from './compendium'

export type CompendiumState =
  | { status: 'loading' }
  | { status: 'ready'; entry: CompendiumEntry }
  | { status: 'missing' }
  | { status: 'error' }

/** Compendium entry for a name; `retry` fetches again after an error. */
export function useCompendiumEntry(name: string | undefined): CompendiumState & { retry: () => void } {
  const [state, setState] = useState<CompendiumState>({ status: 'loading' })
  const [attempt, setAttempt] = useState(0)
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
  }, [name, attempt])
  return { ...state, retry: () => setAttempt((n) => n + 1) } as CompendiumState & { retry: () => void }
}

export type MonstersState = { status: 'loading' } | { status: 'ready'; monsters: CompendiumMonster[] } | { status: 'error' }

export function useMonsters(): MonstersState & { retry: () => void } {
  const [state, setState] = useState<MonstersState>({ status: 'loading' })
  const [attempt, setAttempt] = useState(0)
  useEffect(() => {
    let alive = true
    setState({ status: 'loading' })
    fetchMonsters().then(
      (monsters) => alive && setState({ status: 'ready', monsters }),
      () => alive && setState({ status: 'error' }),
    )
    return () => {
      alive = false
    }
  }, [attempt])
  return { ...state, retry: () => setAttempt((n) => n + 1) } as MonstersState & { retry: () => void }
}
