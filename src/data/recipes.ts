import type { Lang } from '../i18n'

/**
 * Well-known cooking-pot recipes, collected from public guides (each row keeps its source).
 * Ingredient names are the in-game English names, so the Compendium picture and the
 * Zelda Wiki link resolve; the text around them is translated.
 */
export type RecipeGroup = 'attack' | 'hearts' | 'gloom' | 'utility'

export interface Recipe {
  dish: string
  group: RecipeGroup
  /** [in-game ingredient name, count]; at most 5 items in total, like the pot. */
  ings: [string, number][]
  /** Ingredient-name hint shown under the chip (e.g. "any dragon horn"). */
  hint?: Partial<Record<string, Record<Lang, string>>>
  result: Record<Lang, string>
  tip?: Record<Lang, string>
  source: { label: string; url: string }
}

const GAMEWITH_ATK = { label: 'GameWith', url: 'https://gamewith.net/zelda-totk/article/show/39539' }
const GAMEWITH_EFFECT = { label: 'GameWith', url: 'https://gamewith.net/zelda-totk/article/show/38958' }
const DESTRUCTOID = { label: 'Destructoid', url: 'https://www.destructoid.com/best-food-recipes-you-should-cook-in-tears-of-the-kingdom-totk/' }
const TUPPENCE = { label: 'Tuppence', url: 'https://tuppencemagazine.co.uk/the-legend-of-zelda-tears-of-the-kingdom-best-recipes' }
const GGRECON = { label: 'GGRecon', url: 'https://ggrecon.com/guides/zelda-tears-of-the-kingdom-cooking-how-to-cook-best-recipes/' }
const GAMERSDECIDE = { label: 'GamersDecide', url: 'https://gamersdecide.com/articles/zelda-tears-of-the-kingdom-best-recipes' }
const SEGMENTNEXT = { label: 'SegmentNext', url: 'https://segmentnext.com/zelda-tears-of-the-kingdom/best-recipes' }
const GAMESKINNY = { label: 'GameSkinny', url: 'https://www.gameskinny.com/tips/best-recipes-in-zelda-tears-of-the-kingdom-totk/' }

