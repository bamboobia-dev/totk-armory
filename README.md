# Lookout Landing

Trạm tra cứu TOTK (TOTK companion): vũ khí, Fuse, nguyên liệu, nấu ăn và bản đồ korok / đền thờ đọc từ file save. Trước đây tên là TOTK Armory.

Tra cứu sát thương, độ bền và máy tính Fuse cho *The Legend of Zelda: Tears of the Kingdom*.
Lookup tables and a Fuse calculator for *Tears of the Kingdom*, in Vietnamese and English.

- **Tra cứu** (`#/vi`): 80 vũ khí cận chiến, 30 cung, 33 khiên. Tìm trên mọi loại, lọc theo đặc tính, sắp xếp theo cột, xem dạng danh sách hoặc lưới. Bộ lọc nằm trên URL (`/vi?cat=two&q=royal&f=zora`).
- **Tính Fuse** (`/vi/forge?w=royal-claymore&m=molduga-jaw`): 89 nguyên liệu, có ô tìm kèm ảnh; tính Strong Fusion (Gerudo), Water Warrior (Zora), Flurry Rush (Royal), Zonaite-Powered và Bone Weapon Proficiency.
- **Nguyên liệu** (`/vi/materials`, `/vi/material/molduga-jaw`): 89 nguyên liệu Fuse, Fuse Attack và hạng, quái nào rơi (kèm nơi hay gặp quái đó) lấy từ Hyrule Compendium API.
- **Combo Fuse** (`/vi/fuse`): combo vũ khí, mũi tên, khiên.
- **Cơ chế** (`/vi/mechanics`): độ bền tiêu hao thế nào.
- **Bản đồ** (`/vi/map`, `/vi/map?t=shrine`): 900 vị trí korok và 152 đền thờ (kèm 120 rễ sáng). Mở `progress.sav` để thấy cái nào còn thiếu; file đọc ngay trong trình duyệt, tiến độ nhớ trong `localStorage`. Ảnh bản đồ nằm ở `public/map/hyrule-surface.webp` (ghép từ map Zelda Dungeon, đã căn toạ độ), icon đền thờ ở `public/map/shrine-icon.png`; cả hai © Nintendo.
- **Giáp** (`/vi/armor`, `/vi/map?t=armor`): 135 món giáp, 85 rương giáp (mặt đất, đảo trời, Depths) và các cửa hàng / nhiệm vụ cho giáp, kèm set bonus và cách lấy. Món đã có đọc từ cờ `IsGet.Armor_*` trong save. `src/data/armorPieces.ts` và icon `public/armor/` sinh bằng `scripts/gen-armor.py` (từ dữ liệu map Zelda Dungeon và savegame-editors của Marc Robledo); `src/data/armorSets.ts` viết tay.
- **Chi tiết món** (`/vi/item/royal-claymore`): chỉ số của app + mô tả, địa điểm, rơi ra từ [Hyrule Compendium API](https://github.com/gadhagod/Hyrule-Compendium-API) (`api.hyrule-compendium.com`, gọi từ trình duyệt, cache trong phiên).

Đổi `vi` thành `en` trong URL để xem bản tiếng Anh. Tên món là link tới trang Zelda Wiki tương ứng.

## Chạy local

```bash
npm install
npm run dev      # http://localhost:5173
npm test         # Vitest, kiểm tra công thức Fuse
npm run build    # ra thư mục dist/
```

Yêu cầu Node 22.22 trở lên (React Router 8).

## Cấu trúc

```
src/
├─ data/          # chỉ số liệu: weapons, bows, shields, materials, meta (combo), types
├─ i18n/          # vi.ts (định nghĩa kiểu Dict), en.ts, useLang() đọc /:lang trên route
├─ lib/
│  ├─ fuse.ts     # calculateFuse(): hàm thuần, có test
│  ├─ compendium.ts / useCompendium.ts  # client Hyrule Compendium API + hook
│  ├─ items.ts    # slug URL cho trang chi tiết
│  ├─ progress.ts # đọc progress.sav (bảng hash murmur3), đếm korok / đền thờ; có test
│  ├─ localStore.ts # tiến độ và đánh dấu tay lưu trong trình duyệt
│  └─ wiki.ts     # link Zelda Wiki
├─ components/    # Layout, Forge, Ledger, Gauge, Icon, WikiLink, DataTable, MechanicsCards
├─ pages/         # ArmoryPage, FuseMetaPage, MechanicsPage, NotFoundPage
├─ router.tsx     # React Router, URL sạch (/vi/item/…); link cũ dạng #/ tự chuyển
└─ main.tsx
tests/  # fuse.test.ts, compendium.test.ts
```

- Sửa số liệu: chỉ đụng `src/data/`.
- Thêm trang: tạo component trong `src/pages/`, thêm route vào `src/router.tsx` và link vào `Layout`.
- Thêm ngôn ngữ: tạo `src/i18n/<lang>.ts` kiểu `Dict`, thêm vào `LANGS`/`DICTS`, thêm nội dung trong `src/data/meta.ts`.

## URL, xem trước link, cài app

- URL sạch nhờ `createBrowserRouter`; `vercel.json` trả `index.html` cho các đường dẫn không có file.
- `scripts/prerender.ts` chạy sau `vite build`: tạo 480 file HTML (mọi trang × 2 ngôn ngữ) có `<title>`, mô tả, Open Graph/Twitter riêng, cộng `sitemap.xml` và `robots.txt`. Đặt `SITE_URL` để đổi tên miền (mặc định `https://totk-armory-bamboobia.vercel.app`).
- PWA (`vite-plugin-pwa`): cài lên màn hình chính, mở offline; dữ liệu và ảnh Hyrule Compendium được cache sau lần xem đầu (ảnh 60 ngày, dữ liệu 30 ngày).
- Icon app và ảnh `og.png` là hình tự vẽ, không phải hình trong game (ảnh bản đồ và icon đền thờ trong `public/map/` thì là của Nintendo).

## Công thức Fuse

```
sát thương = (gốc + Zonaite bonus + nguyên liệu × (Strong Fusion ? 2 : 1))
             × (ướt & Zora ? 2) × (Flurry Rush & Royal ? 2) × (giáp xương & món xương ? 1.8)
tổng số đòn = độ bền gốc + 25   (vũ khí Gerudo trừ Scimitar of the Seven: + 5)
```

Kiểm chứng: Strong Zonaite Sword (7) + Captain Construct II Horn (15) = 27, khớp với trong game.

## Deploy

Trang chạy trên Vercel: https://lookout-landing.vercel.app (địa chỉ cũ totk-armory.vercel.app vẫn trỏ vào cùng trang) (tự deploy khi push vào `main`, mỗi pull request có link xem thử).
Workflow `.github/workflows/ci.yml` chạy test và build ở mọi pull request và mỗi lần push vào `main`.

## Nguồn số liệu

- Sát thương: [Zelda Dungeon](https://zeldadungeon.net/wiki/Tears_of_the_Kingdom_One-Handed_Weapons)
- Độ bền, khiên, cung: [Kiranico](https://zelda.kiranico.com/totk/data/weapons)
- Cơ chế Fuse: [Zelda Wiki](https://zeldawiki.wiki/wiki/Fuse)
- Fuse Attack Power: [GameRiv](https://gameriv.com/monster-parts-zelda-tears-of-the-kingdom/), [GameWith](https://gamewith.net/zelda-totk/article/show/39053)
- Combo: [ConsolePulse](https://consolepulse.com/nintendo/zelda/guides/zelda-totk-best-weapon-fusions-every-stage)

Sát thương là số hiển thị trong game, chưa tính modifier ngẫu nhiên.

## Chưa chắc chắn

- Một nguồn (QuestFern) nói vũ khí Royal Guard, Gloom và đồ rẻ (Tree Branch, Torch…) chỉ được +10 độ bền khi Fuse; app hiện vẫn tính +25.
- Master Sword: nguồn mâu thuẫn về việc 25 độ bền cộng thêm có hồi lại sau khi sạc.

Icon là hình vẽ riêng, không phải hình trong game. Fan project, không liên quan tới Nintendo.
