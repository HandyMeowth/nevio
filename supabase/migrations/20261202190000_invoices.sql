-- Sprint 8A: invoices a self-employed user issues to their own clients.
-- Apply with `supabase db push`. Do not paste it into the SQL editor.
-- An issued invoice is never edited. Numbers run without gaps inside a series.
-- This is not a Veri*Factu system: no chained record, no QR code, nothing is sent to the AEAT.

-- Who issues the invoices: one row per user. Printed on every new invoice.
create table public.invoice_issuers (
  user_id uuid primary key references auth.users (id) on delete cascade,
  legal_name text not null,
  tax_id text not null,
  address text not null,
  postal_code text not null,
  city text not null,
  payment_note text not null default '',
  created_at timestamptz not null default pg_catalog.now(),
  updated_at timestamptz not null default pg_catalog.now(),
  constraint invoice_issuers_legal_name_check check (char_length(btrim(legal_name)) between 2 and 120),
  constraint invoice_issuers_tax_id_check check (tax_id ~ '^[A-Z0-9]{8,12}$'),
  constraint invoice_issuers_address_check check (char_length(btrim(address)) between 3 and 160),
  constraint invoice_issuers_postal_code_check check (postal_code ~ '^[A-Z0-9 -]{3,10}$'),
  constraint invoice_issuers_city_check check (char_length(btrim(city)) between 2 and 80),
  constraint invoice_issuers_payment_note_check check (char_length(payment_note) <= 300)
);

create trigger invoice_issuers_set_updated_at
before update on public.invoice_issuers
for each row execute function public.set_updated_at();

alter table public.invoice_issuers enable row level security;
revoke all on table public.invoice_issuers from public, anon, authenticated, service_role;
grant select, insert, update, delete on table public.invoice_issuers to authenticated;

create policy invoice_issuers_select_own on public.invoice_issuers
for select to authenticated using (user_id = auth.uid());
create policy invoice_issuers_insert_own on public.invoice_issuers
for insert to authenticated with check (user_id = auth.uid());
create policy invoice_issuers_update_own on public.invoice_issuers
for update to authenticated using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy invoice_issuers_delete_own on public.invoice_issuers
for delete to authenticated using (user_id = auth.uid());

-- The user's own clients.
create table public.invoice_clients (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  legal_name text not null,
  tax_id text not null,
  address text not null,
  postal_code text not null,
  city text not null,
  country text not null default 'ES',
  created_at timestamptz not null default pg_catalog.now(),
  updated_at timestamptz not null default pg_catalog.now(),
  constraint invoice_clients_legal_name_check check (char_length(btrim(legal_name)) between 2 and 120),
  constraint invoice_clients_tax_id_check check (tax_id ~ '^[A-Z0-9]{5,16}$'),
  constraint invoice_clients_address_check check (char_length(btrim(address)) between 3 and 160),
  constraint invoice_clients_postal_code_check check (postal_code ~ '^[A-Z0-9 -]{3,10}$'),
  constraint invoice_clients_city_check check (char_length(btrim(city)) between 2 and 80),
  constraint invoice_clients_country_check check (country ~ '^[A-Z]{2}$'),
  constraint invoice_clients_id_user_key unique (id, user_id),
  constraint invoice_clients_user_tax_id_key unique (user_id, tax_id)
);

create index invoice_clients_user_id_idx on public.invoice_clients (user_id);

create trigger invoice_clients_set_updated_at
before update on public.invoice_clients
for each row execute function public.set_updated_at();

alter table public.invoice_clients enable row level security;
revoke all on table public.invoice_clients from public, anon, authenticated, service_role;
grant select, insert, update, delete on table public.invoice_clients to authenticated;

create policy invoice_clients_select_own on public.invoice_clients
for select to authenticated using (user_id = auth.uid());
create policy invoice_clients_insert_own on public.invoice_clients
for insert to authenticated with check (user_id = auth.uid());
create policy invoice_clients_update_own on public.invoice_clients
for update to authenticated using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy invoice_clients_delete_own on public.invoice_clients
for delete to authenticated using (user_id = auth.uid());