export const RECIPES: Recipe[] = [
  // ⚔️ Attack Up
  {
    dish: 'Mighty Simmered Fruit',
    group: 'attack',
    ings: [['Mighty Bananas', 5]],
    result: { vi: 'Attack Up cấp 3', en: 'Attack Up level 3' },
    tip: {
      vi: 'Dễ nhất game. Chuối mọc nhiều trên đồi phía nam Lakeside Stable.',
      en: 'The easiest one in the game. Bananas grow on the hills south of Lakeside Stable.',
    },
    source: TUPPENCE,
  },
  {
    dish: 'Mighty Simmered Fruit',
    group: 'attack',
    ings: [
      ['Mighty Bananas', 4],
      ["Shard of Dinraal's Horn", 1],
    ],
    hint: { "Shard of Dinraal's Horn": { vi: 'sừng rồng bất kỳ', en: 'any dragon horn' } },
    result: { vi: 'Attack Up cấp 3 · 30 phút', en: 'Attack Up level 3 · 30 min' },
    tip: {
      vi: 'Món đánh boss mạnh nhất: thời gian tối đa. Ăn trước khi đánh bằng vũ khí xương đã Fuse.',
      en: 'The best boss-fight meal: maximum duration. Eat it before swinging a fused bone weapon.',
    },
    source: GAMEWITH_ATK,
  },
  {
    dish: 'Mighty Simmered Fruit',
    group: 'attack',
    ings: [
      ['Mighty Bananas', 4],
      ['Golden Apple', 1],
    ],
    result: { vi: 'Attack Up cấp 3 · 4:10', en: 'Attack Up level 3 · 4:10' },
    tip: {
      vi: 'Bản thường ngày. Thay Golden Apple bằng Raw Meat vẫn được 3:50.',
      en: 'Everyday version. Raw Meat instead of the Golden Apple still gives 3:50.',
    },
    source: GAMEWITH_ATK,
  },
  {
    dish: 'Mighty Steamed Mushrooms',
    group: 'attack',
    ings: [
      ['Razorshroom', 4],
      ['Mighty Thistle', 1],
    ],
    result: { vi: 'Attack Up cấp 3 · 9:10', en: 'Attack Up level 3 · 9:10' },
    tip: { vi: 'Khi chưa có chuối.', en: 'For when you have no bananas.' },
    source: DESTRUCTOID,
  },
  {
    dish: 'Mighty Elixir',
    group: 'attack',
    ings: [
      ['Bladed Rhino Beetle', 1],
      ['Bokoblin Horn', 1],
    ],
    hint: { 'Bokoblin Horn': { vi: 'bộ phận quái bất kỳ', en: 'any monster part' } },
    result: { vi: 'Attack Up cấp 1', en: 'Attack Up level 1' },
    tip: {
      vi: 'Elixir: côn trùng quyết định độ mạnh, bộ phận quái quyết định thời gian.',
      en: 'Elixirs: the critter sets the strength, the monster part sets the duration.',
    },
    source: GAMEWITH_ATK,
  },

  // ❤️ Hearts
  {
    dish: 'Hearty Steamed Mushrooms',
    group: 'hearts',
    ings: [
      ['Big Hearty Truffle', 4],
      ['Big Hearty Radish', 1],
    ],
    result: { vi: 'Hồi đầy máu + 22 tim vàng', en: 'Full recovery + 22 extra hearts' },
    tip: { vi: 'Món cứu mạng mạnh nhất.', en: 'The strongest emergency meal.' },
    source: GGRECON,
  },
  {
    dish: 'Hearty Mushroom Skewer',
    group: 'hearts',
    ings: [['Big Hearty Truffle', 5]],
    result: { vi: 'Hồi đầy máu + 20 tim vàng', en: 'Full recovery + 20 extra hearts' },
    source: GGRECON,
  },

  // ☀️ Gloom
  {
    dish: 'Sunny Fried Wild Greens',
    group: 'gloom',
    ings: [
      ['Sundelion', 4],
      ['Sun Pumpkin', 1],
    ],
    result: { vi: 'Hồi 15 tim bị Gloom', en: 'Heals 15 Gloom-damaged hearts' },
    tip: {
      vi: 'Sundelion mọc trên các đảo trên trời.',
      en: 'Sundelions grow on the sky islands.',
    },
    source: DESTRUCTOID,
  },
  {
    dish: 'Sunny Herb Sauté',
    group: 'gloom',
    ings: [
      ['Goron Spice', 1],
      ['Sundelion', 4],
    ],
    result: { vi: 'Hồi 12 tim bị Gloom', en: 'Heals 12 Gloom-damaged hearts' },
    source: DESTRUCTOID,
  },
  {
    dish: 'Sunny Steamed Meat',
    group: 'gloom',
    ings: [
      ['Sundelion', 2],
      ['Raw Meat', 3],
    ],
    result: { vi: 'Hồi 6 tim Gloom + 6 tim máu', en: 'Heals 6 Gloom hearts + 6 hearts' },
    tip: { vi: 'Bản tiết kiệm Sundelion.', en: 'Uses fewer Sundelions.' },
    source: GAMEWITH_EFFECT,
  },
  {
    dish: 'Warding Dark Curry',
    group: 'gloom',
    ings: [
      ['Goron Spice', 1],
      ['Hylian Rice', 1],
      ['Dark Clump', 3],
    ],
    result: { vi: 'Chống Gloom cấp 3 · 10 phút', en: 'Gloom Resistance level 3 · 10 min' },
    tip: {
      vi: 'Ăn trước khi xuống Depths hoặc đánh boss Gloom, đỡ phải hồi sau.',
      en: 'Eat it before the Depths or a Gloom boss instead of healing afterwards.',
    },
    source: DESTRUCTOID,
  },

  // 🛡️ Utility
  {
    dish: 'Tough Fish Skewer',
    group: 'utility',
    ings: [
      ['Armored Carp', 4],
      ['Golden Apple', 1],
    ],
    result: { vi: 'Defense Up cấp 3 · 4:10', en: 'Defense Up level 3 · 4:10' },
    source: GAMEWITH_EFFECT,
  },
  {
    dish: 'Hasty Mushroom Skewer',
    group: 'utility',
    ings: [
      ['Rushroom', 3],
      ['Swift Violet', 2],
    ],
    result: { vi: 'Tăng tốc cấp 3', en: 'Speed Up level 3' },
    source: GAMERSDECIDE,
  },
  {
    dish: 'Spicy Pepper Steak',
    group: 'utility',
    ings: [
      ['Raw Meat', 1],
      ['Spicy Pepper', 4],
    ],
    result: { vi: 'Chống lạnh tới 10:30 · hồi 6 tim', en: 'Cold resistance up to 10:30 · 6 hearts' },
    source: GAMERSDECIDE,
  },
  {
    dish: 'Bright Fish Skewer',
    group: 'utility',
    ings: [['Glowing Cave Fish', 3]],
    result: { vi: 'Phát sáng cấp 3 · 10 phút', en: 'Glow level 3 · 10 min' },
    tip: { vi: 'Đi Depths không cần bắn Brightbloom liên tục.', en: 'Explore the Depths without spamming Brightblooms.' },
    source: SEGMENTNEXT,
  },
  {
    dish: 'Enduring Fried Wild Greens',
    group: 'utility',
    ings: [['Endura Carrot', 5]],
    result: { vi: 'Hồi đầy thể lực + thêm thể lực', en: 'Full stamina + bonus stamina' },
    tip: { vi: 'Leo vách đá dài, bay lượn xa.', en: 'For long climbs and glides.' },
    source: GAMESKINNY,
  },
]

export const RECIPE_GROUPS: RecipeGroup[] = ['attack', 'hearts', 'gloom', 'utility']
