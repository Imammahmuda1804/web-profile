create table if not exists public.portfolio_login_attempts (
  client_key text primary key,
  expires_at timestamptz not null,
  attempts integer not null check (attempts > 0)
);

alter table public.portfolio_login_attempts enable row level security;
revoke all on public.portfolio_login_attempts from anon, authenticated;
grant select, insert, update, delete on public.portfolio_login_attempts to service_role;

create or replace function public.record_portfolio_login_attempt(client text)
returns boolean
language plpgsql
security invoker
set search_path = ''
as $$
declare
  attempts_recorded integer;
begin
  delete from public.portfolio_login_attempts
    where expires_at < statement_timestamp() and client_key <> client;
  insert into public.portfolio_login_attempts as existing (client_key, expires_at, attempts)
    values (client, statement_timestamp() + interval '15 minutes', 1)
  on conflict (client_key) do update
    set expires_at = case when existing.expires_at <= statement_timestamp()
      then excluded.expires_at else existing.expires_at end,
        attempts = case when existing.expires_at <= statement_timestamp()
      then 1 else least(existing.attempts + 1, 6) end
  returning attempts into attempts_recorded;
  return attempts_recorded <= 5;
end;
$$;

revoke all on function public.record_portfolio_login_attempt(text) from public, anon, authenticated;
grant execute on function public.record_portfolio_login_attempt(text) to service_role;
