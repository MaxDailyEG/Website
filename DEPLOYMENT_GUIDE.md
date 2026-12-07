# MAX DAILY — Production Deployment Guide

## 1. Supabase Database & Storage Setup (Production Persistence)
1. Create a new project in [Supabase](https://supabase.com).
2. Open the **SQL Editor** and execute the migration scripts in order:
   1. `supabase/migrations/001_initial_schema.sql`
   2. `supabase/migrations/002_rls_policies.sql`
   3. `supabase/migrations/003_storage_buckets.sql`
3. Under **Authentication > Users**, create your owner admin user (`email` + `password`).
4. Copy your Project URL, `anon` public key, and `service_role` secret key from **Project Settings > API**.
5. On first request with Supabase keys configured, the server repository automatically seeds all 73 verified V5 products, 12+1 categories, 9 Cup Extras, the 360° scene, 5 hotspots, and default settings into PostgreSQL.

> **Note**: On serverless hosts like Vercel, the local `data/store.json` filesystem is read-only at runtime—always configure Supabase keys before deploying to Vercel so Admin edits and media uploads persist in PostgreSQL and Supabase Storage (`max-daily-media`).

## 2. Environment Variables (Vercel / Production Host)
Configure the following in **Vercel Project Settings > Environment Variables** (see `ENVIRONMENT_VARIABLES.md` for details):
- `NEXT_PUBLIC_SITE_URL` = `https://your-production-domain.com`
- `ADMIN_SESSION_SECRET` = *strong 32+ character random secret*
- `NEXT_PUBLIC_SUPABASE_URL` = `https://<project-ref>.supabase.co`
- `NEXT_PUBLIC_SUPABASE_ANON_KEY` = `<anon-key>`
- `SUPABASE_SERVICE_ROLE_KEY` = `<service-role-key>` *(Server-only! Never prefix with `NEXT_PUBLIC_`)*
- `SUPABASE_STORAGE_BUCKET` = `max-daily-media`
- *(Optional)* `GOOGLE_PLACES_API_KEY` & `GOOGLE_PLACE_ID` for live server-side Google Reviews ratings
- *(Optional)* `NEXT_PUBLIC_GA4_ID` for Google Analytics 4

## 3. Deploying to Vercel
1. Push `generic 3d website` to a private GitHub/GitLab repository (excluding `.env.local` and `node_modules`).
2. Import the repository in Vercel (`Framework Preset: Next.js`, `Build Command: npm run build`).
3. Deploy and sign in at `/admin/login` to enter verified café street address, opening hours, phone, WhatsApp, Instagram, Facebook, and Google Maps URLs, then check **"Mark Business Info Verified"** in `/admin/settings`.

## 4. Upgrading to an On-Site 360° Camera Capture
Whenever an on-site 360° equirectangular photograph (`2:1` aspect ratio, e.g. Insta360 / Ricoh Theta `4096×2048` JPG/WebP) is captured:
1. Sign in to `/admin/panorama`.
2. Click **Edit Scene Settings** (or **Add Scene**), upload the 2:1 equirectangular image, ensure Projection Mode is **True 360° Equirectangular (2:1)**, and save.
3. Click directly on the new panorama inside the **Visual Hotspot Studio** to snap each hotspot pin to the exact real-world counter, espresso machine, tablet, and menu board.
