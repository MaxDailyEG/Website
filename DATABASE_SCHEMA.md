# MAX DAILY — Database Schema & Access Policies

Complete SQL migrations reside in `./supabase/migrations/`:
- `001_initial_schema.sql` — Tables, constraints, foreign keys, numeric prices, indexes, and `updated_at` triggers.
- `002_rls_policies.sql` — Strict Row-Level Security (anonymous read-only on active items; authenticated admin-only writes).
- `003_storage_buckets.sql` — `max-daily-media` public-read, authenticated-admin-write storage policies.

## Core Entities
1. **`categories`**: `id`, `name`, `name_ar`, `slug` (unique), `menu_type` (`breakfast` | `drinks`), `description`, `image_url`, `icon_slug`, `sort_order`, `is_active`, `created_at`, `updated_at`.
2. **`products`**: `id`, `category_id` (FK -> `categories`), `name`, `name_ar`, `slug` (unique), `description`, `subtitle_note`, `price` (`numeric(10,2)`), `secondary_price` (`numeric(10,2)` nullable), `price_label`, `currency`, `image_url`, `gallery` (`jsonb`), `ingredients` (`jsonb`), `allergens` (`jsonb`), `availability` (`available` | `sold_out` | `hidden`), `is_featured`, `badge`, `sort_order`, `requires_verification`, `created_at`, `updated_at`.
3. **`product_options`**: `id`, `product_id` (FK -> `products` cascade), `name`, `option_type`, `price_adjustment` (`numeric(10,2)` nullable), `explicit_price` (`numeric(10,2)` nullable), `is_required`, `sort_order`.
4. **`product_extras`**: `id`, `name`, `category_group`, `applicable_to`, `price` (`numeric(10,2)` nullable), `is_active`, `sort_order`.
5. **`panorama_scenes`**: `id`, `title`, `subtitle`, `description`, `image_url`, `image_standard_url`, `image_lite_url`, `scene_type` (`equirectangular_360` | `multi_view_spatial`), `is_ai_reconstructed`, `source_note`, `initial_yaw`, `initial_pitch`, `initial_zoom`, `sort_order`, `is_active`.
6. **`hotspots`**: `id`, `scene_id` (FK -> `panorama_scenes` cascade), `title`, `subtitle`, `description`, `yaw`, `pitch`, `hotspot_type`, `action_type`, `destination`, `icon_slug`, `is_active`, `sort_order`.
7. **`content_panels`**: `id` (`brand_story` | `coffee_experience`), `eyebrow`, `title`, `quote`, `body`, `highlights` (`jsonb`), `image_url`, `cta_label`, `cta_href`, `updated_at`.
8. **`website_settings`**: `id`, `setting_key` (unique), `setting_value` (`jsonb`), `updated_at`.
9. **`activity_logs`**: `id`, `action`, `entity_type`, `entity_name`, `created_at`.