-- Issued invoices. Issuer and client are copied onto the invoice, so a later change of
-- address or name never rewrites a document that was already sent.
create table public.invoices (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  -- Kept for the list of a client. The printed data is in client_snapshot.
  client_id uuid,
  series text not null,
  number integer not null,
  issue_date date not null,
  vat_treatment text not null,
  withholding_percent smallint not null,
  lines jsonb not null,
  base_minor bigint not null,
  vat_minor bigint not null,
  withholding_minor bigint not null,
  total_minor bigint not null,
  payable_minor bigint not null,
  legal_note text not null default '',
  issuer_snapshot jsonb not null,
  client_snapshot jsonb not null,
  created_at timestamptz not null default pg_catalog.now(),
  updated_at timestamptz not null default pg_catalog.now(),
  constraint invoices_client_owner_fkey
    foreign key (client_id, user_id) references public.invoice_clients (id, user_id)
    on delete set null (client_id),
  constraint invoices_series_check check (series ~ '^[0-9]{4}[A-Z]{0,3}$'),
  constraint invoices_number_check check (number between 1 and 999999),
  constraint invoices_vat_treatment_check check (vat_treatment in ('rate_21', 'rate_10', 'rate_4', 'no_vat')),
  constraint invoices_withholding_percent_check check (withholding_percent in (0, 7, 15)),
  constraint invoices_lines_check check (jsonb_typeof(lines) = 'array' and jsonb_array_length(lines) between 1 and 50),
  constraint invoices_amounts_check check (
    base_minor > 0 and vat_minor >= 0 and withholding_minor >= 0
    and total_minor = base_minor + vat_minor
    and payable_minor = total_minor - withholding_minor
    and payable_minor >= 0
  ),
  constraint invoices_no_vat_check check (vat_treatment <> 'no_vat' or vat_minor = 0),
  constraint invoices_legal_note_check check (char_length(legal_note) <= 300),
  constraint invoices_snapshots_check check (jsonb_typeof(issuer_snapshot) = 'object' and jsonb_typeof(client_snapshot) = 'object'),
  constraint invoices_series_number_key unique (user_id, series, number)
);

create index invoices_user_issue_idx on public.invoices (user_id, issue_date desc, number desc);

create trigger invoices_set_updated_at
before update on public.invoices
for each row execute function public.set_updated_at();

alter table public.invoices enable row level security;
revoke all on table public.invoices from public, anon, authenticated, service_role;
-- No update: an issued invoice is not edited. Insert and delete go through the functions below.
grant select on table public.invoices to authenticated;

create policy invoices_select_own on public.invoices
for select to authenticated using (user_id = auth.uid());

-- Issues an invoice with the next number of its series. One series per year of the issue date.
-- Two calls at once cannot take the same number, and a date cannot go back before the
-- last invoice of the series, so numbers and dates stay in order without a gap.
create function public.issue_invoice(
  p_client_id uuid,
  p_issue_date date,
  p_vat_treatment text,
  p_withholding_percent smallint,
  p_lines jsonb,
  p_base_minor bigint,
  p_vat_minor bigint,
  p_withholding_minor bigint,
  p_legal_note text,
  p_issuer_snapshot jsonb,
  p_client_snapshot jsonb
)
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_user uuid := auth.uid();
  v_series text := pg_catalog.to_char(p_issue_date, 'YYYY');
  v_last record;
  v_id uuid;
begin
  if v_user is null then
    raise exception 'not signed in';
  end if;
  if not exists (select 1 from public.invoice_clients c where c.id = p_client_id and c.user_id = v_user) then
    raise exception 'client not found' using errcode = 'P0002';
  end if;

  perform pg_catalog.pg_advisory_xact_lock(pg_catalog.hashtextextended(v_user::text || ':' || v_series, 0));

  select i.number, i.issue_date into v_last
  from public.invoices i
  where i.user_id = v_user and i.series = v_series
  order by i.number desc
  limit 1;

  if v_last.issue_date is not null and p_issue_date < v_last.issue_date then
    raise exception 'issue date before the last invoice of the series' using errcode = 'P0003';
  end if;

  insert into public.invoices (
    user_id, client_id, series, number, issue_date, vat_treatment, withholding_percent, lines,
    base_minor, vat_minor, withholding_minor, total_minor, payable_minor, legal_note,
    issuer_snapshot, client_snapshot
  )
  values (
    v_user, p_client_id, v_series, coalesce(v_last.number, 0) + 1, p_issue_date, p_vat_treatment, p_withholding_percent, p_lines,
    p_base_minor, p_vat_minor, p_withholding_minor, p_base_minor + p_vat_minor, p_base_minor + p_vat_minor - p_withholding_minor,
    coalesce(p_legal_note, ''), p_issuer_snapshot, p_client_snapshot
  )
  returning id into v_id;
  return v_id;
end;
$$;

-- Removes the last invoice of its series, and only that one, so no gap can appear.
create function public.delete_last_invoice(p_invoice_id uuid)
returns boolean
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_user uuid := auth.uid();
  v_series text;
  v_number integer;
begin
  if v_user is null then
    raise exception 'not signed in';
  end if;
  select i.series, i.number into v_series, v_number
  from public.invoices i
  where i.id = p_invoice_id and i.user_id = v_user;
  if v_series is null then
    return false;
  end if;
  perform pg_catalog.pg_advisory_xact_lock(pg_catalog.hashtextextended(v_user::text || ':' || v_series, 0));
  if exists (select 1 from public.invoices i where i.user_id = v_user and i.series = v_series and i.number > v_number) then
    return false;
  end if;
  delete from public.invoices i where i.id = p_invoice_id and i.user_id = v_user;
  return true;
end;
$$;

revoke all on function public.issue_invoice(uuid, date, text, smallint, jsonb, bigint, bigint, bigint, text, jsonb, jsonb) from public, anon, service_role;
grant execute on function public.issue_invoice(uuid, date, text, smallint, jsonb, bigint, bigint, bigint, text, jsonb, jsonb) to authenticated;
revoke all on function public.delete_last_invoice(uuid) from public, anon, service_role;
grant execute on function public.delete_last_invoice(uuid) to authenticated;
