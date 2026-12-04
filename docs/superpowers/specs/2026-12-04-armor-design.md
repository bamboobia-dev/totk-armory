# Armor on Lookout Landing — design

Approved in chat, 4 Dec 2026.

## Why
The owner is playing TOTK and wants to collect the armor worth having. Chest armor is easy to
grab once you know where it is; quest/shop armor needs steps first, which a map pin can't explain.

## Goals
- Armor tab on the map (`/:lang/map?t=armor`): every armor chest (surface, sky, Depths) plus a pin
  for each shop / quest giver / Great Fairy / Bargainer Statue that gives armor.
- Loading `progress.sav` marks pieces you own (green), with the same missing/done/all filter.
- New `/:lang/armor` page: every set, its set bonus, a "worth it" tag on strong sets, how to get each
  piece (chest, shop + price, quest steps, other), and a "show on map" link per piece/source.
- Vietnamese and English.

## Non-goals
- Dye colors, upgrade material lists per level (maybe later), Depths map picture (no Depths map
  background yet; Depths pins draw on the surface picture, flagged as Depths, and can be filtered).

## Anti-goals
- Breaking existing map progress: keep localStorage keys `totk-map-flags/marks/save`; armor flags
  are added to what `pickFlags` keeps.

## Approaches
1. **Map tab + armor page (picked).** Map is the quickest way to grab chests; the page explains
   quest/shop armor. Both share one data file.
2. Page only, with a mini map per set — duplicates the map and loses the "what's near me" view.
3. Map only — can't explain multi-step quests.

## Data
- Chest locations: Zelda Dungeon map data (`public/totk/markers/{surface,sky,depths}/chests.json`,
  "Armor" layer, 85 chests). ZD coords are `[-z, x]`-style like shrines; convert to save x/z.
- Owned: `IsGet.Armor_XXX_{Head,Upper,Lower}` bool flags (murmur3), base id of each piece.
  Verified on a sample save (567 flags present).
- Names/base ids: Marc Robledo's savegame-editors armor list (MIT). Icons: base-piece icons from the
  same repo, shipped in `public/armor/` (© Nintendo, credited like the map picture).
  The Hyrule Compendium API has no TOTK armor, so it can't supply icons.
- How-to-get for non-chest armor and set bonuses: hand-written, checked against Zelda Wiki /
  Zelda Dungeon.

## Left to the builder
Exact UI layout (follow the existing page styles), the "worth it" picks, file split.
