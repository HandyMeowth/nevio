-- A read-only link the person gives their gestor: the quarter's figures and the files, without a NEVIO account.
-- Only the SHA-256 of the token is kept, so the link cannot be read back from the database.
-- Apply with `supabase db push`. Idempotent.

create table if not exists public.gestor_shares (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  token_hash text not null unique,
  created_at timestamptz not null default pg_catalog.now(),
  expires_at timestamptz not null default (pg_catalog.now() + interval '90 days'),
  revoked_at timestamptz,
  last_opened_at timestamptz,
  constraint gestor_shares_token_hash_check check (token_hash ~ '^[0-9a-f]{64}$')
);

create index if not exists gestor_shares_user_idx on public.gestor_shares (user_id);

alter table public.gestor_shares enable row level security;
revoke all on table public.gestor_shares from public, anon, authenticated, service_role;
grant select, insert, update on table public.gestor_shares to authenticated;
-- The shared page reads with the service role, after checking the token hash, the expiry and the revocation.
grant select, update on table public.gestor_shares to service_role;

drop policy if exists gestor_shares_select_own on public.gestor_shares;
create policy gestor_shares_select_own on public.gestor_shares for select to authenticated using (user_id = auth.uid());
drop policy if exists gestor_shares_insert_own on public.gestor_shares;
create policy gestor_shares_insert_own on public.gestor_shares for insert to authenticated with check (user_id = auth.uid());
drop policy if exists gestor_shares_update_own on public.gestor_shares;
create policy gestor_shares_update_own on public.gestor_shares for update to authenticated using (user_id = auth.uid()) with check (user_id = auth.uid());

-- The shared page reads through these functions only, with the public key and no session. Each one checks the
-- token hash, the expiry and the revocation first, and returns only what the gestor needs for the 2026 year.

create or replace function public.gestor_share_owner(p_token_hash text)
returns table (display_name text, expires_at timestamptz)
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_share public.gestor_shares%rowtype;
begin
  select * into v_share from public.gestor_shares s
  where s.token_hash = p_token_hash and s.revoked_at is null and s.expires_at > pg_catalog.now();
  if not found then
    return;
  end if;
  update public.gestor_shares set last_opened_at = pg_catalog.now() where id = v_share.id;
  return query select p.display_name::text, v_share.expires_at from public.profiles p where p.id = v_share.user_id;
end;
$$;

create or replace function public.gestor_share_movements(p_token_hash text)
returns table (
  id uuid, booking_date date, amount text, currency text, description text, category text,
  vat_treatment text, withholding_percent smallint, supplier_tax_id text, supplier_invoice_number text
)
language sql
stable
security definer
set search_path = ''
as $$
  select t.id, t.booking_date, t.amount::text, t.currency::text, t.original_description::text, t.category::text,
         t.vat_treatment::text, t.withholding_percent, t.supplier_tax_id::text, t.supplier_invoice_number::text
  from public.transactions t
  join public.gestor_shares s on s.user_id = t.user_id
  where s.token_hash = p_token_hash and s.revoked_at is null and s.expires_at > pg_catalog.now()
    and t.activity_scope = 'business'
    and t.booking_date between date '2026-01-01' and date '2026-12-31'
  order by t.booking_date, t.id;
$$;

create or replace function public.gestor_share_invoices(p_token_hash text)
returns table (
  id uuid, series text, number integer, issue_date date, vat_treatment text, withholding_percent smallint, lines jsonb,
  base_minor bigint, vat_minor bigint, withholding_minor bigint, total_minor bigint, client_snapshot jsonb,
  rectifies_invoice_id uuid
)
language sql
stable
security definer
set search_path = ''
as $$
  select i.id, i.series::text, i.number::integer, i.issue_date, i.vat_treatment::text, i.withholding_percent::smallint, i.lines::jsonb,
         i.base_minor::bigint, i.vat_minor::bigint, i.withholding_minor::bigint, i.total_minor::bigint, i.client_snapshot::jsonb,
         i.rectifies_invoice_id
  from public.invoices i
  join public.gestor_shares s on s.user_id = i.user_id
  where s.token_hash = p_token_hash and s.revoked_at is null and s.expires_at > pg_catalog.now()
    and i.issue_date between date '2026-01-01' and date '2026-12-31'
  order by i.issue_date, i.series, i.number;
$$;

revoke all on function public.gestor_share_owner(text) from public;
revoke all on function public.gestor_share_movements(text) from public;
revoke all on function public.gestor_share_invoices(text) from public;
grant execute on function public.gestor_share_owner(text) to anon, authenticated;
grant execute on function public.gestor_share_movements(text) to anon, authenticated;
grant execute on function public.gestor_share_invoices(text) to anon, authenticated;
