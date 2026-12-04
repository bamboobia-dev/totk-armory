import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from 'react'
import { parseSave, pickFlags, type Flags } from './progress'
import { readJson, writeJson } from './localStore'

/**
 * The player's progress.sav, shared by every page: opened from the header chip, the map or the armor page.
 * Only the flags the site uses are kept, in this browser's localStorage (keys kept stable since the first map).
 */
export const K_FLAGS = 'totk-map-flags'
export const K_MARKS = 'totk-map-marks'
export const K_SAVE = 'totk-map-save'

export interface SaveState {
  flags: Flags
  /** Spots / pieces marked done by hand. */
  marks: Set<number>
  /** File name of the save read last, '' when none. */
  saveName: string
  /** Read a file; resolves to the number of flags in it, rejects with NotASaveError for other files. */
  open: (file: File) => Promise<number>
  forget: () => void
  /** Mark (or unmark, when all are marked) these keys. */
  toggle: (keys: number[]) => void
}

/** All keys on when any is off; all off when every one is on. Returns a new set. */
export function toggleKeys(marks: Set<number>, keys: number[]): Set<number> {
  const next = new Set(marks)
  const on = keys.every((k) => next.has(k))
  for (const k of keys) {
    if (on) next.delete(k)
    else next.add(k)
  }
  return next
}

const Ctx = createContext<SaveState | null>(null)

export function SaveProvider({ children }: { children: ReactNode }) {
  const [flags, setFlags] = useState<Flags>(() => new Map(readJson<[number, number][]>(K_FLAGS, [])))
  const [marks, setMarks] = useState<Set<number>>(() => new Set(readJson<number[]>(K_MARKS, [])))
  const [saveName, setSaveName] = useState<string>(() => readJson<string>(K_SAVE, ''))

  const open = useCallback(async (file: File) => {
    const all = parseSave(await file.arrayBuffer())
    const picked = pickFlags(all)
    setFlags(new Map(picked)); writeJson(K_FLAGS, picked)
    setSaveName(file.name); writeJson(K_SAVE, file.name)
    return all.size
  }, [])
  const forget = useCallback(() => {
    setFlags(new Map()); writeJson(K_FLAGS, [])
    setSaveName(''); writeJson(K_SAVE, '')
  }, [])
  const toggle = useCallback((keys: number[]) => {
    setMarks((m) => {
      const next = toggleKeys(m, keys)
      writeJson(K_MARKS, [...next])
      return next
    })
  }, [])

  const value = useMemo(() => ({ flags, marks, saveName, open, forget, toggle }), [flags, marks, saveName, open, forget, toggle])
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>
}

export function useSave(): SaveState {
  const v = useContext(Ctx)
  if (!v) throw new Error('useSave outside SaveProvider')
  return v
}
