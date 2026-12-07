# MAX DAILY — Asset Inventory

All original source files remain untouched inside `./assets/`. Web-optimized assets are generated reproducibly via `npm run prepare:assets` (`scripts/prepare-assets.mjs`).

## 1. Brand Logos & Paper Texture
| Source File (`./assets/`) | Optimized Web Path (`./public/`) | Notes |
|---|---|---|
| Inline SVG from V5 Menu HTML | `src/components/branding/MaxDailyLogo.tsx` | Exact vector stacked `MAX` (`#141312`) / `DAILY` (`#B5854B`) paths |
| `1_Front_Vertical_Logo_Black_Transparent.png` | `/branding/logo-black.webp`, `/branding/logo-black.png` | High-res transparent monochrome logo |
| `1_Front_Vertical_Logo_White_Transparent.png` | `/branding/logo-white.webp` | White variant for dark surfaces |
| `MAX_DAILY_vertical_stacked_cream_gold_transparent.png` | `/branding/logo-cream-gold.webp` | Cream + Caramel Gold variant |
| `2_Back_Slogan_And_Hands_Continuous_Line_White_Transparent.png` | `/branding/slogan-hands-white.webp` | Continuous-line hands & slogan mark |
| `assets/paper_bg_300dpi.jpg` | `/branding/paper-texture.webp` | 300-DPI warm cotton paper grain |

## 2. Real Café Photographs & Reconstructed 360° Panorama
| Asset | Optimized Web Path (`./public/`) | Type & Honesty Classification |
|---|---|---|
| `WhatsApp Image 2026-11-08 at 9.37.34 PM.jpeg` | `/images/cafe/cafe-main-interior.webp` | Original unedited real café photo (Double-height lounge, rattan pendant lights, mezzanine, front bar) |
| `WhatsApp Image 2026-11-28 at 4.33.42 AM (1).jpeg` | `/images/cafe/cafe-espresso-bar.webp` | Original unedited real café photo (Speckled granite bar, 2-group espresso machine, grinder) |
| `WhatsApp Image 2026-11-28 at 4.33.43 AM.jpeg` | `/images/cafe/cafe-prep-station.webp` | Original unedited real café photo (Barista counter & wooden syrup backbar shelves) |
| `WhatsApp Image 2026-11-28 at 4.33.42 AM.jpeg` | `/images/cafe/cafe-story-wall.webp` | Original unedited real café photo (*"Enjoy life and a cup of coffee"* mural & seating) |
| Magnific 4-reference synthesis (`Do6u3Qipcl`) | `/panorama/max-daily-360-high.webp` (`3200×1600`), `-std.webp` (`2048×1024`), `-lite.webp` (`1280×640`) | **AI-Reconstructed 2:1 Equirectangular 360° Panorama** synthesized from the 4 real café photographs with wrap-blended ±180° seams. Clearly tagged in UI & Admin and swappable anytime with an on-site 360° camera capture. |

## 3. Verified Print Menu Sources & Transparent HD Cutouts
- **Breakfast Menu Source**: `assets/MAX_DAILY_Breakfast_Menu_Back_Final_A4.html` — **7 items** across 3 categories (`Bagels & Sourdough`, `Croissants`, `Salads`). All 7 transparent plate cutouts optimized from `assets/assets/breakfast_back_final/` to `/images/menu/*.webp`.
- **Drinks & Desserts Menu Source**: `assets/MAX_DAILY_Illustrated_Menu_V5_Final_A4.html` — **66 items** across 9 categories (`Hot Drinks`, `Pour Over`, `Signatures & Matcha`, `Iced Coffee`, `Soda`, `Refreshers`, `Milkshakes`, `Smoothies`, `Desserts`) + **9 Cup Extras**. All 66 transparent cup/dessert cutouts optimized from `assets/12_All_Menu_Items_HD/` to `/images/menu/*.webp`.
- **Bonus Inactive Category**: 3 Soft Drinks cutouts (`mineral-water-small.webp`, `canned-cola.webp`, `red-bull.webp`) optimized and pre-staged for optional 1-click activation in `/admin/categories`.

## 4. Editorial Duotone Café Icon Pack
- **34 SVG icons** in `/icons/cafe/*.svg` (`manifest.json` + `src/data/cafe-icons.ts`), sourced from open-source Iconify Phosphor Duotone vectors and recolored to MAX DAILY's locked palette (`#141312` Carbon Black ink + `#B5854B` Caramel Gold, `#77583C` Coffee Brown, and `#163828` Verde Abeto duotone layers).

## 5. Pending External Inputs (Non-Blocking, Editable in `/admin/settings`)
- Verified physical street address, phone number, WhatsApp number, and confirmed operating hours.
- Official Instagram, Facebook, Google Maps, and Google Reviews URLs / Google Place ID.
- Optional on-site 360° equirectangular camera capture (drop-in uploadable in `/admin/panorama`).
- Production Supabase credentials (`NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY`).
