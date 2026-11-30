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
      ["Đầu game", "Zonaite Sword", "Captain Construct I Horn", "6 + 3 (Zonaite) + 5 = 14", "Dễ kiếm trên Great Sky Island, mạnh hơn đồ gỗ"],
      ["Đầu game", "Thick Stick", "Boulder", "Thành búa", "Đập tường nứt, đào quặng"],
      ["Giữa game", "Zora Sword (Decayed)", "Black Lizalfos Horn (+26)", "32, khi ướt 64", "Đồ Zora: người ướt là ×2"],
      ["Giữa game", "Gerudo Scimitar", "Black Lizalfos Horn", "Sừng được ×2 = +52", "Strong Fusion, đánh boss sướng"],
      ["Giữa game", "Royal Claymore ✨", "Captain Construct IV Horn (+35)", "69, khi Flurry Rush 138", "Né chuẩn là ăn ×2"],
      ["Giữa → cuối", "Forest Dweller's", "Puffshroom / Muddle Bud", "Tung khói / quái quay ra đánh nhau", "Xử trại quái đông"],
      ["Cuối game", "Lightscale Trident", "Silver Lynel Saber Horn", "77, khi ướt 154", "Vũ khí chính ngon nhất, 70 độ bền"],
      ["Cuối game", "Scimitar of the Seven", "Silver Lynel Saber Horn", "138", "Một tay nên vẫn cầm khiên, 60 độ bền"],
      ["Cuối game", "Royal Claymore ✨", "Silver Lynel Saber Horn", "89, khi Flurry Rush 178", "Đồ nặng chuyên đánh boss"],
      ["Cuối game", "Eightfold Blade ✨", "Silver Lynel Saber Horn", "70, đánh lén ≈1.120", "Một nhát dọn trại quái"],
      ["Cuối game", "Một tay / giáo", "Gleeok Frost Horn (+30)", "Chém là đóng băng", "Khoá cứng quái"],
      ["Chỉ khi đang cưỡi Lynel", "Royal Guard's Claymore ✨ (Attack Up +10)", "Molduga Jaw, để còn đúng 1 độ bền", "≈875 mỗi nhát", "Chém khi cưỡi Lynel không tốn độ bền"],
    ],
    arrows: [
      ["Bomb Flower", "Nổ to", "Dọn đám đông, phá thùng gỗ và quặng"],
      ["Keese / Aerocuda / Octorok Eyeball", "Tên tự đuổi mục tiêu", "Địch chạy nhanh; bắn lên trời là tên tự lao xuống"],
      ["Eyeball của Keese lửa/băng/điện", "Tự đuổi + gây nguyên tố", "Vừa tự ngắm vừa gây hiệu ứng"],
      ["Chuchu Jelly trắng, Ice Fruit, Sapphire", "Đóng băng", "Đóng băng boss rồi đổi vũ khí mạnh nhất để chém"],
      ["Chuchu Jelly đỏ, Fire Fruit, Ruby", "Lửa", "Đốt cỏ, khắc quái băng"],
      ["Chuchu Jelly vàng, Shock Fruit, Topaz", "Giật điện, làm quái rơi vũ khí", "Quái đứng trong nước"],
      ["Chuchu Jelly thường, Splash Fruit, Opal", "Nước", "Rửa Sludge, làm ướt người để đồ Zora ×2"],
      ["Muddle Bud", "Quái quay ra đánh nhau", "Trại quái đông"],
      ["Puffshroom", "Tung khói che mắt", "Để lẻn vào đánh lén"],
      ["Keese Wing", "Bay xa hơn", "Bắn tầm xa"],
      ["Ancient Blade", "Thành mũi tên Ancient", "Sát thương cực lớn"],
    ],
    shields: [
      ["Khiên rẻ + Rocket", "Giơ khiên là phóng thẳng lên trời", "Rocket mất sau 1 lần, khiên còn nguyên"],
      ["Khiên bền + Mine Cart", "Lướt như trượt ván, chạy trên ray", "Lướt vẫn mòn khiên"],
      ["Khiên bền + Sled", "Lướt tốt trên tuyết, cát, dốc", "Tuyết và cát lướt không mất độ bền"],
      ["Khiên bền + Zonai Wing", "Nhảy cao hơn, dễ vào slow-motion để bắn cung", "Wing ở lại tới khi khiên vỡ"],
      ["Mighty Zonaite Shield + Frost/Flame/Beam Emitter", "Phun băng/lửa/tia liên tục khi giơ khiên", "Tốn pin và độ bền khiên"],
      ["Zonaite Shield + Cannon", "Bắn đạn nổ, phá đá từ xa", "Tốn pin, hại khiên, giật lùi"],
      ["Zonaite Shield + Hydrant", "Phun nước rửa Sludge, làm ướt", "Làm ướt người để đồ Zora ×2"],
      ["Khiên bền + Ruby/Sapphire/Topaz", "Đỡ đòn là phản lửa/băng/điện", "Dùng nhiều lần; sừng Gleeok cần Perfect Guard"],
      ["Lynel Shield + sừng nhọn", "Đỡ hoặc Perfect Guard là gây sát thương", "Tốn sừng quái"],
      ["Khiên rẻ + Puffshroom / Muddle Bud", "Tung khói để đánh lén / quái quay ra đánh nhau", "Dùng 1 lần là mất"],
    ],
  },
  en: {
    combos: [
      ["Early game", "Zonaite Sword", "Captain Construct I Horn", "6 + 3 (Zonaite) + 5 = 14", "Easy early damage"],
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
