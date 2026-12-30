-- Anonymous counts for the public pages: one row per page opened, one per account created.
-- A row holds the page, the site or campaign the visitor came from, and the time. Nothing else:
-- no user id, no IP address, no browser details, no cookie. A row cannot be tied to a person.
-- The service role is the only reader and writer. Nobody can reach the table through the public API.

create table public.site_events (
  id bigint generated always as identity,
  at timestamptz not null default pg_catalog.now(),
  kind text not null,
  path text not null,
  source text not null,
  landing boolean not null default false,
  constraint site_events_pkey primary key (id),
  constraint site_events_kind_check check (kind in ('view', 'signup')),
  constraint site_events_path_check check (char_length(path) between 1 and 200 and path like '/%'),
  constraint site_events_source_check check (char_length(source) between 1 and 64)
);

create index site_events_at_idx on public.site_events (at);

alter table public.site_events enable row level security;

revoke all on table public.site_events from public, anon, authenticated, service_role;
grant select, insert on table public.site_events to service_role;
grant usage on sequence public.site_events_id_seq to service_role;
