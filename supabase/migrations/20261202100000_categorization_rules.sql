-- Sprint 3B: the user's own categorization rules.
-- Apply with `supabase db push`. Do not paste it into the SQL editor.
-- The category list and the built-in rules live in code. This table holds only
-- what a user decided: "a description that contains this text is this category".

create table public.categorization_rules (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  match_type text not null default 'contains',
  pattern text not null,
  category text not null,
  created_at timestamptz not null default pg_catalog.now(),
  updated_at timestamptz not null default pg_catalog.now(),
  constraint categorization_rules_match_type_check check (match_type in ('contains')),
  -- Stored the way descriptions are normalized: trimmed, single spaces, lower case.
  constraint categorization_rules_pattern_check check (
    char_length(pattern) between 2 and 120
    and pattern = lower(btrim(pattern))
    and pattern !~ '\s{2,}'
  ),
  constraint categorization_rules_category_check check (
    category ~ '^[a-z_]{1,40}$' and category <> 'uncategorized'
  ),
  constraint categorization_rules_user_pattern_key unique (user_id, match_type, pattern)
);

create index categorization_rules_user_id_idx on public.categorization_rules (user_id);

create trigger categorization_rules_set_updated_at
before update on public.categorization_rules
for each row execute function public.set_updated_at();

alter table public.categorization_rules enable row level security;

revoke all on table public.categorization_rules from public, anon, authenticated, service_role;
grant select, insert, update, delete on table public.categorization_rules to authenticated;

create policy categorization_rules_select_own on public.categorization_rules
for select to authenticated using (user_id = auth.uid());
create policy categorization_rules_insert_own on public.categorization_rules
for insert to authenticated with check (user_id = auth.uid());
create policy categorization_rules_update_own on public.categorization_rules
for update to authenticated using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy categorization_rules_delete_own on public.categorization_rules
for delete to authenticated using (user_id = auth.uid());
