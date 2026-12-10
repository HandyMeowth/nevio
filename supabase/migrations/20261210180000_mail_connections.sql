-- A Gmail mailbox the user connected so NEVIO can look for the invoices of their business
-- payments. Read access only (gmail.readonly). The refresh token is stored encrypted with a key
-- that only the server has (MAIL_TOKEN_KEY): the row alone opens nothing.
-- Apply with `supabase db push`. Do not paste it into the SQL editor.
-- Only the owner reads and writes it, with their own session: no service task touches it.

create table public.mail_connections (
  user_id uuid primary key references auth.users (id) on delete cascade,
  provider text not null default 'google',
  email text not null,
  refresh_token_cipher text not null,
  created_at timestamptz not null default pg_catalog.now(),
  constraint mail_connections_provider_check check (provider = 'google'),
  constraint mail_connections_email_check check (char_length(email) between 3 and 320),
  constraint mail_connections_cipher_check check (char_length(refresh_token_cipher) between 20 and 4000)
);

alter table public.mail_connections enable row level security;

revoke all on table public.mail_connections from public, anon, authenticated, service_role;
grant select, insert, update, delete on table public.mail_connections to authenticated;

create policy mail_connections_select_own on public.mail_connections
  for select to authenticated using ((select auth.uid()) = user_id);
create policy mail_connections_insert_own on public.mail_connections
  for insert to authenticated with check ((select auth.uid()) = user_id);
create policy mail_connections_update_own on public.mail_connections
  for update to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
create policy mail_connections_delete_own on public.mail_connections
  for delete to authenticated using ((select auth.uid()) = user_id);
