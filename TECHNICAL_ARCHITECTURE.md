# MAX DAILY — Technical Architecture

## 1. Stack Selection
- **Framework**: Next.js 15 (App Router, React 19, TypeScript 5, Tailwind CSS 4)
- **Zero-WebGL Ultra-Fast Bundle**: Removed `three` and all 360° panorama routes/textures so every route ships lightweight React + GPU-composited `framer-motion` animations.
- **Motion Graphics & Interactive Stages**: `framer-motion` (`ScrollProgressRibbon`, `RoasteryStampBadge`, `SteamWispGraphic`, `EditorialMarqueeBand`, `AnimatedGoldDivider`, `TiltInteractiveCard`, `TastingRunwayStage` `~1.9x` camera push-in pin zoom, and `FloatingMenuDeck`).
- **100% `.webp` Pipeline**: Static assets in `public/` are strictly `.webp` + `.svg`, served with `Cache-Control: public, max-age=31536000, immutable` and `decoding="async"`. Admin uploads (`/api/admin/upload`) automatically transcode JPEG/PNG/AVIF/WebP to optimized `.webp` (`max 1400px`, `quality: 84`) via `sharp`.
- **Database, Auth & Media**: Dual-Adapter Repository (`@supabase/supabase-js` for production PostgreSQL + Storage; atomic JSON file store `data/store.json` + local `public/uploads` + HMAC-SHA256 `HttpOnly` cookie session when Supabase env keys are absent).

## 2. Directory Structure
```text
src/
  app/
    page.tsx                  # Cinematic Intro + Motion Hero + Tasting Runway + Inside Max Daily
    menu/page.tsx             # Two-Chapter Menu + Floating Swipe Deck / Portrait Cards / Print List
    product/[slug]/page.tsx   # SEO-indexable individual product page
    visit/page.tsx            # Visit, Directions, Hours & Contact
    admin/                    # Protected Full-Access Admin CMS (/admin/inside, /admin/products, etc.)
    api/                      # Auth, Storefront, Admin CRUD (/api/admin/inside), Auto-WebP Upload
    sitemap.ts                # Dynamic XML sitemap (pages + all 73 active product slugs)
    robots.ts                 # Robots directives (protects /admin and /api)
  components/
    branding/                 # MaxDailyLogo, self-drawing SVG CornerOrnaments
    motion/                   # MotionPrimitives (ScrollProgressRibbon, RoasteryStampBadge, Steam, Tilt)
    home/                     # HomeExperience, TastingRunwayStage, InsideMaxDailySection
    intro/                    # CinematicIntro
    menu/                     # MenuExperience, FloatingMenuDeck
    products/                 # ProductDetailContent, ProductDetailPageView
    social/                   # SocialHubModal (Countertop Tablet UI)
    visit/                    # VisitExperience
    admin/                    # AdminDashboard, Overview, Products, Categories, Inside, Settings
    icons/                    # CafeIcon (34 Editorial Duotone SVGs)
  lib/
    database/                 # repository.ts, local-adapter.ts, supabase-adapter.ts
    auth/                     # session.ts (HMAC-SHA256 HttpOnly cookie + Supabase verification)
    security/                 # rate-limit.ts
    validation/               # schemas.ts (Zod)
    analytics/                # tracker.ts (privacy-safe event bus + optional GA4)
  data/
    seed.ts                   # 73 verified V5 products, 12+1 categories, 9 extras, 4 Inside Max Daily posts
    cafe-icons.ts             # 34 themed icon definitions
  types/
    domain.ts                 # Strict TypeScript domain contracts
supabase/
  migrations/                 # 001_initial_schema.sql, 002_rls_policies.sql, 003_storage_buckets.sql
```
