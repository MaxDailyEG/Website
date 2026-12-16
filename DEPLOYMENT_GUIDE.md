# MAX DAILY — Production Deployment Guide (Vercel + Supabase Live Admin)

Deploying to **Vercel + Supabase** (both free tier) makes the entire website AND `/admin` + `/admin/analytics` live 24/7 from any phone or computer—edits and WebP image uploads go live immediately with zero local server required.

---

## Step 1 — Create Free Supabase Project (~90 seconds)
1. Sign in at [supabase.com](https://supabase.com) and click **New Project** (name it `max-daily`).
2. Open **SQL Editor → New Query** and run the 4 migration files from `supabase/migrations/` in order:
   1. `supabase/migrations/001_initial_schema.sql`
   2. `supabase/migrations/002_rls_policies.sql`
   3. `supabase/migrations/003_storage_buckets.sql`
   4. `supabase/migrations/004_analytics_events.sql` *(enables live Visitor Counter & Analytics)*
3. Open **Authentication → Users → Add User** and create your owner admin login (e.g. `admin@maxdaily.cafe` + strong password).
4. Open **Project Settings → API** and copy:
   - **Project URL** (`NEXT_PUBLIC_SUPABASE_URL`)
   - **anon public key** (`NEXT_PUBLIC_SUPABASE_ANON_KEY`)
   - **service_role secret key** (`SUPABASE_SERVICE_ROLE_KEY`)

> **Automatic Seeding**: On the very first visit with Supabase keys configured, the app automatically seeds all 73 menu items, 12 categories, 9 Cup Extras, your saved MAX DAILY business settings, social links, and analytics IDs (`G-WXSJDV5WPH`, `GTM-NNDCGK9M`, `ztz9jwouoy`) from `src/data/published-store.json`.

---

## Step 2 — Connect GitHub Repo to Vercel (~60 seconds)
1. Sign in at [vercel.com](https://vercel.com) with GitHub.
2. Click **Add New → Project** and import **`MaxDailyEG/Website`**.
3. Keep defaults (**Framework Preset: Next.js**, **Root Directory: `.`**).
4. Under **Environment Variables**, paste these keys:
   - `NEXT_PUBLIC_SITE_URL` = `https://<your-project>.vercel.app` *(or your custom domain)*
   - `ADMIN_SESSION_SECRET` = *(any random 32+ character string)*
   - `NEXT_PUBLIC_SUPABASE_URL` = `https://<project-ref>.supabase.co`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY` = `<anon-key>`
   - `SUPABASE_SERVICE_ROLE_KEY` = `<service-role-key>` *(Server-only)*
   - `SUPABASE_STORAGE_BUCKET` = `max-daily-media`
   - `NEXT_PUBLIC_GA4_ID` = `G-WXSJDV5WPH`
   - `NEXT_PUBLIC_GTM_ID` = `GTM-NNDCGK9M`
   - `NEXT_PUBLIC_CLARITY_ID` = `ztz9jwouoy`
5. Click **Deploy**.

---

## Step 3 — Verify Live Site & Admin Studio (~30 seconds)
1. Open `https://<your-project>.vercel.app/admin/login` from your phone or PC and sign in with your Supabase Admin email & password.
2. Confirm the green **Live Cloud Sync** badge appears in the top bar—every menu edit, price change, Inside Max Daily post, and WebP upload now persists in Supabase and updates the live site immediately.
3. Open `/admin/analytics` to view your live Visitor Counter (Active Now, Today, 7-Day chart, Top Menu Items, Social Clicks) plus 1-click links to **Google Analytics 4 (`G-WXSJDV5WPH`)** and **Microsoft Clarity (`ztz9jwouoy`)**.

---

## GitHub Pages Static Mirror (Automatic)
Pushing to `main` on `MaxDailyEG/Website` also continues to auto-build the static mirror at `https://maxdailyeg.github.io/Website/` with GA4, GTM, and Clarity active. Note that `/admin` and live server-side visitor storage require Vercel (Node/Serverless runtime).
