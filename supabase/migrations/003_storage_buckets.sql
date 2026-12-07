-- MAX DAILY — 003 Supabase Storage Bucket & Policies
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'max-daily-media',
  'max-daily-media',
  true,
  10485760,
  array['image/jpeg', 'image/png', 'image/webp', 'image/avif', 'image/svg+xml']
)
on conflict (id) do nothing;

create policy "Public view max-daily-media"
on storage.objects for select
using (bucket_id = 'max-daily-media');

create policy "Authenticated admin upload max-daily-media"
on storage.objects for insert to authenticated
with check (bucket_id = 'max-daily-media');

create policy "Authenticated admin update max-daily-media"
on storage.objects for update to authenticated
using (bucket_id = 'max-daily-media');

create policy "Authenticated admin delete max-daily-media"
on storage.objects for delete to authenticated
using (bucket_id = 'max-daily-media');
