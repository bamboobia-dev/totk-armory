// Armor sets, what they do, and how to get the pieces that are not in a treasure chest.
// Chest locations come from armorPieces.ts (generated); this file is written by hand.
// Effects, set bonuses, sellers and prices checked against Game8's TOTK armor list and set pages
// and Zelda Wiki (Dec 2026). Prices are the base price before any discount.
// Pin coordinates: Zelda Dungeon map data (shops, villages, caves, Bargainer Statues).
import type { Layer } from './armorPieces'

export interface L { vi: string; en: string }
/** A pin for a source: save x, z and the map layer. */
export type At = [x: number, z: number, layer: Layer]

export interface ArmorSource {
  kind: 'shop' | 'quest' | 'other'
  /** Base piece ids this source gives. */
  pieces: string[]
  where: L
  how: L
  /** Price per piece id, as shown in game (e.g. "650 rupees"). */
  prices?: Record<string, string>
  at: At[]
}

export interface ArmorSet {
  key: string
  name: L
  /** Base piece ids, head → body → legs. */
  pieces: string[]
  /** Effect of each piece. */
  effect?: L
  /** Set bonus: needs all pieces, upgraded twice (★★) unless the text says otherwise. */
  bonus?: L
  /** Why it's worth getting; sets with this get the "worth it" tag. */
  worth?: L
  /** Extra steps or tips that apply to the chests or the whole set. */
  note?: L
  sources?: ArmorSource[]
  /** Lone piece, not part of a set. */
  single?: boolean
}

const l = (vi: string, en: string): L => ({ vi, en })

// Pins
const LOOKOUT: At = [-206, -87, 's']
const KAKARIKO_SHOP: At = [1855, 981, 's']
const RITO_SHOP: At = [-3631, -1787, 's']
const GORON_SHOP: At = [1643, -2409, 's']
const KARA_KARA: At = [-3276, 2552, 's']
const GERUDO_TOWN: At = [-3844, 2926, 's']
const JEWELRY: At = [-3837, 2877, 's']
const KOLTIN_CAVE: At = [1247, -1232, 's']
const BARGAINERS: At[] = [[-776, 1899, 'd'], [458, 797, 'd'], [-1033, -2690, 'd'], [3851, 1334, 'd'], [883, 2399, 'd'], [3702, -2604, 'd']]
const BARGAINER_TOP: At = [-251, -155, 's']

const GERUDO_CLUB = l('Gerudo Secret Club, Gerudo Town', 'Gerudo Secret Club, Gerudo Town')
const GERUDO_CLUB_HOW = l(
  'Cửa hàng bí mật trong Gerudo Town. Chỉ nữ mới được vào thị trấn: mặc đủ bộ Gerudo hoặc đồ nữ trước khi vào. Hỏi mật khẩu "GSC" ở quán bar để vào hội.',
  'Hidden shop inside Gerudo Town. Only women may enter town, so wear a female outfit first; learn the password for the club in town.',
)
const KOLTIN = l('Koltin (Pico Pond Cave, or his balloon around Hyrule)', 'Koltin (Pico Pond Cave, or his balloon around Hyrule)')
const KOLTIN_HOW = l(
  'Làm nhiệm vụ "The Hunt for Bubbul Gems" (gặp Koltin ở hang Pico Pond, ban đêm). Mỗi lần mang đủ vật phẩm quái anh ta nhờ thì mở khóa món mới, đổi bằng Bubbul Gem (lấy từ Frox trong hang).',
  'Do "The Hunt for Bubbul Gems" (meet Koltin at Pico Pond Cave, at night). Each time you bring the monster parts he asks for, a new piece unlocks; pay with Bubbul Gems (from Frox in caves).',
)

