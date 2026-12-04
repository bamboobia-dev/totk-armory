import { describe, expect, it } from 'vitest'
import { ARMOR_PIECES } from '../src/data/armorPieces'
import { ARMOR_SETS } from '../src/data/armorSets'
import { ARMOR_SPOTS, PIECES, armorTally, pieceOwned, setName, sourcesFor, spotById } from '../src/lib/armor'
import { KOROKS, SHRINES, markKeys, pickFlags, savedDone } from '../src/lib/progress'

const chestOf = (piece: string) => ARMOR_SPOTS.find((s) => s.chest && s.pieces[0] === piece)!

describe('armor data', () => {
  it('has a spot for every armor chest and keys unique across the whole map', () => {
    expect(ARMOR_SPOTS.filter((s) => s.chest)).toHaveLength(85)
    const keys = [...KOROKS, ...SHRINES, ...ARMOR_SPOTS].map((s) => s.key)
    expect(new Set(keys).size).toBe(keys.length)
    const ids = ARMOR_SPOTS.map((s) => s.id)
    expect(new Set(ids).size).toBe(ids.length)
  })

  it('keeps every armor spot inside the map', () => {
    for (const s of ARMOR_SPOTS) {
      expect(Math.abs(s.x), s.id).toBeLessThanOrEqual(6000)
      expect(Math.abs(s.z), s.id).toBeLessThanOrEqual(5000)
    }
  })

  it('puts every piece in exactly one set, and every set piece exists', () => {
    const seen = ARMOR_SETS.flatMap((s) => s.pieces)
    expect(new Set(seen).size).toBe(seen.length)
    expect(new Set(seen)).toEqual(new Set(ARMOR_PIECES.map((p) => p[0])))
    for (const s of ARMOR_SETS) for (const src of s.sources ?? []) for (const p of src.pieces) expect(s.pieces, `${s.key} ${p}`).toContain(p)
  })

  it('gives every piece at least one way to get it', () => {
    for (const [id] of ARMOR_PIECES) {
      const ways = ARMOR_SPOTS.filter((s) => s.pieces.includes(id)).length + sourcesFor(id).length
      expect(ways, id).toBeGreaterThan(0)
    }
  })

  it('names lone pieces after the piece', () => {
    const set = ARMOR_SETS.find((s) => s.key === 'Armor_024_Head')!
    expect(setName(set, 'en')).toBe('Diamond Circlet')
    expect(setName(ARMOR_SETS.find((s) => s.key === 'barbarian')!, 'en')).toBe('Barbarian Set')
  })
})

describe('owning armor', () => {
  const barbHelm = PIECES.get('Armor_048_Head')!

  it('a chest spot is done when its piece is in the save', () => {
    const spot = chestOf('Armor_048_Head')
    expect(savedDone(spot, new Map())).toBe(false)
    expect(savedDone(spot, new Map([[barbHelm.flag, 1]]))).toBe(true)
  })

  it('a shop pin is done only when every piece it sells is owned', () => {
    const pin = ARMOR_SPOTS.find((s) => !s.chest && s.pieces.includes('Armor_012_Head'))!
    const flags = new Map(pin.pieces.slice(0, -1).map((id) => [PIECES.get(id)!.flag, 1]))
    expect(savedDone(pin, flags)).toBe(false)
    flags.set(PIECES.get(pin.pieces.at(-1)!)!.flag, 1)
    expect(savedDone(pin, flags)).toBe(true)
  })

  it('hand marks on a pin mark each of its pieces', () => {
    const pin = ARMOR_SPOTS.find((s) => !s.chest && s.pieces.includes('Armor_012_Head'))!
    const marks = new Set(markKeys(pin))
    expect(pin.pieces.every((id) => pieceOwned(id, new Map(), marks))).toBe(true)
  })

  it('keeps armor flags when picking flags from a save', () => {
    expect(pickFlags(new Map([[barbHelm.flag, 1], [999, 1]]))).toEqual([[barbHelm.flag, 1]])
  })

  it('counts owned pieces, and copes with flags saved before armor existed', () => {
    expect(armorTally(new Map(), new Set())).toEqual({ owned: 0, total: ARMOR_PIECES.length })
    expect(armorTally(new Map([[barbHelm.flag, 1]]), new Set()).owned).toBe(1)
  })

  it('finds spots by id for map links', () => {
    expect(spotById('Treasure1238')?.pieces).toEqual(['Armor_048_Head'])
    expect(spotById('nope')).toBeUndefined()
  })
})
