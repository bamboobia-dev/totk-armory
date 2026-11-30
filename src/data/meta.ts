import type { Lang } from '../i18n'

export interface MetaContent {
  /** stage, base weapon, material, result, why */
  combos: string[][]
  /** material, effect, when to use */
  arrows: string[][]
  /** combo, what it does, notes */
  shields: string[][]
}

export const META: Record<Lang, MetaContent> = {
  vi: {
    combos: [
      ["Đầu game", "Zonaite Sword", "Captain Construct I Horn", "Cao hơn gốc + Zonaite-Powered", "Tăng sát thương sớm"],
      ["Đầu game", "Thick Stick", "Boulder", "Búa", "Đập tường nứt, đào quặng"],
      ["Giữa game", "Zora Sword (mục)", "Black Lizalfos Horn (+26)", "32, ướt 64", "Water Warrior nhân đôi"],
      ["Giữa game", "Gerudo Scimitar", "Black Lizalfos Horn", "Sừng ×2 = +52", "Strong Fusion đánh boss"],
      ["Giữa game", "Royal Claymore ✨", "Captain Construct IV Horn (+35)", "69, Flurry 138", "Thưởng né đúng lúc"],
      ["Giữa → cuối", "Forest Dweller's", "Puffshroom / Muddle Bud", "Khói / địch đánh nhau", "Khống chế đám đông"],
      ["Cuối game", "Lightscale Trident", "Silver Lynel Saber Horn", "77, ướt 154", "Vũ khí chính tốt nhất, 70 độ bền"],
      ["Cuối game", "Scimitar of the Seven", "Silver Lynel Saber Horn", "138", "Một tay, cầm khiên, 60 độ bền"],
      ["Cuối game", "Royal Claymore ✨", "Silver Lynel Saber Horn", "89, Flurry 178", "Vũ khí nặng đánh boss"],
      ["Cuối game", "Eightfold Blade ✨", "Silver Lynel Saber Horn", "70, Sneakstrike ≈1.120", "Xoá trại quái"],
      ["Cuối game", "Một tay / giáo", "Gleeok Frost Horn (+30)", "Đóng băng liên tục", "Khống chế nguyên tố"],
      ["Chỉ khi cưỡi Lynel", "Royal Guard's Claymore ✨ (Attack Up +10)", "Molduga Jaw, còn 1 độ bền", "≈875 mỗi nhát", "Cưỡi Lynel không tốn độ bền"],
    ],
    arrows: [
      ["Bomb Flower", "Nổ diện rộng", "Dọn đám đông, phá hộp/quặng"],
      ["Keese / Aerocuda / Octorok Eyeball", "Tự tìm mục tiêu", "Địch nhanh; bắn lên trời là tự lao xuống"],
      ["Eyeball Keese lửa/băng/điện", "Tự tìm + nguyên tố", "Vừa tự ngắm vừa gây hiệu ứng"],
      ["Chuchu Jelly trắng, Ice Fruit, Sapphire", "Đóng băng", "Boss đơn lẻ, rồi đổi vũ khí mạnh"],
      ["Chuchu Jelly đỏ, Fire Fruit, Ruby", "Lửa", "Đốt cỏ, quái băng"],
      ["Chuchu Jelly vàng, Shock Fruit, Topaz", "Điện, làm rơi vũ khí", "Địch trong nước"],
      ["Chuchu Jelly thường, Splash Fruit, Opal", "Nước", "Rửa Sludge, kích Water Warrior"],
      ["Muddle Bud", "Địch đánh nhau", "Trại quái đông"],
      ["Puffshroom", "Khói che mắt", "Mở đường Sneakstrike"],
      ["Keese Wing", "Bay xa hơn", "Bắn tầm xa"],
      ["Ancient Blade", "Mũi tên Ancient", "Sát thương cực lớn"],
    ],
    shields: [
      ["Khiên rẻ + Rocket", "Giơ khiên là phóng thẳng lên trời", "Rocket mất sau 1 lần, khiên còn nguyên"],
      ["Khiên bền + Mine Cart", "Lướt như trượt ván, chạy trên ray", "Lướt vẫn mòn khiên"],
      ["Khiên bền + Sled", "Lướt tốt trên tuyết, cát, dốc", "Tuyết và cát lướt không mất độ bền"],
      ["Khiên bền + Zonai Wing", "Nhảy cao hơn, dễ vào slow-motion", "Wing ở lại tới khi khiên vỡ"],
      ["Mighty Zonaite Shield + Frost/Flame/Beam Emitter", "Phun băng/lửa/tia liên tục khi giơ khiên", "Tốn pin và độ bền khiên"],
      ["Zonaite Shield + Cannon", "Bắn đạn nổ, phá đá từ xa", "Tốn pin, hại khiên, giật lùi"],
      ["Zonaite Shield + Hydrant", "Phun nước rửa Sludge, làm ướt", "Kích Water Warrior cho vũ khí Zora"],
      ["Khiên bền + Ruby/Sapphire/Topaz", "Đỡ đòn phản lửa/băng/điện", "Dùng nhiều lần; sừng Gleeok cần Perfect Guard"],
      ["Lynel Shield + sừng nhọn", "Sát thương khi đỡ và Perfect Guard", "Dùng nguyên liệu chiến đấu"],
      ["Khiên rẻ + Puffshroom / Muddle Bud", "Khói Sneakstrike / địch đánh nhau", "Mất khi kích hoạt"],
    ],
  },
  en: {
    combos: [
      ["Early game", "Zonaite Sword", "Captain Construct I Horn", "Above base + Zonaite-Powered", "Easy early damage"],
      ["Early game", "Thick Stick", "Boulder", "Hammer", "Breaks cracked walls and ore"],
      ["Midgame", "Zora Sword (decayed)", "Black Lizalfos Horn (+26)", "32, wet 64", "Water Warrior doubles it"],
      ["Midgame", "Gerudo Scimitar", "Black Lizalfos Horn", "Horn ×2 = +52", "Strong Fusion boss damage"],
      ["Midgame", "Royal Claymore ✨", "Captain Construct IV Horn (+35)", "69, Flurry 138", "Rewards good dodges"],
      ["Mid → late", "Forest Dweller's", "Puffshroom / Muddle Bud", "Smoke / enemies fight each other", "Crowd control"],
      ["Endgame", "Lightscale Trident", "Silver Lynel Saber Horn", "77, wet 154", "Best main weapon, 70 durability"],
      ["Endgame", "Scimitar of the Seven", "Silver Lynel Saber Horn", "138", "One-handed, keeps your shield, 60 durability"],
      ["Endgame", "Royal Claymore ✨", "Silver Lynel Saber Horn", "89, Flurry 178", "Heavy boss weapon"],
      ["Endgame", "Eightfold Blade ✨", "Silver Lynel Saber Horn", "70, Sneakstrike ≈1,120", "Clears camps"],
      ["Endgame", "One-handed / spear", "Gleeok Frost Horn (+30)", "Repeated freezing", "Elemental control"],
      ["Mounted on a Lynel only", "Royal Guard's Claymore ✨ (Attack Up +10)", "Molduga Jaw, at 1 durability", "≈875 per hit", "Mounted hits cost no durability"],
    ],
    arrows: [
      ["Bomb Flower", "Big explosion", "Crowds, crates and ore"],
      ["Keese / Aerocuda / Octorok Eyeball", "Homing", "Fast enemies; fire into the sky and it homes in"],
      ["Fire/Ice/Electric Keese Eyeball", "Homing + element", "Aims itself and adds the effect"],
      ["White Chuchu Jelly, Ice Fruit, Sapphire", "Freeze", "Single strong enemies, then switch to your best weapon"],
      ["Red Chuchu Jelly, Fire Fruit, Ruby", "Fire", "Burn grass, ice monsters"],
      ["Yellow Chuchu Jelly, Shock Fruit, Topaz", "Shock, disarms", "Enemies in water"],
      ["Chuchu Jelly, Splash Fruit, Opal", "Water", "Washes Sludge, triggers Water Warrior"],
      ["Muddle Bud", "Enemies fight each other", "Crowded camps"],
      ["Puffshroom", "Smoke screen", "Sets up sneakstrikes"],
      ["Keese Wing", "Flies further", "Long range shots"],
      ["Ancient Blade", "Ancient arrow", "Massive damage"],
    ],
    shields: [
      ["Cheap shield + Rocket", "Raise the shield to launch straight up", "Rocket is used up, the shield stays"],
      ["Durable shield + Mine Cart", "Skateboard-style surfing, rides rails", "Surfing still wears the shield"],
      ["Durable shield + Sled", "Better surfing on snow, sand, slopes", "Snow and sand surfing costs no durability"],
      ["Durable shield + Zonai Wing", "Higher surf jump, easy bullet time", "Wing stays until the shield breaks"],
      ["Mighty Zonaite Shield + Frost/Flame/Beam Emitter", "Continuous ice/fire/beam while guarding", "Drains battery and shield durability"],
      ["Zonaite Shield + Cannon", "Explosive shells, breaks rocks from range", "Drains battery, damages shield, recoil"],
      ["Zonaite Shield + Hydrant", "Sprays water, clears Sludge, gets you wet", "Triggers Water Warrior on Zora weapons"],
      ["Durable shield + Ruby/Sapphire/Topaz", "Fire/ice/shock retaliation on block", "Reusable; Gleeok horns need a Perfect Guard"],
      ["Lynel Shield + sharp horn", "Damage on block and Perfect Guard", "Uses a combat material"],
      ["Cheap shield + Puffshroom / Muddle Bud", "Smoke for sneakstrikes / enemies fight each other", "Used up when triggered"],
    ],
  },
}
