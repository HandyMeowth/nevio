-- Sprint 6A: NEVIO AI consent and a daily question limit.
-- Apply with `supabase db push`. Do not paste it into the SQL editor.

-- Consent to send figures to the language model. Null means no consent.
-- The user gives and withdraws it. Questions and answers are never stored.
alter table public.profiles
  add column ai_consent_at timestamptz;

-- One row per user and day. The user can read it and cannot write it:
-- only record_ai_question() below changes it, so the limit cannot be reset from a browser.
create table public.ai_usage_daily (
  user_id uuid not null references auth.users (id) on delete cascade,
  usage_date date not null,
  questions integer not null,
  constraint ai_usage_daily_pkey primary key (user_id, usage_date),
  constraint ai_usage_daily_questions_check check (questions >= 0)
);

alter table public.ai_usage_daily enable row level security;

revoke all on table public.ai_usage_daily from public, anon, authenticated, service_role;
grant select on table public.ai_usage_daily to authenticated;

create policy ai_usage_daily_select_own on public.ai_usage_daily
  for select to authenticated
  using ((select auth.uid()) = user_id);

-- Counts one question for the signed-in user and returns the new count of the day.
-- Returns -1, and counts nothing, when the user's daily limit or the daily limit of
-- the whole service is reached. The limits live here, not in the caller, so a caller
-- cannot raise them.
create function public.record_ai_question()
returns integer
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_user uuid := auth.uid();
  v_day date := (pg_catalog.now() at time zone 'utc')::date;
  v_user_limit constant integer := 20;
  v_service_limit constant integer := 500;
  v_service_total bigint;
  v_count integer;
begin
  if v_user is null then
    raise exception 'not signed in';
  end if;

  select coalesce(sum(u.questions), 0) into v_service_total
  from public.ai_usage_daily u
  where u.usage_date = v_day;
  if v_service_total >= v_service_limit then
    return -1;
  end if;

  insert into public.ai_usage_daily as u (user_id, usage_date, questions)
  values (v_user, v_day, 1)
  on conflict (user_id, usage_date) do update
    set questions = u.questions + 1
    where u.questions < v_user_limit
  returning u.questions into v_count;

  return coalesce(v_count, -1);
end;
$$;

revoke all on function public.record_ai_question() from public;
revoke all on function public.record_ai_question() from anon;
revoke all on function public.record_ai_question() from service_role;
grant execute on function public.record_ai_question() to authenticated;
