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
| `SUPABASE_STORAGE_BUCKET` | Optional | `max-daily-media` | Supabase Storage bucket name for uploaded product, brand, and 360° images. |
| `GOOGLE_PLACES_API_KEY` | Optional | *(Server-only)* | Official Google Places API key for live server-side rating lookup (`/api/integrations/google-reviews`). Never exposed to frontend code. |
| `GOOGLE_PLACE_ID` | Optional | *(Server-only)* | MAX DAILY official Google Maps Place ID (can also be edited in `/admin/settings`). |
| `NEXT_PUBLIC_GA4_ID` | Optional | *(Optional)* | Google Analytics 4 Measurement ID (`G-XXXXXXXXXX`). |
