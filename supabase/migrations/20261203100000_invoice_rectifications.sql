-- Sprint 8C: rectifying invoices (facturas rectificativas).
-- Apply with `supabase db push`. Do not paste it into the SQL editor.
-- A rectifying invoice points at the invoice it corrects, states why, and carries the
-- differences: its amounts can be negative. It has its own series, the year followed by R.

alter table public.invoices add column rectifies_invoice_id uuid;
alter table public.invoices add column rectification_reason text not null default '';

alter table public.invoices add constraint invoices_id_user_key unique (id, user_id);
-- No action on delete: an invoice that was rectified cannot be removed on its own,
-- and erasing the account removes both rows in one statement.
alter table public.invoices add constraint invoices_rectifies_owner_fkey
  foreign key (rectifies_invoice_id, user_id) references public.invoices (id, user_id);
create index invoices_rectifies_idx on public.invoices (rectifies_invoice_id) where rectifies_invoice_id is not null;

alter table public.invoices drop constraint invoices_amounts_check;
alter table public.invoices add constraint invoices_amounts_check check (
  total_minor = base_minor + vat_minor
  and payable_minor = total_minor - withholding_minor
  and (
    (rectifies_invoice_id is null and base_minor > 0 and vat_minor >= 0 and withholding_minor >= 0 and payable_minor >= 0)
    or (rectifies_invoice_id is not null and base_minor <> 0)
  )
);
alter table public.invoices add constraint invoices_rectification_check check (
  (rectifies_invoice_id is null and rectification_reason = '' and series ~ '^[0-9]{4}$')
  or (rectifies_invoice_id is not null and char_length(btrim(rectification_reason)) between 5 and 300 and series ~ '^[0-9]{4}R$')
);

-- Issues a rectifying invoice with the next number of the R series of its year.
-- Client and withholding percentage are those of the invoice it corrects.
create function public.issue_rectifying_invoice(
  p_original_id uuid,
  p_issue_date date,
  p_reason text,
  p_vat_treatment text,
  p_lines jsonb,
  p_base_minor bigint,
  p_vat_minor bigint,
  p_withholding_minor bigint,
  p_legal_note text,
  p_issuer_snapshot jsonb
)
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_user uuid := auth.uid();
  v_series text := pg_catalog.to_char(p_issue_date, 'YYYY') || 'R';
  v_original record;
  v_last record;
  v_id uuid;
begin
  if v_user is null then
    raise exception 'not signed in';
  end if;
  select i.id, i.client_id, i.issue_date, i.withholding_percent, i.client_snapshot into v_original
  from public.invoices i
  where i.id = p_original_id and i.user_id = v_user and i.rectifies_invoice_id is null;
  if v_original.id is null then
    raise exception 'invoice to rectify not found' using errcode = 'P0002';
  end if;
  if p_issue_date < v_original.issue_date then
    raise exception 'issue date before the rectified invoice' using errcode = 'P0003';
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
    issuer_snapshot, client_snapshot, rectifies_invoice_id, rectification_reason
  )
  values (
    v_user, v_original.client_id, v_series, coalesce(v_last.number, 0) + 1, p_issue_date, p_vat_treatment, v_original.withholding_percent, p_lines,
    p_base_minor, p_vat_minor, p_withholding_minor, p_base_minor + p_vat_minor, p_base_minor + p_vat_minor - p_withholding_minor,
    coalesce(p_legal_note, ''), p_issuer_snapshot, v_original.client_snapshot, v_original.id, pg_catalog.btrim(p_reason)
  )
  returning id into v_id;
  return v_id;
end;
$$;

revoke all on function public.issue_rectifying_invoice(uuid, date, text, text, jsonb, bigint, bigint, bigint, text, jsonb) from public, anon, service_role;
grant execute on function public.issue_rectifying_invoice(uuid, date, text, text, jsonb, bigint, bigint, bigint, text, jsonb) to authenticated;

-- An invoice that a rectifying invoice points at is kept.
create or replace function public.delete_last_invoice(p_invoice_id uuid)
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
  if exists (select 1 from public.invoices i where i.user_id = v_user and i.rectifies_invoice_id = p_invoice_id) then
    return false;
  end if;
  delete from public.invoices i where i.id = p_invoice_id and i.user_id = v_user;
  return true;
end;
$$;
