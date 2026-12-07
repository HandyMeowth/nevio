-- Invoicing records (registros de facturación) chained by their hash, as Real Decreto 1007/2023
-- and Orden HAC/1177/2024 ask of an invoicing system. Apply with `supabase db push`.
-- NEVIO does not send them to the AEAT yet: the obligation starts on 6 October 2028
-- (Real Decreto-ley 43/2026). The records are written by the database itself, at the moment an
-- invoice is issued or deleted, so no path of the app can skip or change them.
-- Hash: SHA-256 over "name=value&..." in the order of the AEAT specification
-- "Veri-Factu_especificaciones_huella_hash_registros" v0.1.2, uppercase hexadecimal.

create extension if not exists pgcrypto with schema extensions;

create table public.invoice_records (
  id bigint generated always as identity primary key,
  user_id uuid not null references auth.users (id) on delete cascade,
  -- Position in the user's chain, from 1.
  sequence integer not null,
  kind text not null,
  -- Kept as text after the invoice is gone: a record outlives what it records.
  invoice_id uuid,
  issuer_tax_id text not null,
  series_number text not null,
  -- DD-MM-YYYY, as hashed.
  issue_date text not null,
  invoice_type text,
  vat_total text,
  total text,
  previous_hash text,
  -- YYYY-MM-DDThh:mm:ss+hh:mm, Spanish peninsular time, as hashed.
  generated_at text not null,
  hash text not null,
  created_at timestamptz not null default pg_catalog.now(),
  constraint invoice_records_kind_check check (kind in ('alta', 'anulacion')),
  constraint invoice_records_hash_check check (hash ~ '^[0-9A-F]{64}$'),
  constraint invoice_records_previous_check check (previous_hash is null or previous_hash ~ '^[0-9A-F]{64}$'),
  constraint invoice_records_sequence_key unique (user_id, sequence)
);

alter table public.invoice_records enable row level security;

create policy invoice_records_select_own on public.invoice_records
  for select to authenticated using (user_id = (select auth.uid()));

-- Read only for everyone: only the triggers below write, and nothing updates or deletes.
revoke all on public.invoice_records from anon, authenticated;
grant select on public.invoice_records to authenticated;

create function public.invoice_record_amount(p_minor bigint)
returns text
language sql
immutable
set search_path = ''
as $$
  select pg_catalog.to_char(p_minor / 100.0, 'FM9999999999990.00')
$$;

create function public.invoice_record_now()
returns text
language sql
volatile
set search_path = ''
as $$
  select pg_catalog.to_char(pg_catalog.clock_timestamp() at time zone 'Europe/Madrid', 'YYYY-MM-DD"T"HH24:MI:SS')
    || case
         when (pg_catalog.clock_timestamp() at time zone 'Europe/Madrid') - (pg_catalog.clock_timestamp() at time zone 'UTC') >= interval '2 hours'
         then '+02:00' else '+01:00'
       end
$$;

create function public.invoice_record_hash(p_text text)
returns text
language sql
immutable
set search_path = ''
as $$
  select pg_catalog.upper(pg_catalog.encode(extensions.digest(pg_catalog.convert_to(p_text, 'UTF8'), 'sha256'), 'hex'))
$$;

create function public.write_invoice_record(p_invoice public.invoices, p_kind text)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_last public.invoice_records%rowtype;
  v_issuer text := pg_catalog.upper(pg_catalog.regexp_replace(coalesce(p_invoice.issuer_snapshot ->> 'tax_id', ''), '[^A-Za-z0-9]', '', 'g'));
  v_number text := p_invoice.series || '-' || pg_catalog.lpad(p_invoice.number::text, 4, '0');
  v_date text := pg_catalog.to_char(p_invoice.issue_date, 'DD-MM-YYYY');
  v_type text;
  v_vat text := public.invoice_record_amount(p_invoice.vat_minor);
  v_total text := public.invoice_record_amount(p_invoice.total_minor);
  v_now text := public.invoice_record_now();
  v_previous text;
  v_hash text;
begin
  -- One chain per user: two invoices at once cannot take the same place in it.
  perform pg_catalog.pg_advisory_xact_lock(pg_catalog.hashtext('invoice_records:' || p_invoice.user_id::text));
  select * into v_last from public.invoice_records r where r.user_id = p_invoice.user_id order by r.sequence desc limit 1;
  v_previous := v_last.hash;
  if p_kind = 'alta' then
    v_type := case
      when p_invoice.series ~ 'R$' then 'R1'
      when coalesce(p_invoice.client_snapshot ->> 'tax_id', '') = '' then 'F2'
      else 'F1'
    end;
    v_hash := public.invoice_record_hash(
      'IDEmisorFactura=' || v_issuer
      || '&NumSerieFactura=' || v_number
      || '&FechaExpedicionFactura=' || v_date
      || '&TipoFactura=' || v_type
      || '&CuotaTotal=' || v_vat
      || '&ImporteTotal=' || v_total
      || '&Huella=' || coalesce(v_previous, '')
      || '&FechaHoraHusoGenRegistro=' || v_now
    );
  else
    v_type := null;
    v_vat := null;
    v_total := null;
    v_hash := public.invoice_record_hash(
      'IDEmisorFacturaAnulada=' || v_issuer
      || '&NumSerieFacturaAnulada=' || v_number
      || '&FechaExpedicionFacturaAnulada=' || v_date
      || '&Huella=' || coalesce(v_previous, '')
      || '&FechaHoraHusoGenRegistro=' || v_now
    );
  end if;
  insert into public.invoice_records (
    user_id, sequence, kind, invoice_id, issuer_tax_id, series_number, issue_date,
    invoice_type, vat_total, total, previous_hash, generated_at, hash
  ) values (
    p_invoice.user_id, coalesce(v_last.sequence, 0) + 1, p_kind, p_invoice.id, v_issuer, v_number, v_date,
    v_type, v_vat, v_total, v_previous, v_now, v_hash
  );
end;
$$;

revoke all on function public.write_invoice_record(public.invoices, text) from public, anon, authenticated;

create function public.invoice_records_on_insert()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  perform public.write_invoice_record(new, 'alta');
  return new;
end;
$$;

create function public.invoice_records_on_delete()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  -- Deleting a whole account removes its invoices with it: no record is written for a user who is gone.
  if pg_catalog.pg_trigger_depth() > 1 or not exists (select 1 from auth.users u where u.id = old.user_id) then
    return old;
  end if;
  perform public.write_invoice_record(old, 'anulacion');
  return old;
end;
$$;

revoke all on function public.invoice_records_on_insert() from public, anon, authenticated;
revoke all on function public.invoice_records_on_delete() from public, anon, authenticated;

create trigger invoices_write_record
after insert on public.invoices
for each row execute function public.invoice_records_on_insert();

create trigger invoices_write_cancellation
before delete on public.invoices
for each row execute function public.invoice_records_on_delete();

-- Invoices issued before this migration get their record now, in the order they were created.
do $$
declare
  v_invoice public.invoices;
begin
  for v_invoice in select * from public.invoices order by user_id, created_at, series, number loop
    perform public.write_invoice_record(v_invoice, 'alta');
  end loop;
end;
$$;
