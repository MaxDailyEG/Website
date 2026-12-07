# MAX DAILY — Design System (`DESIGN.md`)

> **Cashmere Roastery Counter, Espresso Ledger & Interactive Tasting Runway.**
> Broad warm-cream and alabaster editorial space around decisive carbon-black serif & geometric sans typography, anchored by a compact technical monospace operational layer, hairline studio grids, interactive zoom-to-pin product stages, and 100% `.webp` real café & cutout photography.

**Theme:** Warm Editorial Light (`60% Crema Clásica / 30% Carbon Black / 10% Caramel Gold, Coffee Brown & Verde Abeto`)
**Visual & Motion References:**
- **Meridian Runway** (`horizonx.so/explore/meridian-runway`): Hairline studio grid stage, technical monospace coordinates, depth-of-field blurred neighboring looks, numbered ticks (`01`–`06`), numbered product pins, smooth `~1.95x` camera push-in zoom on pin/panel selection, and dark *"In This Pairing"* side ledger.
- **Refero Editorial Systems** (`styles.refero.design`): Cashmere counter & dark espresso ledger discipline — crisp `1px` hairline outlines instead of heavy drop shadows, `9999px` capsule conversion pills with subtle inset top highlights, and `IBM Plex Mono` uppercase micro-labels above `Cormorant Garamond` editorial headings.

---

## 1. Locked Color Tokens (60 / 30 / 10 Rule)

| Name | Hex | CSS Variable | Role |
|---|---|---|---|
| Crema Clásica | `#F5EFE2` | `--crema-clasica` | Primary page canvas (60% dominant warm cream foundation) |
| Alabaster Paper | `#FAF6EE` | `--crema-alabaster` | Elevated editorial cards, lookbook stage surfaces, pill controls |
| Warm Linen | `#E9DFCE` | `--crema-linen` | Recessed pedestals, thumbnail wells, subtle surface contrast |
| Carbon Black | `#141312` | `--black-carbon` | Primary display ink, stacked `MAX` wordmark, filled capsule buttons |
| Espresso Ledger | `#1B1511` | `--espresso-ledger` | Contained dark product-ledger panels (*In This Pairing*, Social Tablet) |
| Charcoal Ink | `#262422` | `--black-charcoal` | Section headings and high-contrast editorial copy |
| Coffee Brown | `#77583C` | `--coffee-brown` | Menu prices (`EGP`), monospace operational eyebrows, warm ledger cues |
| Caramel Gold | `#B5854B` | `--gold-caramel` | Stacked `DAILY` wordmark fill, `1px` hairline borders, vector ornaments |
| Soft Gold | `#D6B284` | `--gold-soft` | Inverted accent typography on Carbon Black & Espresso Ledger panels |
| Stone Hairline | `#D4CFC7` | `--stone-gray` | Quiet structural dividers, dotted print leaders, grid rules |
| Verde Abeto | `#163828` | `--verde-abeto` | Botanical & ceremonial matcha badges, positive fresh-prep indicators |

---

## 2. Typography System

1. **Editorial Display & Chapter Voice — `Cormorant Garamond` (`--font-serif` / `.font-editorial`)**
   - Weights: `500, 600, 700` (Normal & Italic)
   - Role: Hero statements, menu chapter titles (*Bagels*, *Hot Drinks*, *Matcha*), tasting pull-quotes, and *Inside Max Daily* story headlines.
2. **Interface, Product Names & Conversion Controls — `Montserrat` (`--font-sans` / `.font-ui`)**
   - Weights: `400, 500, 600, 700`
   - Role: Product titles, body descriptions, navigation pills, and `9999px` capsule buttons.
3. **Operational & Runway Index Layer — `IBM Plex Mono` (`--font-mono` / `.font-mono-ledger`)**
   - Weights: `400, 500`
   - Sizes: `10px`–`12px`, uppercase, `letter-spacing: 0.14em`–`0.22em`
   - Role: Runway indices (`PAIRING 01 / 06`), numbered pin badges, category counters, timestamps, and price tags.

---

## 3. Surfaces, Hairline Grids & Elevation

- **Hairline Studio Grid (`.studio-hairline-grid`)**: `28px × 28px` architectural graph-paper lines at `1px` in `rgba(181, 133, 75, 0.13)` over `#FAF6EE`, giving transparent `.webp` cutouts a tactile studio stage without WebGL/360° overhead.
- **Restrained Elevation**: Rely on surface contrast (`#F5EFE2` -> `#FAF6EE` -> `#1B1511`), `1px` Caramel Gold / Stone borders, and natural transparent-cutout contact shadows rather than heavy SaaS card shadows.
- **Filled Capsule Buttons (`.pill-ledger-inset`)**: `9999px` border radius, Carbon Black `#141312` or Coffee Brown `#77583C` fill, Alabaster `#FAF6EE` label, and subtle top inset highlight `rgba(255, 255, 255, 0.10) 0 1px 0 inset`.

---

## 4. Motion Graphics & Performance Rules

- **100% `.webp` Raster Pipeline**: Every café photograph, menu cutout, texture, and admin upload is served as compressed `.webp` with `decoding="async"` and immutable static cache headers.
- **GPU-Only Compositing**: Animate `transform` (`translate3d`, `scale`, `rotateX`, `rotateY`) and `opacity` or SVG `pathLength` — zero layout thrashing, zero Three.js bundle weight.
- **Camera Push-In Zoom**: Tapping a numbered pin on the Tasting Runway or Product Pedestal animates `scale` (`1` -> `1.9`) and `x/y` translation with a tuned spring (`stiffness: 260, damping: 28`), respecting `prefers-reduced-motion`.
