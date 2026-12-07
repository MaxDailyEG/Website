# MAX DAILY — Project Brief

## 1. Brand Overview
- **Brand Name**: MAX DAILY (`Est. 2016`)
- **Category**: Specialty Coffee · Artisan Bakery · Breakfast & All-Day Plates · Specialty Drinks · Desserts
- **Brand Expressions**:
  - *"But First, Max Daily."*
  - *"Daily Dose of Positivity."*
  - *"Freshly Prepared."*
  - *"Specialty Coffee · Artisan Bakery."*
  - *"Artisan Bakery · Breakfast & All-Day Plates."*

## 2. Product Vision
MAX DAILY's digital presence is designed as a warm, mobile-first editorial spatial experience rather than a generic restaurant landing page. Visitors enter through a 2.5-second non-blocking cinematic reveal, explore the café interior in interactive 360° WebGL with spatial hotspots, flip through floating transparent product cutouts in a swipeable single-item Tasting Deck (with instant switching to Editorial Spreads or Classic Print Lists), connect via a countertop Social Hub tablet, and plan their visit—while the café owner manages every single element live through `/admin`.

## 3. Core Deliverables
1. **Cinematic Brand Opening** (`<3s`, skippable, `sessionStorage` aware, `prefers-reduced-motion` compliant).
2. **Interactive 360° Spatial Café Experience (`/explore`)** powered by Three.js with `HIGH`, `STANDARD`, and `LITE` performance modes, yaw/pitch projected hotspots, accessible keyboard/list navigation, and a 4-photo **Real Café Angles** close-up gallery.
3. **Dynamic Hybrid Menu (`/menu`, `/product/[slug]`)** covering all **73 verified V5 print menu items** (7 Breakfast + 66 Drinks & Desserts) plus 9 verified Cup Extras, featuring Two Editorial Chapter Covers and a 3-mode viewer (**Floating Swipe Deck**, **Editorial Spread/Grid**, **Classic Print List**).
4. **Countertop Social Hub Tablet & Visit Page (`/visit`)** with server-side official Google Places review proxy and editable business contact placeholders (zero fabricated data).
5. **Full-Access Protected Admin CMS (`/admin`)** backed by a **Dual-Adapter Data Layer** (Production Supabase PostgreSQL + Storage + Auth when configured, or authenticated Local Server Store out-of-the-box).
