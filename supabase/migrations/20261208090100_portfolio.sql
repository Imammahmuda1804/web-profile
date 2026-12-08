create table if not exists public.portfolio_data (
  id text primary key default 'main',
  data jsonb not null,
  updated_at timestamptz not null default now(),
  revision uuid not null default gen_random_uuid()
);

alter table public.portfolio_data
  add column if not exists revision uuid not null default gen_random_uuid();
alter table public.portfolio_data
  add column if not exists retired_assets text[] not null default '{}';
alter table public.portfolio_data enable row level security;

drop policy if exists "Allow public insert" on public.portfolio_data;
drop policy if exists "Allow public update" on public.portfolio_data;
drop policy if exists "Allow public delete" on public.portfolio_data;
drop policy if exists "Allow public read" on public.portfolio_data;
drop policy if exists "Read published portfolio" on public.portfolio_data;

revoke insert, update, delete, truncate on public.portfolio_data from anon, authenticated;
grant select on public.portfolio_data to anon, authenticated;
grant select, insert, update on public.portfolio_data to service_role;
create policy "Read published portfolio" on public.portfolio_data
  for select to anon, authenticated using (id = 'main');

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('Foto Porto', 'Foto Porto', true, 4194304,
  array['image/jpeg','image/png','image/webp','image/gif','image/avif'])
on conflict (id) do update set public = excluded.public,
  file_size_limit = excluded.file_size_limit, allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "Allow public upload" on storage.objects;
drop policy if exists "Allow public delete" on storage.objects;
