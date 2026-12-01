-- Sprint 2 user foundation.
-- Apply this file to the development Supabase project only.
-- Do not run it against production from a local session.

create or replace function public.set_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at = pg_catalog.now();
  return new;
end;
$$;

revoke all on function public.set_updated_at() from public;
revoke all on function public.set_updated_at() from anon;
revoke all on function public.set_updated_at() from authenticated;

create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  display_name text not null,
  preferred_language text not null,
  country_of_residence text not null,
  tax_jurisdiction text not null,
  currency text not null,
  timezone text not null,
  onboarding_completed_at timestamptz,
  created_at timestamptz not null default pg_catalog.now(),
  updated_at timestamptz not null default pg_catalog.now(),
  constraint profiles_display_name_length check (char_length(btrim(display_name)) between 1 and 80),
  constraint profiles_language_check check (preferred_language in ('en', 'es', 'fr')),
  constraint profiles_country_check check (country_of_residence ~ '^[A-Z]{2}$'),
  constraint profiles_jurisdiction_check check (tax_jurisdiction ~ '^[A-Z]{2}$'),
  constraint profiles_currency_check check (currency ~ '^[A-Z]{3}$'),
  constraint profiles_timezone_check check (timezone ~ '^[A-Za-z0-9_+\-/]{1,64}$')
);

create table public.employment_records (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  employer_name text,
  employment_type text not null,
  start_date date,
  end_date date,
  gross_annual_income numeric(14, 2),
  currency text not null,
  is_current boolean not null default true,
  created_at timestamptz not null default pg_catalog.now(),
  updated_at timestamptz not null default pg_catalog.now(),
  constraint employment_type_check check (employment_type in ('salaried')),
  constraint employment_employer_length check (employer_name is null or char_length(employer_name) <= 120),
  constraint employment_currency_check check (currency ~ '^[A-Z]{3}$'),
  constraint employment_income_check check (gross_annual_income is null or gross_annual_income >= 0),
  constraint employment_dates_check check (end_date is null or start_date is null or end_date >= start_date)
);

create table public.business_activities (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  jurisdiction_code text not null,
  activity_type text not null,
  business_name text,
  activity_description text,
  registration_status text not null,
  registration_start_date date,
  registration_end_date date,
  vat_registered boolean,
  currency text not null,
  is_current boolean not null default true,
  created_at timestamptz not null default pg_catalog.now(),
  updated_at timestamptz not null default pg_catalog.now(),
  constraint business_type_check check (activity_type in ('self_employed')),
  constraint business_jurisdiction_check check (jurisdiction_code ~ '^[A-Z]{2}$'),
  constraint business_name_length check (business_name is null or char_length(business_name) <= 120),
  constraint business_description_length check (
    activity_description is not null and char_length(btrim(activity_description)) between 1 and 500
  ),
  constraint business_registration_check check (
    registration_status in ('not_registered', 'registered', 'ended', 'unknown')
  ),
  constraint business_currency_check check (currency ~ '^[A-Z]{3}$'),
  constraint business_dates_check check (
    registration_end_date is null
    or registration_start_date is null
    or registration_end_date >= registration_start_date
  )
);

create index employment_records_user_id_idx on public.employment_records (user_id);
create index business_activities_user_id_idx on public.business_activities (user_id);

create trigger profiles_set_updated_at
before update on public.profiles
for each row execute function public.set_updated_at();

create trigger employment_records_set_updated_at
before update on public.employment_records
for each row execute function public.set_updated_at();

create trigger business_activities_set_updated_at
before update on public.business_activities
for each row execute function public.set_updated_at();

alter table public.profiles enable row level security;
alter table public.employment_records enable row level security;
alter table public.business_activities enable row level security;

revoke all on table public.profiles from public;
revoke all on table public.profiles from anon;
revoke all on table public.employment_records from public;
revoke all on table public.employment_records from anon;
revoke all on table public.business_activities from public;
revoke all on table public.business_activities from anon;

grant select, insert, update, delete on table public.profiles to authenticated;
grant select, insert, update, delete on table public.employment_records to authenticated;
grant select, insert, update, delete on table public.business_activities to authenticated;

create policy profiles_select_own
on public.profiles
for select
to authenticated
using (id = auth.uid());

create policy profiles_insert_own
on public.profiles
for insert
to authenticated
with check (id = auth.uid());

create policy profiles_update_own
on public.profiles
for update
to authenticated
using (id = auth.uid())
with check (id = auth.uid());

create policy profiles_delete_own
on public.profiles
for delete
to authenticated
using (id = auth.uid());

create policy employment_records_select_own
on public.employment_records
for select
to authenticated
using (user_id = auth.uid());

create policy employment_records_insert_own
on public.employment_records
for insert
to authenticated
with check (user_id = auth.uid());

create policy employment_records_update_own
on public.employment_records
for update
to authenticated
using (user_id = auth.uid())
with check (user_id = auth.uid());

create policy employment_records_delete_own
on public.employment_records
for delete
to authenticated
using (user_id = auth.uid());

create policy business_activities_select_own
on public.business_activities
for select
to authenticated
using (user_id = auth.uid());

create policy business_activities_insert_own
on public.business_activities
for insert
to authenticated
with check (user_id = auth.uid());

create policy business_activities_update_own
on public.business_activities
for update
to authenticated
using (user_id = auth.uid())
with check (user_id = auth.uid());

create policy business_activities_delete_own
on public.business_activities
for delete
to authenticated
using (user_id = auth.uid());

comment on table public.profiles is
  'One profile per auth user. The owner is profiles.id, which matches auth.uid().';

comment on table public.employment_records is
  'Salaried employment entered by the owner. user_id is the owner. Gross income is user-entered numeric, not a calculated total.';

comment on table public.business_activities is
  'Self-employment entered by the owner. user_id is the owner. vat_registered null means the user is not sure.';
