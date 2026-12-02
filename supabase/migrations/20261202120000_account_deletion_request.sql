-- Sprint 3C: account deletion request (D9).
-- Apply with `supabase db push`. Do not paste it into the SQL editor.
-- The user asks for deletion; the account is erased 30 days later by a scheduled
-- server task. Erasing the auth user removes every user-owned row by cascade.

alter table public.profiles
  add column deletion_requested_at timestamptz;

create index profiles_deletion_requested_at_idx
  on public.profiles (deletion_requested_at)
  where deletion_requested_at is not null;

-- First grant to the service role (see D17). The scheduled task needs to find the
-- accounts that are due and nothing else: two columns, read only. It cannot read
-- a name, a country, or any other table.
grant select (id, deletion_requested_at) on table public.profiles to service_role;
