# MAX DAILY — Design System Specification

## 1. Official Locked 60 / 30 / 10 Color Palette
Extracted directly from `Brand_Color_Palette_System/tokens/official-max-daily-60-30-10.json` and the V5 Print Menu artwork (`src/styles/tokens.css`).

| Ratio | Token | Hex | Role |
|---|---|---|---|
| **60% Dominant Cream** | `--crema-clasica` | `#F5EFE2` | Primary warm page canvas |
| | `--crema-alabaster` | `#FAF6EE` | Elevated cards, tasting sheets, modals, nav surfaces |
| | `--crema-linen` | `#E9DFCE` | Subtle recessed pills, active badges, hover washes |
| **30% Structural Black** | `--black-carbon` | `#141312` | `MAX` wordmark, primary ink, primary buttons, tablet bezel |
| | `--black-charcoal` | `#262422` | Editorial category headings |
| | `--ink-muted-raw` | `#4B4743` | Product descriptions & body copy |
| **10% Editorial Accents** | `--gold-caramel` | `#B5854B` | `DAILY` wordmark, hairline rules, active tabs, hotspot rings |
| | `--coffee-brown` | `#77583C` | Prices, uppercase section eyebrows, section underlines |
| | `--stone-gray` | `#D4CFC7` | Hairline dividers & subtle borders |
| | `--verde-abeto` | `#163828` | Botanical signature accent (*"But First, Max Daily."*) |

## 2. Typography
Loaded via `next/font/google` with `display: swap`:
- **Editorial Display & Notes (`--font-serif`)**: `Cormorant Garamond` (500, 600, Normal & Italic) — used for italic category titles, brand quotes, and flavor notes (`White / Dark`, `Hot / Iced`).
- **Wordmark, Product UI & Numerals (`--font-sans`)**: `Montserrat` (400, 500, 600, 700) — used for product names, prices (`EGP`), navigation pills, buttons, and admin controls.

## 3. Tactile & Accessibility Standards
- **Touch Targets**: Minimum `44×44px` (`min-h-11` / `min-h-12`) across bottom nav, category pills, deck controls, hotspots, and modal triggers.
- **Contrast**: Carbon Black `#141312` on Crema Clásica `#F5EFE2` achieves `> 15:1` AAA contrast; Coffee Brown `#77583C` on Alabaster `#FAF6EE` achieves `5.6:1` AA contrast; Verde Abeto `#163828` achieves `11.5:1` AAA contrast.
- **Motion Restraint**: Respects `prefers-reduced-motion: reduce`; zero neon, zero SaaS purple/blue gradients, zero decorative clutter.
