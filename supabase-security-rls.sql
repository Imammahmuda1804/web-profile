-- Security Hardening Migration for Supabase RLS
-- Review and run in Supabase Dashboard -> SQL Editor.
-- Drops permissive public write policies so anonymous visitors can ONLY read,
-- while writes require service_role (server-side /api/admin/portfolio) or authenticated admin.

DROP POLICY IF EXISTS "Allow public insert" ON public.portfolio_data;
DROP POLICY IF EXISTS "Allow public update" ON public.portfolio_data;
DROP POLICY IF EXISTS "Allow public delete" ON public.portfolio_data;

DROP POLICY IF EXISTS "Allow public upload" ON storage.objects;
DROP POLICY IF EXISTS "Allow public delete" ON storage.objects;

-- Keep public read-only policies:
-- "Allow public read" on public.portfolio_data (for select using (true))
-- "Allow public read" on storage.objects (for select using (bucket_id = 'Foto Porto'))
