-- Confirmed addresses for the Barcelona and Madrid newsletters.
-- Paste this file into the Supabase SQL editor. It is not applied from here.
-- The service role is the only writer. Nobody can read the table through the public API.

create table public.newsletter_city_subscribers (
  email text not null,
  city text not null,
  source text not null,
  confirmed_at timestamptz not null default pg_catalog.now(),
  constraint newsletter_city_subscribers_pkey primary key (email, city),
  constraint newsletter_city_subscribers_email_check check (
    email = lower(email)
    and char_length(email) between 3 and 254
    and email like '%_@_%._%'
  ),
  constraint newsletter_city_subscribers_city_check check (city in ('barcelona', 'madrid')),
  constraint newsletter_city_subscribers_source_check check (char_length(source) between 1 and 64)
);

alter table public.newsletter_city_subscribers enable row level security;

revoke all on table public.newsletter_city_subscribers from public, anon, authenticated, service_role;
grant select, insert, update on table public.newsletter_city_subscribers to service_role;
