-- Sprint 7B: reading a document with a language model, after a separate consent.
-- Apply with `supabase db push`. Do not paste it into the SQL editor.
-- What the model reads is shown to the user and saved only when the user applies it.

-- Consent to send whole documents to the model provider. Null means no consent.
-- It is separate from ai_consent_at: NEVIO AI sends totals, this sends the document itself.
alter table public.profiles
  add column document_reading_consent_at timestamptz;

alter table public.ai_usage_daily
  add column document_reads integer not null default 0,
  add constraint ai_usage_daily_document_reads_check check (document_reads >= 0);

-- Counts one document reading for the signed-in user and returns the new count of the day.
-- Returns -1, and counts nothing, when the user's daily limit or the daily limit of the
-- whole service is reached. The limits live here, so a caller cannot raise them.
create function public.record_document_read()
returns integer
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_user uuid := auth.uid();
  v_day date := (pg_catalog.now() at time zone 'utc')::date;
  v_user_limit constant integer := 15;
  v_service_limit constant integer := 300;
  v_service_total bigint;
  v_count integer;
begin
  if v_user is null then
    raise exception 'not signed in';
  end if;

  select coalesce(sum(u.document_reads), 0) into v_service_total
  from public.ai_usage_daily u
  where u.usage_date = v_day;
  if v_service_total >= v_service_limit then
    return -1;
  end if;

  insert into public.ai_usage_daily as u (user_id, usage_date, questions, document_reads)
  values (v_user, v_day, 0, 1)
  on conflict (user_id, usage_date) do update
    set document_reads = u.document_reads + 1
    where u.document_reads < v_user_limit
  returning u.document_reads into v_count;

  return coalesce(v_count, -1);
end;
$$;

revoke all on function public.record_document_read() from public;
revoke all on function public.record_document_read() from anon;
revoke all on function public.record_document_read() from service_role;
grant execute on function public.record_document_read() to authenticated;
