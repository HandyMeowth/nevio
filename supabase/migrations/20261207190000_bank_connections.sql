-- A bank account connected through Enable Banking, so NEVIO can read new movements without
-- asking the bank's consent each time, until the consent ends (about 90 days).
-- Apply with `supabase db push`. Do not paste it into the SQL editor.
-- Only the owner reads and writes it, with their own session: no service task touches it.

create table public.bank_connections (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  account_id uuid not null,
  bank_name text not null,
  -- Enable Banking session and account: read access only, valid until valid_until.
  session_id text not null,
  account_uid text not null,
  valid_until timestamptz not null,
  last_synced_at timestamptz,
  created_at timestamptz not null default pg_catalog.now(),
  updated_at timestamptz not null default pg_catalog.now(),
  constraint bank_connections_account_owner_fkey
    foreign key (account_id, user_id) references public.bank_accounts (id, user_id) on delete cascade,
  constraint bank_connections_bank_name_check check (char_length(bank_name) between 1 and 120),
  constraint bank_connections_session_check check (char_length(session_id) between 1 and 100),
  constraint bank_connections_uid_check check (char_length(account_uid) between 1 and 100),
  constraint bank_connections_account_key unique (user_id, account_id)
);

alter table public.bank_connections enable row level security;

revoke all on table public.bank_connections from public, anon, authenticated, service_role;
grant select, insert, update, delete on table public.bank_connections to authenticated;

create policy bank_connections_select_own on public.bank_connections
  for select to authenticated using ((select auth.uid()) = user_id);
create policy bank_connections_insert_own on public.bank_connections
  for insert to authenticated with check ((select auth.uid()) = user_id);
create policy bank_connections_update_own on public.bank_connections
  for update to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
create policy bank_connections_delete_own on public.bank_connections
  for delete to authenticated using ((select auth.uid()) = user_id);

create trigger bank_connections_set_updated_at
before update on public.bank_connections
for each row execute function public.set_updated_at();
