# MAX DAILY — Digital Café Experience

Ultra-fast, 100% `.webp` mobile-first interactive café website, **Meridian-style Interactive Tasting Runway Stage** (`zoom-to-pin`), **Swipeable Floating Tasting Deck** menu, **Inside Max Daily** News & Photos hub, **Countertop Social Hub**, and **Full-Access Admin CMS** built for **MAX DAILY (`Est. 2016`)**.

## Quick Start

```bash
npm install
npm run prepare:assets   # Re-generates 100% .webp café photos, branding textures & 77 menu cutouts
npm run dev              # Starts http://localhost:3000
```

## Production Build

```bash
npm run typecheck
npm run build
npm run start
```

## Key Routes
- `/` — Cinematic Intro (`<3s`, skippable, `prefers-reduced-motion` aware) + Motion Editorial Hero + **Interactive Tasting Runway Stage** (6 curated pairings with numbered pins, `~1.9x` camera push-in zoom & dark Espresso Ledger) + `MD-01..MD-06` Portrait Showcase Cards + **Inside Max Daily** (filterable News & Photos bento grid + Lightbox)
- `/menu` — Two-Chapter Editorial Cover (Breakfast vs. Drinks & Desserts), Swipeable Floating Single-Item Tasting Deck (`1.7x` detail push-in zoom + Quick-Jump Scrubber), Editorial Spread/Portrait Cards, and Classic V5 Print List
- `/product/[slug]` — Indexable individual product detail routes for all 73 verified V5 items
- `/visit` — Address, directions, opening hours, contact channels, and conditional `CafeOrCoffeeShop` JSON-LD
- `/admin` — Protected Full-Access Admin CMS (`/admin/login`, `/admin/products`, `/admin/categories`, `/admin/inside`, `/admin/settings`) with automatic server-side `.webp` upload compression

## Design & Architecture Docs
- [DESIGN.md](./DESIGN.md)
- [PROJECT_BRIEF.md](./PROJECT_BRIEF.md)
- [ASSET_INVENTORY.md](./ASSET_INVENTORY.md)
- [DESIGN_SYSTEM.md](./DESIGN_SYSTEM.md)
- [TECHNICAL_ARCHITECTURE.md](./TECHNICAL_ARCHITECTURE.md)
- [DATABASE_SCHEMA.md](./DATABASE_SCHEMA.md)
- [DEVELOPMENT_ROADMAP.md](./DEVELOPMENT_ROADMAP.md)
- [ENVIRONMENT_VARIABLES.md](./ENVIRONMENT_VARIABLES.md)
- [DEPLOYMENT_GUIDE.md](./DEPLOYMENT_GUIDE.md)
- [TESTING_REPORT.md](./TESTING_REPORT.md)
- [PROGRESS_LOG.md](./PROGRESS_LOG.md)