export const ARMOR_SETS: ArmorSet[] = [
  // ---- the ones worth chasing
  {
    key: 'climbing',
    name: l('Bộ Climbing', 'Climbing Set'),
    pieces: ['Armor_014_Head', 'Armor_014_Upper', 'Armor_014_Lower'],
    effect: l('Leo nhanh hơn', 'Climb Speed Up'),
    bonus: l('Nhảy khi leo tốn ít thể lực', 'Climbing Jump Stamina Up'),
    worth: l('Dùng cả game: leo núi, vách đá nhanh gấp rưỡi.', 'Useful all game: much faster climbing on every cliff.'),
    note: l('Cả ba nằm trong rương ở hang: đem theo đuốc hoặc Brightbloom.', 'All three are chests in caves; bring a torch or Brightblooms.'),
  },
  {
    key: 'glide',
    name: l('Bộ Glide', 'Glide Set'),
    pieces: ['Armor_1006_Head', 'Armor_1006_Upper', 'Armor_1006_Lower'],
    effect: l('Lượn trên không linh hoạt hơn', 'Skydive Mobility Up'),
    bonus: l('Không mất máu khi rơi', 'Impact Proof (no fall damage)'),
    worth: l('Bộ tốt nhất để nhảy từ đảo trời: đủ bộ ★★ thì rơi không mất máu.', 'Best set for diving off sky islands; at ★★ you take no fall damage.'),
    sources: [
      {
        kind: 'quest',
        pieces: ['Armor_1006_Head'],
        where: l('Valor Island (đảo trời)', 'Valor Island (sky)'),
        how: l('Hoàn thành Dive Ceremony với Steward Construct trên đảo: rơi qua các vòng tròn từ trên cao.', 'Finish the Dive Ceremony with the Steward Construct there: skydive through the rings.'),
        at: [[4562, 907, 'k']],
      },
      {
        kind: 'quest',
        pieces: ['Armor_1006_Upper'],
        where: l('Courage Island (đảo trời)', 'Courage Island (sky)'),
        how: l('Dive Ceremony thứ hai, trên Courage Island.', 'The Dive Ceremony on Courage Island.'),
        at: [[-2266, -728, 'k']],
      },
      {
        kind: 'quest',
        pieces: ['Armor_1006_Lower'],
        where: l('Bravery Island (đảo trời)', 'Bravery Island (sky)'),
        how: l('Dive Ceremony thứ ba, trên Bravery Island.', 'The Dive Ceremony on Bravery Island.'),
        at: [[205, -1915, 'k']],
      },
    ],
  },
  {
    key: 'zora',
    name: l('Bộ Zora', 'Zora Set'),
    pieces: ['Armor_006_Head', 'Armor_006_Upper', 'Armor_006_Lower'],
    effect: l('Bơi nhanh hơn; Zora Armor còn cho bơi ngược thác', 'Swim Speed Up; Zora Armor also lets you swim up waterfalls'),
    bonus: l('Lướt nước tốn ít thể lực', 'Swim Dash Stamina Up'),
    worth: l('Bơi ngược thác để đi tắt, rất cần ở vùng Zora.', 'Swim up waterfalls for shortcuts; essential around Zora lands.'),
    note: l(
      'Zora Helm nằm trong hang cạnh Floating Scales Island (trên trời). Zora Greaves là rương sau nhiệm vụ "A Token of Friendship" (sau Water Temple).',
      'Zora Helm is in the cave beside Floating Scales Island (sky). Zora Greaves is a chest you reach in "A Token of Friendship" (after the Water Temple).',
    ),
    sources: [
      {
        kind: 'quest',
        pieces: ['Armor_006_Upper'],
        where: l("Zora's Domain", "Zora's Domain"),
        how: l('Nhiệm vụ chính "Restoring the Zora Armor": tìm các mảnh ghi chú của Sidon quanh Zora\'s Domain rồi gặp thợ rèn.', 'Main quest "Restoring the Zora Armor": find the pieces of the notes around Zora\'s Domain, then see the smith.'),
        at: [[3331, -545, 's']],
      },
    ],
  },
  {
    key: 'froggy',
    name: l('Bộ Froggy', 'Froggy Set'),
    pieces: ['Armor_1046_Head', 'Armor_1046_Upper', 'Armor_1046_Lower'],
    effect: l('Không trượt khi leo lúc mưa', 'Slip Resistance (climb in the rain)'),
    bonus: l('Không trượt chút nào khi mưa', 'Slip Proof'),
    worth: l('Mưa không còn cản bạn leo núi. Kết hợp với bộ Climbing là đủ.', 'Rain stops blocking your climbs. Pair with the Climbing set.'),
    sources: [
      {
        kind: 'quest',
        pieces: ['Armor_1046_Head', 'Armor_1046_Upper', 'Armor_1046_Lower'],
        where: l('Penn, phóng viên Lucky Clover Gazette (ở các chuồng ngựa)', 'Penn of the Lucky Clover Gazette (at stables)'),
        how: l(
          'Làm "Potential Princess Sightings!" (gặp Traysi ở tòa báo Lucky Clover Gazette), rồi làm các chuyến phiêu lưu của Penn ở chuồng ngựa. Penn tặng Froggy Leggings sau 9 chuyến, Froggy Sleeve sau 14 chuyến, và Froggy Hood khi xong.',
          'Do "Potential Princess Sightings!" (from Traysi at the Lucky Clover Gazette), then Penn\'s stable adventures. Penn gives the Leggings after 9, the Sleeve after 14, and the Hood at the end.',
        ),
        at: [[-3256, -1758, 's']],
      },
    ],
  },
  {
    key: 'barbarian',
    name: l('Bộ Barbarian', 'Barbarian Set'),
    pieces: ['Armor_048_Head', 'Armor_048_Upper', 'Armor_048_Lower'],
    effect: l('Tăng sát thương', 'Attack Up'),
    bonus: l('Đòn xoay vũ khí tốn ít thể lực', 'Charge Atk. Stamina Up'),
    worth: l('Đủ bộ = Attack Up cấp 3, bộ đánh mạnh nhất dễ lấy.', 'Full set = level 3 Attack Up: the easiest strong combat set.'),
    note: l('Leg Wraps: đốt băng trong hang Walnot Mountain trước khi mở rương.', 'Leg Wraps: burn the ice in Walnot Mountain Cave to reach the chest.'),
  },
  {
    key: 'fierce-deity',
    name: l('Bộ Fierce Deity', 'Fierce Deity Set'),
    pieces: ['Armor_225_Head', 'Armor_225_Upper', 'Armor_225_Lower'],
    effect: l('Tăng sát thương', 'Attack Up'),
    bonus: l('Đòn xoay vũ khí tốn ít thể lực', 'Charge Atk. Stamina Up'),
    worth: l('Giống Barbarian (Attack Up cấp 3) nhưng phòng thủ cao hơn khi nâng cấp.', 'Same as Barbarian (level 3 Attack Up) with higher defense once upgraded.'),
    note: l(
      'Nhiệm vụ "Misko\'s Treasure: The Fierce Deity" bắt đầu ở Misko\'s Cave of Chests, bờ tây hồ Cephla (Eldin, toạ độ 2606, 1305). Mask: hang dưới Skull Lake. Armor: chui qua lỗ nhỏ trên đỉnh tàn tích Akkala Citadel để vào Summit Cave. Boots: Ancient Tree Stump, phía bắc Mount Daphnes. Đủ ba món thì được chỉ tới Fierce Deity Sword.',
      'Side quest "Misko\'s Treasure: The Fierce Deity" starts at Misko\'s Cave of Chests on the west shore of Cephla Lake (Eldin, 2606, 1305). Mask: the cave under Skull Lake. Armor: squeeze through the small hole on top of the Akkala Citadel Ruins into the Summit Cave. Boots: Ancient Tree Stump, north of Mount Daphnes. With all three you\'re led to the Fierce Deity Sword.',
    ),
  },
  {
    key: 'depths',
    name: l('Bộ Depths', 'Depths Set'),
    pieces: ['Armor_1141_Head', 'Armor_1141_Upper', 'Armor_1141_Lower'],
    effect: l('Kháng Gloom', 'Gloom Resistance'),
    bonus: l('Giảm sát thương Gloom từ đòn đánh', 'Gloom Attack Resist'),
    worth: l('Bớt mất tim vì Gloom khi đánh boss và quái ở Depths.', 'Lose fewer hearts to Gloom in Depths fights.'),
    sources: [
      {
        kind: 'shop',
        pieces: ['Armor_1141_Head', 'Armor_1141_Upper', 'Armor_1141_Lower'],
        where: l('Tượng Bargainer Statue dưới Depths', 'Bargainer Statues in the Depths'),
        how: l(
          'Đổi bằng Poe. Mỗi khi cầu nguyện ở một tượng mới, tượng bán thêm món. Tượng đầu tiên ở Lookout Landing, các tượng còn lại dưới Depths.',
          'Pay in Poes. Each new statue you pray at adds stock. The first statue is at Lookout Landing, the rest are in the Depths.',
        ),
        at: [BARGAINER_TOP, ...BARGAINERS],
      },
    ],
  },
  {
    key: 'miner',
    name: l('Bộ Miner', "Miner's Set"),
    pieces: ['Armor_1051_Head', 'Armor_1051_Upper', 'Armor_1051_Lower'],
    effect: l('Phát sáng', 'Glow'),
    bonus: l('Bước chân phát sáng', 'Shining Steps'),
    worth: l('Tự phát sáng dưới Depths, đỡ tốn Brightbloom Seed.', 'Light around you in the Depths, saves Brightbloom Seeds.'),
    note: l('Cả ba nằm trong rương ở các mỏ dưới Depths.', 'All three are chests in Depths mines.'),
  },
  {
    key: 'stealth',
    name: l('Bộ Stealth', 'Stealth Set'),
    pieces: ['Armor_012_Head', 'Armor_012_Upper', 'Armor_012_Lower'],
    effect: l('Đi nhẹ hơn', 'Stealth Up'),
    bonus: l('Chạy nhanh hơn ban đêm', 'Night Speed Up'),
    worth: l('Bắt côn trùng, thú hoang và lén đánh quái dễ hơn nhiều.', 'Much easier to catch bugs and animals and sneak up on monsters.'),
    sources: [
      {
        kind: 'shop',
        pieces: ['Armor_012_Head', 'Armor_012_Upper', 'Armor_012_Lower'],
        where: l('Enchanted, Kakariko Village', 'Enchanted, Kakariko Village'),
        how: l('Mua ở cửa hàng.', 'Buy at the shop.'),
        prices: { Armor_012_Head: '500', Armor_012_Upper: '700', Armor_012_Lower: '600' },
        at: [KAKARIKO_SHOP],
      },
    ],
  },
  {
    key: 'snowquill',
    name: l('Bộ Snowquill', 'Snowquill Set'),
    pieces: ['Armor_009_Head', 'Armor_009_Upper', 'Armor_009_Lower'],
    effect: l('Chống lạnh', 'Cold Resistance'),
    bonus: l('Không bị đóng băng', 'Unfreezable'),
    worth: l('Đi Hebra và các đảo trời lạnh không cần ăn món chống lạnh.', 'Explore Hebra and cold sky islands without cold-resist food.'),
    sources: [
      {
        kind: 'shop',
        pieces: ['Armor_009_Head', 'Armor_009_Upper', 'Armor_009_Lower'],
        where: l('Brazen Beak, Rito Village', 'Brazen Beak, Rito Village'),
        how: l('Mua ở cửa hàng.', 'Buy at the shop.'),
        prices: { Armor_009_Head: '650', Armor_009_Upper: '500', Armor_009_Lower: '1000' },
        at: [RITO_SHOP],
      },
    ],
  },
  {
    key: 'flamebreaker',
    name: l('Bộ Flamebreaker', 'Flamebreaker Set'),
    pieces: ['Armor_011_Head', 'Armor_011_Upper', 'Armor_011_Lower'],
    effect: l('Chống bỏng (đi gần núi lửa)', 'Flame Guard'),
    bonus: l('Miễn nhiễm lửa', 'Fireproof'),
    worth: l('Bắt buộc gần như để đi quanh Death Mountain mà không cần thuốc.', 'Lets you walk around Death Mountain without elixirs.'),
    sources: [
      {
        kind: 'shop',
        pieces: ['Armor_011_Head', 'Armor_011_Upper', 'Armor_011_Lower'],
        where: l('Ripped and Shredded, Goron City', 'Ripped and Shredded, Goron City'),
        how: l('Mua ở cửa hàng giáp ở Goron City.', 'Buy at the armor shop in Goron City.'),
        prices: { Armor_011_Head: '1400', Armor_011_Upper: '700', Armor_011_Lower: '1200' },
        at: [GORON_SHOP],
      },
    ],
  },
  {
    key: 'desert-voe',
    name: l('Bộ Desert Voe', 'Desert Voe Set'),
    pieces: ['Armor_008_Head', 'Armor_008_Upper', 'Armor_008_Lower'],
    effect: l('Chống nóng', 'Heat Resistance'),
    bonus: l('Giảm sát thương điện', 'Shock Damage Resist'),
    worth: l('Đi sa mạc Gerudo ban ngày không cần thuốc chống nóng.', 'Cross the Gerudo Desert by day without heat-resist food.'),
    sources: [
      {
        kind: 'shop',
        pieces: ['Armor_008_Head'],
        where: l('Saula, Kara Kara Bazaar', 'Saula, Kara Kara Bazaar'),
        how: l('Mua ở quầy giáp ở Kara Kara Bazaar.', 'Buy from the armor stall at Kara Kara Bazaar.'),
        prices: { Armor_008_Head: '450' },
        at: [KARA_KARA],
      },
      {
        kind: 'shop',
        pieces: ['Armor_008_Upper', 'Armor_008_Lower'],
        where: GERUDO_CLUB,
        how: GERUDO_CLUB_HOW,
        prices: { Armor_008_Upper: '1300', Armor_008_Lower: '650' },
        at: [GERUDO_TOWN],
      },
    ],
  },
  {
    key: 'zonaite',
    name: l('Bộ Zonaite', 'Zonaite Set'),
    pieces: ['Armor_1091_Head', 'Armor_1091_Upper', 'Armor_1091_Lower'],
    effect: l('Tăng năng lượng pin cho thiết bị Zonai', 'Energy Up (Zonai device battery)'),
    bonus: l('Pin hồi nhanh hơn', 'Energy Recharge Up'),
    worth: l('Pin dùng lâu hơn khi lái xe, máy bay Zonai.', 'Your battery lasts longer when driving and flying Zonai builds.'),
    note: l(
      'Cả ba ở đảo trời. Helm: phá tường và giải câu đố gương trên Lightcast Island. Shin Guards: dùng Ultrahand đặt khối vào quả cầu bay, rồi Ascend vào trong.',
      'All three are on sky islands. Helm: break the wall and solve the mirror puzzle on Lightcast Island. Shin Guards: Ultrahand a block into the floating globe, then Ascend inside.',
    ),
  },
  {
    key: 'ancient-hero',
    name: l("Ancient Hero's Aspect", "Ancient Hero's Aspect"),
    pieces: ['Armor_1036_Head'],
    bonus: l('Tăng sức mạnh tia kiếm Master Sword (★★)', 'Master Sword Beam Up (at ★★)'),
    worth: l('Phần thưởng hoàn thành đủ 152 shrine: một món che cả người.', 'The reward for all 152 shrines: one piece covering the whole body.'),
    note: l('Rương trong Temple of Time trên Great Sky Island, mở sau khi hoàn thành cả 152 shrine.', 'Chest in the Temple of Time on the Great Sky Island; it opens once all 152 shrines are done.'),
  },
  {
    key: 'champions-leathers',
    name: l("Champion's Leathers", "Champion's Leathers"),
    pieces: ['Armor_1106_Upper'],
    effect: l('Master Sword bắn tia kiếm cả khi không đủ máu', 'Master Sword fires beams even without full hearts'),
    worth: l('Áo xanh kinh điển, phòng thủ cao khi nâng cấp đủ.', 'The classic blue tunic, high defense once fully upgraded.'),
    note: l('Trong phòng ngai vàng (Sanctum) ở Hyrule Castle: thắp hai chậu lửa để mở mộ.', "In Hyrule Castle's throne room (Sanctum): light both braziers to open the tomb."),
    single: true,
  },

  // ---- chest sets
  {
    key: 'hylian',
    name: l('Bộ Hylian', 'Hylian Set'),
    pieces: ['Armor_001_Head', 'Armor_001_Upper', 'Armor_001_Lower'],
    note: l('Bộ đầu tiên nên mua; có thể nhuộm màu.', 'A good first set; can be dyed.'),
    sources: [
      {
        kind: 'shop',
        pieces: ['Armor_001_Head', 'Armor_001_Upper', 'Armor_001_Lower'],
        where: l('Cửa hàng giáp ở Lookout Landing', 'Armor shop at Lookout Landing'),
        how: l('Mua ở cửa hàng.', 'Buy at the shop.'),
        prices: { Armor_001_Head: '70', Armor_001_Upper: '130', Armor_001_Lower: '120' },
        at: [LOOKOUT],
      },
    ],
  },
  {
    key: 'radiant',
    name: l('Bộ Radiant', 'Radiant Set'),
    pieces: ['Armor_017_Head', 'Armor_017_Upper', 'Armor_017_Lower'],
    bonus: l('Quái xương (Stal) không tấn công; vũ khí xương mạnh hơn', 'Disguise; Bone Weap. Prof.'),
    sources: [
      {
        kind: 'shop',
        pieces: ['Armor_017_Head', 'Armor_017_Upper', 'Armor_017_Lower'],
        where: l('Enchanted, Kakariko Village', 'Enchanted, Kakariko Village'),
        how: l('Mua ở cửa hàng.', 'Buy at the shop.'),
        prices: { Armor_017_Head: '800', Armor_017_Upper: '800', Armor_017_Lower: '800' },
        at: [KAKARIKO_SHOP],
      },
    ],
  },
  {
    key: 'rubber',
    name: l('Bộ Rubber', 'Rubber Set'),
    pieces: ['Armor_046_Head', 'Armor_046_Upper', 'Armor_046_Lower'],
    effect: l('Chống điện', 'Shock Resistance'),
    bonus: l('Miễn nhiễm sét', 'Lightning Proof'),
    note: l('Rubber Armor: tường đá cần nổ trong hang Whistling Hill.', 'Rubber Armor: bomb the cracked wall in Whistling Hill Cave.'),
  },
  {
    key: 'ember',
    name: l('Bộ Ember', 'Ember Set'),
    pieces: ['Armor_1061_Head', 'Armor_1061_Upper', 'Armor_1061_Lower'],
    effect: l('Mạnh hơn khi trời nóng', 'Hot Weather Attack'),
    bonus: l('Đòn xoay mạnh hơn khi nóng', 'Hot Weather Charge'),
  },
  {
    key: 'frostbite',
    name: l('Bộ Frostbite', 'Frostbite Set'),
    pieces: ['Armor_1071_Head', 'Armor_1071_Upper', 'Armor_1071_Lower'],
    effect: l('Mạnh hơn khi trời lạnh', 'Cold Weather Attack'),
    bonus: l('Đòn xoay mạnh hơn khi lạnh', 'Cold Weather Charge'),
  },
  {
    key: 'charged',
    name: l('Bộ Charged', 'Charged Set'),
    pieces: ['Armor_1066_Head', 'Armor_1066_Upper', 'Armor_1066_Lower'],
    effect: l('Mạnh hơn khi có giông', 'Stormy Weather Attack'),
    bonus: l('Đòn xoay mạnh hơn khi giông', 'Stormy Weather Charge'),
    note: l('Ba rương trong tàn tích bị dây leo/đá chắn ở vùng Faron: phá chướng ngại để vào.', 'Three chests in blocked ruins around Faron; clear the vines or rubble to get in.'),
  },
  {
    key: 'royal-guard',
    name: l('Bộ Royal Guard', 'Royal Guard Set'),
    pieces: ['Armor_179_Head', 'Armor_179_Upper', 'Armor_179_Lower'],
    bonus: l('Đòn xoay vũ khí tốn ít thể lực', 'Charge Atk. Stamina Up'),
    note: l('Cả ba trong Hyrule Castle (phòng Zelda, King\'s Study, Guards\' Chamber).', "All three are inside Hyrule Castle (Zelda's room, King's Study, Guards' Chamber)."),
  },
  {
    key: 'soldier',
    name: l("Bộ Soldier's", "Soldier's Set"),
    pieces: ['Armor_020_Head', 'Armor_020_Upper', 'Armor_020_Lower'],
    note: l('Không có set bonus. Ba rương trong đường hầm bí mật dưới Hyrule Castle (Royal Hidden Passage).', 'No set bonus. Three chests in the Royal Hidden Passage under Hyrule Castle.'),
  },
  {
    key: 'yiga',
    name: l('Bộ Yiga', 'Yiga Set'),
    pieces: ['Armor_1300_Head', 'Armor_1300_Upper', 'Armor_1300_Lower'],
    effect: l('Đi nhẹ hơn', 'Stealth Up'),
    bonus: l('Chạy nhanh hơn ban đêm', 'Night Speed Up'),
    note: l(
      'Mỗi món ở một căn cứ Yiga: đánh bại Yiga ở đó rồi nói chuyện với người được cứu. Mặc đủ bộ thì Yiga không tấn công và vào được Yiga Clan Hideout.',
      'One piece at each Yiga hideout: beat the Yiga there and talk to the person you rescued. With the full set on, the Yiga leave you alone.',
    ),
  },
  {
    key: 'phantom',
    name: l('Bộ Phantom', 'Phantom Set'),
    pieces: ['Armor_171_Head', 'Armor_171_Upper', 'Armor_171_Lower'],
    effect: l('Tăng sát thương', 'Attack Up'),
    note: l(
      'Không có set bonus và không nâng cấp được, nhưng mỗi món có Attack Up và phòng thủ 8. Helmet: cần thiết bị lò xo Zonai trong hang Puffer Beach Overhead. Greaves: hố cát lún ở Ancient Altar Ruins.',
      'No set bonus and no upgrades, but every piece has Attack Up and 8 defense. Helmet: use a Spring in Puffer Beach Overhead Cave. Greaves: a quicksand hole at the Ancient Altar Ruins.',
    ),
  },
  {
    key: 'evil-spirit',
    name: l('Bộ Evil Spirit', 'Evil Spirit Set'),
    pieces: ['Armor_180_Head', 'Armor_180_Upper', 'Armor_180_Lower'],
    effect: l('Đi nhẹ hơn', 'Stealth Up'),
    bonus: l('Quái xương không tấn công; vũ khí xương mạnh hơn', 'Disguise; Bone Weap. Prof.'),
    note: l(
      'Hoàn thành ba mê cung Lomei (bắc, nam và đảo) trên mặt đất, rồi xuống Depths ngay bên dưới để mở rương.',
      'Clear the three Lomei Labyrinths (north, south, island) on the surface, then go down to the Depths right below each for the chest.',
    ),
  },
  {
    key: 'tingle',
    name: l('Bộ Tingle', 'Tingle Set'),
    pieces: ['Armor_174_Head', 'Armor_174_Upper', 'Armor_174_Lower'],
    bonus: l('Chạy nhanh ban đêm (đủ bộ, không cần nâng cấp)', 'Night Speed Up (full set, no upgrade needed)'),
  },
  {
    key: 'archaic',
    name: l('Bộ Archaic', 'Archaic Set'),
    pieces: ['Armor_1043_Upper', 'Armor_1043_Lower', 'Armor_1044_Lower'],
    note: l('Đồ ở Great Sky Island. Archaic Warm Greaves (chống lạnh) nằm trong hang hình cây gần Gutanbac Shrine.', 'Great Sky Island gear. Archaic Warm Greaves (cold resistance) are in the tree-shaped cave near Gutanbac Shrine.'),
  },
  {
    key: 'mystic',
    name: l('Bộ Mystic', 'Mystic Set'),
    pieces: ['Armor_1086_Head', 'Armor_1086_Upper', 'Armor_1086_Lower'],
    effect: l('Rupee Padding', 'Rupee Padding'),
    sources: [
      {
        kind: 'shop',
        pieces: ['Armor_1086_Head', 'Armor_1086_Upper', 'Armor_1086_Lower'],
        where: KOLTIN,
        how: KOLTIN_HOW,
        prices: { Armor_1086_Head: '5 Bubbul Gems', Armor_1086_Upper: '7 Bubbul Gems', Armor_1086_Lower: '20 Bubbul Gems' },
        at: [KOLTIN_CAVE],
      },
    ],
  },
  {
    key: 'dark',
    name: l('Bộ Dark', 'Dark Set'),
    pieces: ['Armor_160_Head', 'Armor_160_Upper', 'Armor_160_Lower'],
    bonus: l('Chạy nhanh ban đêm (đủ bộ, không cần nâng cấp)', 'Night Speed Up (full set, no upgrade needed)'),
    sources: [
      {
        kind: 'shop',
        pieces: ['Armor_160_Head', 'Armor_160_Upper', 'Armor_160_Lower'],
        where: l('Tượng Bargainer Statue dưới Depths', 'Bargainer Statues in the Depths'),
        how: l('Đổi bằng Poe; tượng bán thêm món sau mỗi tượng mới bạn cầu nguyện.', 'Pay in Poes; stock grows with every new statue you pray at.'),
        at: [BARGAINER_TOP, ...BARGAINERS],
      },
    ],
  },
  {
    key: 'awakening',
    name: l('Bộ Awakening', 'Hero of Awakening Set'),
    pieces: ['Armor_1096_Head', 'Armor_1096_Upper', 'Armor_1096_Lower'],
    bonus: l('Tăng sát thương', 'Attack Up'),
  },
  ...(
    [
      ['wild', 'Hero of the Wild Set', 'Armor_005'],
      ['time', 'Hero of Time Set', 'Armor_200'],
      ['hero', 'Hero Set', 'Armor_230'],
      ['twilight', 'Hero of Twilight Set', 'Armor_210'],
      ['sky', 'Hero of the Sky Set', 'Armor_215'],
      ['wind', 'Hero of Winds Set', 'Armor_205'],
    ] as const
  ).map(([key, en, id]): ArmorSet => ({
    key,
    name: l(en, en),
    pieces: [`${id}_Head`, `${id}_Upper`, `${id}_Lower`],
    bonus: l('Tăng sát thương', 'Attack Up'),
    note: l(
      'Ba rương dưới Depths. Mỗi rương có một Old Map trên các đảo trời chỉ vị trí, nhưng không cần bản đồ vẫn mở được.',
      'Three chests in the Depths. Old Maps on sky islands point to each one, but you can open them without the map.',
    ),
  })),

  // ---- lone pieces
  ...(
    [
      ['Armor_024_Head', 'Tăng sát thương', 'Attack Up', '2400'],
      ['Armor_025_Head', 'Chống lạnh', 'Cold Resistance', '1300'],
      ['Armor_026_Head', 'Chống nóng', 'Heat Resistance', '1400'],
      ['Armor_027_Head', 'Chống điện', 'Shock Resistance', '1200'],
      ['Armor_028_Head', 'Bơi nhanh hơn', 'Swim Speed Up', '700'],
      ['Armor_029_Head', 'Tăng phòng thủ', 'Defense Up', '400'],
    ] as const
  ).map(([id, vi, en, price]): ArmorSet => ({
    key: id,
    name: l('', ''),
    pieces: [id],
    effect: l(vi, en),
    single: true,
    sources: [
      {
        kind: 'shop',
        pieces: [id],
        where: l('Starlight Memories, Gerudo Town', 'Starlight Memories, Gerudo Town'),
        how: l('Cửa hàng trang sức trong Gerudo Town (chỉ nữ được vào thị trấn).', 'Jewelry shop in Gerudo Town (women only, so wear a female outfit).'),
        prices: { [id]: price },
        at: [JEWELRY],
      },
    ],
  })),
  {
    key: 'Armor_049_Lower',
    name: l('', ''),
    pieces: ['Armor_049_Lower'],
    effect: l('Đi nhanh trên cát', 'Sand Speed Up'),
    single: true,
    sources: [{ kind: 'shop', pieces: ['Armor_049_Lower'], where: GERUDO_CLUB, how: GERUDO_CLUB_HOW, prices: { Armor_049_Lower: '1200' }, at: [GERUDO_TOWN] }],
  },
  {
    key: 'Armor_141_Lower',
    name: l('', ''),
    pieces: ['Armor_141_Lower'],
    effect: l('Đi nhanh trên tuyết', 'Snow Speed Up'),
    single: true,
    sources: [{ kind: 'shop', pieces: ['Armor_141_Lower'], where: GERUDO_CLUB, how: GERUDO_CLUB_HOW, prices: { Armor_141_Lower: '1300' }, at: [GERUDO_TOWN] }],
  },
  {
    key: 'monster-masks',
    name: l('Mặt nạ quái (Koltin)', 'Monster masks (Koltin)'),
    pieces: ['Armor_022_Head', 'Armor_045_Head', 'Armor_055_Head', 'Armor_056_Head', 'Armor_1125_Head'],
    effect: l('Loại quái tương ứng không tấn công bạn', 'That kind of monster won\'t attack you'),
    worth: l('Đi ngang trại quái mà không bị đánh, rất tiện để lấy đồ.', 'Walk through monster camps unbothered.'),
    sources: [
      {
        kind: 'quest',
        pieces: ['Armor_022_Head', 'Armor_045_Head', 'Armor_055_Head', 'Armor_056_Head', 'Armor_1125_Head'],
        where: KOLTIN,
        how: KOLTIN_HOW,
        prices: { Armor_022_Head: 'reward', Armor_045_Head: '2 Bubbul Gems', Armor_055_Head: '13 Bubbul Gems', Armor_056_Head: '36 Bubbul Gems', Armor_1125_Head: '28 Bubbul Gems' },
        at: [KOLTIN_CAVE],
      },
    ],
  },
  {
    key: 'divine-helms',
    name: l('Mũ Divine Beast', 'Divine Beast helms'),
    pieces: ['Armor_181_Head', 'Armor_182_Head', 'Armor_183_Head', 'Armor_184_Head'],
    effect: l(
      'Ruta: bơi nhanh · Medoh: chống lạnh · Rudania: chống bỏng · Naboris: chống điện',
      'Ruta: Swim Speed Up · Medoh: Cold Resistance · Rudania: Flame Guard · Naboris: Shock Resistance',
    ),
  },
  {
    key: 'Armor_115_Head',
    name: l('', ''),
    pieces: ['Armor_115_Head'],
    effect: l('Miễn nhiễm sét', 'Lightning Proof'),
    worth: l('Một món mà miễn nhiễm sét, khỏi phải tháo vũ khí kim loại lúc giông.', 'One piece that makes you lightning proof: keep your metal gear in storms.'),
    single: true,
    sources: [
      {
        kind: 'quest',
        pieces: ['Armor_115_Head'],
        where: l('Yiga Clan Hideout (Gerudo Highlands)', 'Yiga Clan Hideout (Gerudo Highlands)'),
        how: l('Mặc đủ bộ Yiga, vào Yiga Clan Hideout và vượt 3 thử thách của Yiga Blademaster.', 'Wear the full Yiga set, enter the Yiga Clan Hideout and clear the Yiga Blademaster\'s three trials.'),
        at: [[-3612, 1353, 's']],
      },
    ],
  },
  {
    key: 'Armor_116_Upper',
    name: l('', ''),
    pieces: ['Armor_116_Upper'],
    single: true,
    sources: [
      {
        kind: 'quest',
        pieces: ['Armor_116_Upper'],
        where: l('Tượng Bargainer Statue', 'Bargainer Statues'),
        how: l('Tìm đủ các tượng Bargainer Statue dưới Depths (nhiệm vụ "A Call from the Depths"), rồi đổi bằng Poe.', 'Find every Bargainer Statue in the Depths ("A Call from the Depths"), then buy it for Poes.'),
        at: [BARGAINER_TOP, ...BARGAINERS],
      },
    ],
  },
  {
    key: 'Armor_1076_Head',
    name: l('', ''),
    pieces: ['Armor_1076_Head'],
    single: true,
    sources: [
      {
        kind: 'quest',
        pieces: ['Armor_1076_Head'],
        where: l('Hateno Village', 'Hateno Village'),
        how: l('Hoàn thành nhiệm vụ bầu trưởng làng "The Mayoral Election" ở Hateno.', 'Finish "The Mayoral Election" side adventure in Hateno.'),
        at: [[3545, 2090, 's']],
      },
    ],
  },
  ...(
    [
      ['Armor_172_Head', 'Quái khó phát hiện bạn hơn', 'Harder for monsters to spot you'],
      ['Armor_173_Head', 'Kháng Gloom', 'Gloom Resistance'],
      ['Armor_176_Head', 'Rung khi có Korok ở gần', 'Shakes when a Korok is near'],
      ['Armor_177_Head', 'Leo ngang nhanh hơn', 'Faster sideways climbing'],
      ['Armor_178_Head', 'Không bị đóng băng', 'Unfreezable'],
      ['Armor_220_Head', 'Đi nhẹ hơn', 'Stealth Up'],
      ['Armor_175_Upper', 'Chống nóng', 'Heat Resistance'],
      ['Armor_1151_Head', '', ''],
    ] as const
  ).map(([id, vi, en]): ArmorSet => ({ key: id, name: l('', ''), pieces: [id], effect: vi ? l(vi, en) : undefined, single: true })),
]

/** Sets and lone pieces worth chasing first. */
export const WORTH_IT = new Set(ARMOR_SETS.filter((s) => s.worth).map((s) => s.key))
