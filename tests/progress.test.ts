import { describe, expect, it } from 'vitest'
import {
  KOROKS,
  NotASaveError,
  SAVE_MAGIC,
  SHRINES,
  STATE,
  TABLE_END_HASH,
  TABLE_START,
  gameCoords,
  parseSave,
  pickFlags,
  tally,
  zeldaDungeonUrl,
} from '../src/lib/progress'

/** A tiny progress.sav: header, the given (hash, value) pairs, then the end marker. */
function fakeSave(pairs: [number, number][]): ArrayBuffer {
  const buf = new ArrayBuffer(TABLE_START + (pairs.length + 1) * 8 + 16)
  const dv = new DataView(buf)
  dv.setUint32(0, SAVE_MAGIC, true)
  pairs.forEach(([h, v], i) => {
    dv.setUint32(TABLE_START + i * 8, h, true)
    dv.setUint32(TABLE_START + i * 8 + 4, v, true)
  })
  const end = TABLE_START + pairs.length * 8
  dv.setUint32(end, TABLE_END_HASH, true)
  dv.setUint32(end + 8, 12345, true) // after the end marker: must be ignored
  return buf
}

describe('map data', () => {
  it('has every korok and shrine once', () => {
    expect(KOROKS.filter((k) => k.type === 'hidden')).toHaveLength(800)
    expect(KOROKS.filter((k) => k.type === 'carry')).toHaveLength(100)
    expect(SHRINES).toHaveLength(152)
    expect(SHRINES.filter((s) => s.sky)).toHaveLength(32)
    expect(SHRINES.filter((s) => s.lightroot)).toHaveLength(120)
    const keys = [...KOROKS, ...SHRINES].map((s) => s.key)
    expect(new Set(keys).size).toBe(keys.length)
  })

  it('keeps every spot inside the map', () => {
    for (const s of [...KOROKS, ...SHRINES]) {
      expect(Math.abs(s.x), String(s.key)).toBeLessThanOrEqual(6000)
      expect(Math.abs(s.z), String(s.key)).toBeLessThanOrEqual(5000)
    }
  })
})

describe('parseSave', () => {
  it('reads the hash table up to the end marker', () => {
    const flags = parseSave(fakeSave([[1, 2], [3, 4]]))
    expect([...flags]).toEqual([[1, 2], [3, 4]])
  })

  it('refuses a file that is not a progress.sav', () => {
    expect(() => parseSave(new ArrayBuffer(64))).toThrow(NotASaveError)
  })
})

describe('tally', () => {
  const hidden = KOROKS.find((k) => k.type === 'hidden')!
  const carry = KOROKS.find((k) => k.type === 'carry')!
  const shrine = SHRINES.find((s) => s.lightroot)!

  it('counts seeds, shrines and lightroots from the save', () => {
    const flags = parseSave(
      fakeSave([
        [hidden.key, 1],
        [carry.key, STATE.Clear],
        [shrine.key, 1],
        [shrine.stateFlag, STATE.Clear],
        [shrine.lightroot!.state, STATE.Open],
      ]),
    )
    expect(tally(flags, new Set())).toEqual({ hidden: 1, carry: 1, seeds: 3, shrinesVisited: 1, shrinesDone: 1, lightroots: 1 })
  })

  it('adds hand marks on top of the save', () => {
    const t = tally(new Map(), new Set([hidden.key, shrine.key]))
    expect(t.hidden).toBe(1)
    expect(t.shrinesDone).toBe(1)
    expect(t.shrinesVisited).toBe(0)
  })

  it('a carry korok that is only in progress does not count', () => {
    expect(tally(new Map([[carry.key, STATE.Open]]), new Set()).carry).toBe(0)
  })

  it('keeps only the flags the map uses', () => {
    const flags = new Map([[hidden.key, 1], [999, 1]])
    expect(pickFlags(flags)).toEqual([[hidden.key, 1]])
  })
})

describe('coordinates', () => {
  it('prints game coordinates and links Zelda Dungeon with north first', () => {
    const s = { ...KOROKS[0], x: 842.4, z: 827.2 }
    expect(gameCoords(s)).toBe('842, -827')
    expect(zeldaDungeonUrl(s)).toContain('x=-827&y=842')
  })
})
