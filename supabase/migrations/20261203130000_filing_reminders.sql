-- Sprint 9A: email reminders before a filing deadline, for users who turn them on.
-- Apply with `supabase db push`. Do not paste it into the SQL editor.

-- Null means no reminders. The date is when the user turned them on.
alter table public.profiles
  add column filing_reminders_at timestamptz;

-- One row per reminder sent: the same reminder never goes out twice.
-- Only the daily server task reads and writes it. A user's rows go with the account.
create table public.filing_reminders_sent (
  user_id uuid not null references auth.users (id) on delete cascade,
  due_on date not null,
  days_before smallint not null,
  sent_at timestamptz not null default pg_catalog.now(),
  constraint filing_reminders_sent_pkey primary key (user_id, due_on, days_before),
  constraint filing_reminders_sent_days_check check (days_before between 0 and 60)
);

alter table public.filing_reminders_sent enable row level security;
revoke all on table public.filing_reminders_sent from public, anon, authenticated, service_role;
grant select, insert, delete on table public.filing_reminders_sent to service_role;

-- The daily task needs to know who asked for reminders and in which language.
grant select (preferred_language, filing_reminders_at) on table public.profiles to service_role;
