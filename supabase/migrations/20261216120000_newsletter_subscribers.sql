-- Confirmed newsletter addresses, with the two optional answers used to shape an issue.
-- Paste this file into the Supabase SQL editor. It is not applied from here.
-- The service role is the only writer. Nobody can read the table through the public API.

create table public.newsletter_subscribers (
  email text not null,
  locale text not null,
  region text,
  start_year text,
  source text not null,
  confirmed_at timestamptz not null default pg_catalog.now(),
  constraint newsletter_subscribers_pkey primary key (email),
  constraint newsletter_subscribers_email_check check (
    email = lower(email)
    and char_length(email) between 3 and 254
    and email like '%_@_%._%'
  ),
  constraint newsletter_subscribers_locale_check check (locale in ('es', 'en')),
  constraint newsletter_subscribers_region_check check (
    region is null
    or region in ('AN', 'AR', 'AS', 'IB', 'CN', 'CB', 'CM', 'CL', 'CT', 'EX', 'GA', 'MD', 'MC', 'RI', 'VC')
  ),
  constraint newsletter_subscribers_start_year_check check (
    start_year is null
    or start_year in ('this-year', 'last-year', 'earlier')
  ),
  constraint newsletter_subscribers_source_check check (char_length(source) between 1 and 64)
);

alter table public.newsletter_subscribers enable row level security;

revoke all on table public.newsletter_subscribers from public, anon, authenticated, service_role;
grant select, insert, update on table public.newsletter_subscribers to service_role;
