-- Resend segment ids, one per language and region. The key is newsletter-{locale}-{region}.
-- Paste this file into the Supabase SQL editor. It is not applied from here.
-- The service role is the only writer. Nobody can read the table through the public API.

create table public.newsletter_segments (
  key text not null,
  segment_id text not null,
  constraint newsletter_segments_pkey primary key (key),
  constraint newsletter_segments_key_check check (
    key ~ '^newsletter-(es|en)-(general|AN|AR|AS|IB|CN|CB|CM|CL|CT|EX|GA|MD|MC|RI|VC)$'
  ),
  constraint newsletter_segments_segment_id_check check (char_length(segment_id) between 1 and 80)
);

alter table public.newsletter_segments enable row level security;

revoke all on table public.newsletter_segments from public, anon, authenticated, service_role;
grant select, insert, update on table public.newsletter_segments to service_role;
