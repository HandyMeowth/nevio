-- One row per Tuesday issue that went out, with the headlines it carried, so the public
-- archive shows what subscribers received. Everything else in an issue is rebuilt from code.
-- Safe to run twice: pasted in the SQL editor on 29 December 2026, a later db push changes nothing.
-- The service role is the only reader and writer. Nobody can read the table through the public API.

create table if not exists public.newsletter_issues (
  issue_day date not null,
  news jsonb not null default '[]'::jsonb,
  sent_at timestamptz not null default pg_catalog.now(),
  constraint newsletter_issues_pkey primary key (issue_day),
  constraint newsletter_issues_news_check check (jsonb_typeof(news) = 'array')
);

alter table public.newsletter_issues enable row level security;

revoke all on table public.newsletter_issues from public, anon, authenticated, service_role;
grant select, insert, update on table public.newsletter_issues to service_role;

-- The first weekly issue, of Tuesday 29 December 2026. Its headlines were not kept that morning,
-- so the archive shows the rest of that issue.
insert into public.newsletter_issues (issue_day, news) values ('2026-12-29', '[]'::jsonb) on conflict (issue_day) do nothing;
