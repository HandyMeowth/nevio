-- P1 IRPF: what the yearly income tax estimate needs about the taxpayer.
-- The community decides which regional scale and which mínimo personal apply; the household
-- decides the mínimo itself. Without these, NEVIO can only estimate the activity, not the tax.
-- Apply with `supabase db push`. Do not paste it into the SQL editor.

-- Birth years rather than "over 65" or "under three" flags: age on 31 December, the date the tax
-- is settled on, is exactly the current year minus the birth year, and a stored flag would quietly
-- become wrong next year.
alter table public.profiles
  add column autonomous_community text,
  add column birth_year smallint,
  add column disability text not null default 'none',
  add column needs_assistance boolean not null default false;

-- The fifteen common-regime communities. The Basque Country and Navarre raise their own income
-- tax, so they are deliberately absent: NEVIO says it does not cover them rather than guessing.
alter table public.profiles
  add constraint profiles_autonomous_community_check
  check (
    autonomous_community is null
    or autonomous_community in (
      'AN', 'AR', 'AS', 'IB', 'CN', 'CB', 'CM', 'CL', 'CT', 'EX', 'GA', 'MD', 'MC', 'RI', 'VC'
    )
  );

alter table public.profiles
  add constraint profiles_birth_year_check
  check (birth_year is null or birth_year between 1900 and 2100);

alter table public.profiles
  add constraint profiles_disability_check
  check (disability in ('none', 'standard', 'severe'));

-- One row per dependant who raises the mínimo personal y familiar. Descendants and ascendants
-- share a table because the figures they carry are the same; `relation` tells them apart.
create table public.household_members (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  relation text not null,
  birth_year smallint,
  -- True when someone else of the same degree also claims this person: the law then splits the
  -- amount between them, so NEVIO counts half.
  shared boolean not null default false,
  disability text not null default 'none',
  needs_assistance boolean not null default false,
  created_at timestamptz not null default pg_catalog.now(),
  updated_at timestamptz not null default pg_catalog.now(),
  constraint household_members_relation_check check (relation in ('descendant', 'ascendant')),
  constraint household_members_birth_year_check check (birth_year is null or birth_year between 1900 and 2100),
  constraint household_members_disability_check check (disability in ('none', 'standard', 'severe'))
);

-- Descendants are ranked oldest first, because the law pays more for the third and fourth child.
create index household_members_user_idx
  on public.household_members (user_id, relation, birth_year);

alter table public.household_members enable row level security;
revoke all on table public.household_members from public, anon, authenticated, service_role;
grant select, insert, update, delete on table public.household_members to authenticated;

create policy household_members_select_own
on public.household_members
for select
to authenticated
using (user_id = auth.uid());

create policy household_members_insert_own
on public.household_members
for insert
to authenticated
with check (user_id = auth.uid());

create policy household_members_update_own
on public.household_members
for update
to authenticated
using (user_id = auth.uid())
with check (user_id = auth.uid());

create policy household_members_delete_own
on public.household_members
for delete
to authenticated
using (user_id = auth.uid());
