-- Sprint 9C: an email when a rule NEVIO uses changes, for users who turned the email on.
-- It reuses the same switch as the filing reminders: one setting, both emails.
-- Apply with `supabase db push`. Do not paste it into the SQL editor.

-- One row per change announced to a user: the same change never goes out twice.
-- Only the weekly server task reads and writes it. A user's rows go with the account.
create table public.rule_alerts_sent (
  user_id uuid not null references auth.users (id) on delete cascade,
  change_id text not null,
  sent_at timestamptz not null default pg_catalog.now(),
  constraint rule_alerts_sent_pkey primary key (user_id, change_id),
  constraint rule_alerts_sent_change_id_check check (char_length(change_id) between 1 and 80)
);

alter table public.rule_alerts_sent enable row level security;
revoke all on table public.rule_alerts_sent from public, anon, authenticated, service_role;
grant select, insert, delete on table public.rule_alerts_sent to service_role;
