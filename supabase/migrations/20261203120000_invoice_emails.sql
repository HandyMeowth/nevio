-- Sprint 8E: invoices sent by email, as a PDF, to an address the user types.
-- Apply with `supabase db push`. Do not paste it into the SQL editor.
-- One row per attempt. The user can read their rows and cannot write them: the two functions
-- below do, so the daily limits cannot be reset from a browser.

create table public.invoice_emails (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  invoice_id uuid not null,
  recipient text not null,
  created_at timestamptz not null default pg_catalog.now(),
  -- Set once the mail provider accepted the message.
  sent_at timestamptz,
  constraint invoice_emails_invoice_owner_fkey
    foreign key (invoice_id, user_id) references public.invoices (id, user_id) on delete cascade,
  constraint invoice_emails_recipient_check check (char_length(recipient) between 6 and 254 and recipient ~ '^[^@[:space:]]+@[^@[:space:]]+\.[^@[:space:]]+$')
);

create index invoice_emails_invoice_idx on public.invoice_emails (invoice_id, created_at desc);
create index invoice_emails_created_idx on public.invoice_emails (created_at);

alter table public.invoice_emails enable row level security;
revoke all on table public.invoice_emails from public, anon, authenticated, service_role;
grant select on table public.invoice_emails to authenticated;

create policy invoice_emails_select_own on public.invoice_emails
for select to authenticated using (user_id = auth.uid());

-- Books one sending for the signed-in user and returns its id. Returns null, and books
-- nothing, when the invoice is not the user's or a daily limit is reached:
-- 20 a day for a user, 300 a day for the whole service.
create function public.record_invoice_email(p_invoice_id uuid, p_recipient text)
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_user uuid := auth.uid();
  v_since timestamptz := pg_catalog.date_trunc('day', pg_catalog.now() at time zone 'utc') at time zone 'utc';
  v_user_limit constant integer := 20;
  v_service_limit constant integer := 300;
  v_id uuid;
begin
  if v_user is null then
    raise exception 'not signed in';
  end if;
  if not exists (select 1 from public.invoices i where i.id = p_invoice_id and i.user_id = v_user) then
    return null;
  end if;
  perform pg_catalog.pg_advisory_xact_lock(pg_catalog.hashtextextended('invoice_emails', 0));
  if (select count(*) from public.invoice_emails e where e.created_at >= v_since) >= v_service_limit then
    return null;
  end if;
  if (select count(*) from public.invoice_emails e where e.user_id = v_user and e.created_at >= v_since) >= v_user_limit then
    return null;
  end if;
  insert into public.invoice_emails (user_id, invoice_id, recipient)
  values (v_user, p_invoice_id, pg_catalog.lower(pg_catalog.btrim(p_recipient)))
  returning id into v_id;
  return v_id;
end;
$$;

-- Marks a booked sending as sent.
create function public.mark_invoice_email_sent(p_email_id uuid)
returns boolean
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_user uuid := auth.uid();
begin
  if v_user is null then
    raise exception 'not signed in';
  end if;
  update public.invoice_emails e set sent_at = pg_catalog.now()
  where e.id = p_email_id and e.user_id = v_user and e.sent_at is null;
  return found;
end;
$$;

revoke all on function public.record_invoice_email(uuid, text) from public, anon, service_role;
grant execute on function public.record_invoice_email(uuid, text) to authenticated;
revoke all on function public.mark_invoice_email_sent(uuid) from public, anon, service_role;
grant execute on function public.mark_invoice_email_sent(uuid) to authenticated;
