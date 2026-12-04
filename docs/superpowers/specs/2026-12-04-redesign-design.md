# Redesign: field-journal look, search, UX — design

Approved in chat, 4 Dec 2026 ("fire it up"). Mockups: claude.ai Design canvas "Lookout Landing UI review"
(pages "Đề xuất UX" and "Hướng giao diện", look A + its English version).

## Why
The site works but looks generic and is hard to find in search; key tools (map, armor) are hidden on phones.
The owner wants it catchy for both Vietnamese and English players and findable by search.

## Goals
1. **Look A, site-wide** — "field journal": paper ground, ink text, rust accent, Fraunces headings,
   Be Vietnam Pro body. Light + dark. Map canvas stays dark. Fonts self-hosted (Fontsource, Vietnamese subset).
2. **Home page** at `/:lang` (hero, 5 tool tiles with counts, FAQ). Weapon lookup moves to `/:lang/weapons`.
3. **Navigation** — desktop: Weapons ▾ (Lookup, Mechanics), Fuse ▾ (Calculator, Materials, Combos), Cooking,
   Map, Armor. Phone: bottom tab bar (Weapons, Fuse, Map, Armor, More → sheet with the rest + language).
4. **Global save** — open / forget progress.sav from a header chip on any page; map and armor read it.
   Same localStorage keys as today.
5. **Search** — keyword-led titles per language (mention TOTK / Tears of the Kingdom); real text inside
   each prerendered page (heading, intro, crawlable links/lists); JSON-LD (WebSite, BreadcrumbList,
   FAQPage on home); `x-default` hreflang.
6. **UX fixes** — Fuse calculator in the normal theme, inapplicable bonuses say why; item page "best Fuse"
   box and one quiet Compendium error line with retry; lookup: wiki as a row-end button, Decayed column
   labelled; no lone "↗" chips; real 404; Combo page intro; Mechanics cards not stretched; armor page
   jump list; map on phones: tall map, legend/zoom not overlapping, controls below.

## Non-goals
Per-armor-set pages; a full bottom-sheet map; changing data or URLs other than lookup → `/weapons`.

## Anti-goals
- Breaking saved progress (keep `totk-map-flags/marks/save`).
- Breaking old links: `/:lang?cat=…` (old lookup with filters) redirects to `/:lang/weapons?cat=…`.
- Hurting table readability for decoration.
- Copying Nintendo art/logos.

## Approaches (look)
A field journal (picked) · B glowing relic (catchiest, dark; hurts dense tables) · C refined current (safest).

## Decisions left to the builder
Exact dark-mode shades, icon set for the tab bar, FAQ wording beyond the mockup.
