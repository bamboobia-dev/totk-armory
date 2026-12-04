import { KOROK_ROWS } from '../data/koroks'
import { SHRINE_ROWS } from '../data/shrines'
import { PIECES, pieceFlags, type ArmorSpot } from './armor'

/**
 * Reading a Tears of the Kingdom progress.sav.
 *
 * The file starts with the magic 0x01020304. From byte 0x28 it holds (hash, value) pairs of
 * 4 bytes each, little endian, up to the hash of "MetaData.SaveTypeHash". Every flag is the
 * murmur3 hash of its name; enum values are the murmur3 hash of the value's name.
 */
export const SAVE_MAGIC = 0x01020304
export const TABLE_START = 0x28
export const TABLE_END_HASH = 0xa3db7114 // MetaData.SaveTypeHash

/** murmur3 of the enum value names the game stores. */
export const STATE = {
  Hidden: 77815154,
  Appear: 1989678108,
  Open: 404286466,
  Enter: 2121473774,
  Clear: 1654019904,
} as const
export type ShrineState = keyof typeof STATE
const STATE_NAME = new Map<number, ShrineState>(Object.entries(STATE).map(([k, v]) => [v, k as ShrineState]))

export type Flags = Map<number, number>

export class NotASaveError extends Error {}

export function parseSave(buf: ArrayBuffer): Flags {
  const dv = new DataView(buf)
  if (buf.byteLength < TABLE_START + 8 || dv.getUint32(0, true) !== SAVE_MAGIC) throw new NotASaveError()
  const flags: Flags = new Map()
  for (let i = TABLE_START; i + 8 <= buf.byteLength; i += 8) {
    const h = dv.getUint32(i, true)
    if (h === TABLE_END_HASH) break
    flags.set(h, dv.getUint32(i + 4, true))
  }
  return flags
}

export type Spot = KorokSpot | ShrineSpot | ArmorSpot
export type { ArmorSpot }

interface SpotBase {
  /** Save flag that marks the spot as done or visited; also its key for hand marks. */
  key: number
  x: number
  z: number
  /** Height as the game shows it. */
  elevation: number
}

export interface KorokSpot extends SpotBase {
  type: 'hidden' | 'carry'
  note?: string
  target?: { x: number; z: number }
}

export interface ShrineSpot extends SpotBase {
  type: 'shrine'
  id: string
  name: string
  sky: boolean
  stateFlag: number
  lightroot?: { name: string; found: number; state: number }
}

export const KOROKS: KorokSpot[] = KOROK_ROWS.map(([k, flag, x, y, z, note, t]) => ({
  type: k === 'h' ? 'hidden' : 'carry',
  key: flag,
  x,
  z,
  elevation: Math.round(y - 105),
  note: note || undefined,
  target: t ? { x: t[0], z: t[2] } : undefined,
}))

export const SHRINES: ShrineSpot[] = SHRINE_ROWS.map(([id, name, x, elevation, z, sky, found, state, lr, lrFound, lrState]) => ({
  type: 'shrine',
  key: found,
  id,
  name,
  x,
  z,
  elevation,
  sky: sky === 1,
  stateFlag: state,
  lightroot: lr && lrFound && lrState ? { name: lr, found: lrFound, state: lrState } : undefined,
}))

/** Hand-mark keys of a spot: armor pins mark each piece they give, so the armor page sees them too. */
export const markKeys = (s: Spot): number[] => (s.type === 'armor' ? pieceFlags(s) : [s.key])

/** Done from the save, or marked by hand. */
export const isDoneWith = (s: Spot, flags: Flags, marks: Set<number>) =>
  savedDone(s, flags) || markKeys(s).every((k) => marks.has(k))

/** What the save says about a spot, ignoring hand marks. */
export function savedDone(s: Spot, flags: Flags): boolean {
  if (s.type === 'armor') return pieceFlags(s).every((f) => flags.get(f) === 1)
  if (s.type === 'shrine') return flags.get(s.stateFlag) === STATE.Clear
  return flags.get(s.key) === (s.type === 'hidden' ? 1 : STATE.Clear)
}

export function shrineState(s: ShrineSpot, flags: Flags): ShrineState | undefined {
  return STATE_NAME.get(flags.get(s.stateFlag) ?? -1)
}

export const lightrootOpen = (s: ShrineSpot, flags: Flags) =>
  !!s.lightroot && flags.get(s.lightroot.state) === STATE.Open

export interface Tally {
  hidden: number
  carry: number
  seeds: number
  shrinesVisited: number
  shrinesDone: number
  lightroots: number
}

export function tally(flags: Flags, marked: Set<number>): Tally {
  const done = (s: Spot) => isDoneWith(s, flags, marked)
  const hidden = KOROKS.filter((k) => k.type === 'hidden' && done(k)).length
  const carry = KOROKS.filter((k) => k.type === 'carry' && done(k)).length
  return {
    hidden,
    carry,
    seeds: hidden + 2 * carry,
    shrinesVisited: SHRINES.filter((s) => flags.get(s.key) === 1).length,
    shrinesDone: SHRINES.filter(done).length,
    lightroots: SHRINES.filter((s) => lightrootOpen(s, flags)).length,
  }
}

/** Only the flags this page uses, small enough to keep in localStorage between visits. */
export function pickFlags(flags: Flags): [number, number][] {
  const out: [number, number][] = []
  const keep = (h: number) => {
    const v = flags.get(h)
    if (v !== undefined) out.push([h, v])
  }
  for (const k of KOROKS) keep(k.key)
  for (const s of SHRINES) {
    keep(s.key)
    keep(s.stateFlag)
    if (s.lightroot) keep(s.lightroot.state)
  }
  for (const p of PIECES.values()) keep(p.flag)
  return out
}

/** Link to the same spot on Zelda Dungeon's interactive map (x = north–south, y = east–west). */
export function zeldaDungeonUrl(s: Spot): string {
  const sky = (s.type === 'shrine' && s.sky) || (s.type === 'armor' && s.layer === 'k') ? '&l=Sky' : s.type === 'armor' && s.layer === 'd' ? '&l=Depths' : ''
  return `https://www.zeldadungeon.net/tears-of-the-kingdom-interactive-map/?z=5&x=${Math.round(-s.z)}&y=${Math.round(s.x)}${sky}`
}

/** Coordinates as the game prints them: X east, Y north (the save's z points south). */
export const gameCoords = (s: { x: number; z: number }) => `${Math.round(s.x)}, ${Math.round(-s.z)}`
