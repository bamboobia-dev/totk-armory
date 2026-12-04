// Headline numbers for the home page and search text. Kept as plain numbers so the home page doesn't pull in
// the map and armor data; tests/counts.test.ts checks them against the real data.
export const COUNTS = {
  weapons: 143,
  materials: 89,
  recipes: 16,
  koroks: 900,
  seeds: 1000,
  shrines: 152,
  lightroots: 120,
  armor: 135,
  armorChests: 85,
} as const
