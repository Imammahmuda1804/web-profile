-- Apply after 20261208090100_portfolio.sql. The public main row contains no analytics or drafts.
create table if not exists public.studio_versions (
  revision uuid primary key,
  archived_at timestamptz not null default clock_timestamp(),
  data jsonb not null
);
create table if not exists public.studio_counts (
  target text primary key,
  opens bigint not null default 0
);
alter table public.studio_versions enable row level security;
alter table public.studio_counts enable row level security;
revoke all on public.studio_versions, public.studio_counts from anon, authenticated, public;
grant select on public.studio_versions, public.studio_counts to service_role;

create or replace function public.archive_studio_version() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  insert into public.studio_versions(revision,data) values(old.revision,old.data);
  delete from public.studio_versions where revision in
    (select revision from public.studio_versions order by archived_at desc offset 8);
  return new;
end $$;
revoke all on function public.archive_studio_version() from public, anon, authenticated;
drop trigger if exists studio_revision on public.portfolio_data;
create trigger studio_revision after update of revision on public.portfolio_data
  for each row when (old.id='main' and old.revision is distinct from new.revision)
  execute function public.archive_studio_version();

create or replace function public.record_studio_open(object_id text, project_id text) returns void
language plpgsql security definer set search_path = '' as $$
begin
  if project_id is not null then
    if not exists (
      select 1 from public.portfolio_data as p, jsonb_array_elements(p.data->'projects') as item
      where p.id='main' and item->>'slug'=project_id
    ) then return; end if;
    object_id := 'project/' || project_id;
  end if;
  insert into public.studio_counts as t(target,opens) values(object_id,1)
    on conflict(target) do update set opens=t.opens+1;
end $$;
revoke all on function public.record_studio_open(text,text) from public, anon, authenticated;
grant execute on function public.record_studio_open(text,text) to service_role;

insert into storage.buckets (id,name,public,file_size_limit,allowed_mime_types)
values ('studio-music','studio-music',true,4194304,array['audio/mpeg'])
on conflict(id) do update set file_size_limit=excluded.file_size_limit,allowed_mime_types=excluded.allowed_mime_types;
