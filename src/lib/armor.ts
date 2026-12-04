import { ARMOR_CHESTS, ARMOR_PIECES, type Layer, type Slot } from '../data/armorPieces'
import { ARMOR_SETS, type ArmorSet, type ArmorSource } from '../data/armorSets'
import type { Flags } from './progress'

export interface Piece {
  id: string
  name: string
  slot: Slot
  /** murmur3("IsGet.<id>"): 1 once you have owned the piece. */
  flag: number
  icon: string
}

export const PIECES = new Map<string, Piece>(
  ARMOR_PIECES.map(([id, name, slot, flag]) => [id, { id, name, slot, flag, icon: `/armor/${id}.png` }]),
)

/** A map pin: an armor chest, or a shop / quest giver that gives armor. */
export interface ArmorSpot {
  type: 'armor'
  /** Stable id for links: the chest id, or "<set>-<source>-<pin>". */
  id: string
  key: number
  x: number
  z: number
  elevation: number
  layer: Layer
  pieces: string[]
  /** Chest: the nearest named place. */
  place: string
  chest: boolean
  source?: ArmorSource
}

/** FNV-1a, for pins that have no save flag of their own. */
function fnv(s: string): number {
  let h = 0x811c9dc5
  for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 0x01000193)
  return h >>> 0
}

export const ARMOR_SPOTS: ArmorSpot[] = [
  ...ARMOR_CHESTS.map(([id, piece, x, elevation, z, layer, place]): ArmorSpot => ({
    type: 'armor', id, key: PIECES.get(piece)!.flag, x, z, elevation, layer, pieces: [piece], place, chest: true,
  })),
  ...ARMOR_SETS.flatMap((set) =>
    (set.sources ?? []).flatMap((source, i) =>
      source.at.map(([x, z, layer], j): ArmorSpot => {
        const id = `${set.key}-${i}-${j}`
        return { type: 'armor', id, key: fnv(`armor-pin:${id}`), x, z, elevation: 0, layer, pieces: source.pieces, place: '', chest: false, source }
      }),
    ),
  ),
]

const SPOT_BY_ID = new Map(ARMOR_SPOTS.map((s) => [s.id, s]))
export const spotById = (id: string) => SPOT_BY_ID.get(id)

const SET_OF = new Map(ARMOR_SETS.flatMap((s) => s.pieces.map((p) => [p, s] as const)))
export const setOf = (piece: string): ArmorSet | undefined => SET_OF.get(piece)

/** Shops / quests (not chests) that give this piece. */
export const sourcesFor = (piece: string): ArmorSource[] =>
  (setOf(piece)?.sources ?? []).filter((s) => s.pieces.includes(piece))

/** Map spots (chests and pins) for a piece. */
export const spotsFor = (piece: string): ArmorSpot[] => ARMOR_SPOTS.filter((s) => s.pieces.includes(piece))

export function setName(set: ArmorSet, lang: 'vi' | 'en'): string {
  return set.name[lang] || PIECES.get(set.pieces[0])?.name || set.key
}

export const pieceOwned = (id: string, flags: Flags, marks: Set<number>) => {
  const f = PIECES.get(id)?.flag
  return f !== undefined && (flags.get(f) === 1 || marks.has(f))
}

export function armorTally(flags: Flags, marks: Set<number>): { owned: number; total: number } {
  let owned = 0
  for (const id of PIECES.keys()) if (pieceOwned(id, flags, marks)) owned++
  return { owned, total: PIECES.size }
}

/** The save flag of each piece at a spot. */
export const pieceFlags = (s: ArmorSpot) => s.pieces.map((id) => PIECES.get(id)!.flag)
