# MAX DAILY — Environment Variables Guide

Copy `.env.example` to `.env.local` in the project root (`generic 3d website/`).

| Variable | Required | Default / Scope | Description |
|---|---|---|---|
| `NEXT_PUBLIC_SITE_URL` | Recommended | `http://localhost:3000` (Public) | Canonical base URL for SEO metadata, Open Graph, and `sitemap.xml`. |
| `ADMIN_EMAIL` | Local Mode | `admin@maxdaily.cafe` (Server) | Admin login email when running on the Local Server Store adapter. |
| `ADMIN_PASSWORD` | Local Mode | *Set strong password* (Server) | Admin password for Local Server Store login. Change before deployment. |
| `ADMIN_SESSION_SECRET` | Yes | *32+ char random string* (Server) | HMAC-SHA256 secret used to sign `HttpOnly` admin session cookies. |
| `NEXT_PUBLIC_SUPABASE_URL` | Production | *(Empty = Local Mode)* | Supabase project URL (`https://<project>.supabase.co`). Setting this + service key switches the repository to Supabase automatically. |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Production | *(Optional)* | Supabase anonymous public key (governed by read-only RLS policies). |
| `SUPABASE_SERVICE_ROLE_KEY` | Production | *(Server-only)* | Supabase service role key used exclusively inside protected server-side Admin API routes. Never expose with `NEXT_PUBLIC_`. |
| `SUPABASE_STORAGE_BUCKET` | Optional | `max-daily-media` | Supabase Storage bucket name for uploaded product, Inside Max Daily, and brand WebP images. |
| `GOOGLE_PLACES_API_KEY` | Optional | *(Server-only)* | Official Google Places API key for live server-side rating lookup (`/api/integrations/google-reviews`). Never exposed to frontend code. |
| `GOOGLE_PLACE_ID` | Optional | *(Server-only)* | MAX DAILY official Google Maps Place ID (can also be edited in `/admin/settings`). |
| `NEXT_PUBLIC_GA4_ID` | Recommended | `G-WXSJDV5WPH` (Public) | Google Analytics 4 Measurement ID. Also configurable in `/admin/settings`. |
| `NEXT_PUBLIC_GTM_ID` | Recommended | `GTM-NNDCGK9M` (Public) | Google Tag Manager Container ID. Also configurable in `/admin/settings`. |
| `NEXT_PUBLIC_CLARITY_ID` | Recommended | `ztz9jwouoy` (Public) | Microsoft Clarity Project ID for heatmaps & session replays. Also configurable in `/admin/settings`. |
| `GITHUB_TOKEN` | Option A Sync | *(Server-only)* | GitHub Fine-Grained PAT (`Contents: Read & Write` on `MaxDailyEG/Website`) so clicking **Publish to GitHub** in Vercel `/admin` updates `maxdailyeg.github.io/Website/`. |
| `NEXT_PUBLIC_ANALYTICS_COLLECT_URL` | Option A Sync | `https://website-three-neon-47.vercel.app/api/analytics/collect` | Public analytics beacon endpoint used by GitHub Pages static builds to report visits to Vercel `/admin/analytics`. |
