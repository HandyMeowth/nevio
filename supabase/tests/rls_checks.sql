-- Executable RLS check for a local Supabase database.
-- This does not run in unit tests. Apply the Sprint 2 migration first, then:
--
--   psql "postgresql://postgres:postgres@127.0.0.1:54322/postgres" -v ON_ERROR_STOP=1 -f supabase/tests/rls_checks.sql
--
-- The script rolls back. It does not keep the fixture users.
-- Do not point it at production.

begin;

insert into auth.users (
  instance_id,
  id,
  aud,
  role,
  email,
  encrypted_password,
  email_confirmed_at,
  raw_app_meta_data,
  raw_user_meta_data,
  created_at,
  updated_at,
  confirmation_token,
  recovery_token,
  email_change_token_new,
  email_change
)
values
  (
    '00000000-0000-0000-0000-000000000000',
    '11111111-1111-4111-8111-111111111111',
    'authenticated',
    'authenticated',
    'user-a@example.com',
    '',
    pg_catalog.now(),
    '{"provider":"email","providers":["email"]}'::jsonb,
    '{}'::jsonb,
    pg_catalog.now(),
    pg_catalog.now(),
    '',
    '',
    '',
    ''
  ),
  (
    '00000000-0000-0000-0000-000000000000',
    '22222222-2222-4222-8222-222222222222',
    'authenticated',
    'authenticated',
    'user-b@example.com',
    '',
    pg_catalog.now(),
    '{"provider":"email","providers":["email"]}'::jsonb,
    '{}'::jsonb,
    pg_catalog.now(),
    pg_catalog.now(),
    '',
    '',
    '',
    ''
  );

set local role authenticated;
select set_config('request.jwt.claim.sub', '11111111-1111-4111-8111-111111111111', true);
select set_config('request.jwt.claim.role', 'authenticated', true);
select set_config(
  'request.jwt.claims',
  '{"sub":"11111111-1111-4111-8111-111111111111","role":"authenticated"}',
  true
);

insert into public.profiles (
  id,
  display_name,
  preferred_language,
  country_of_residence,
  tax_jurisdiction,
  currency,
  timezone
)
values (
  '11111111-1111-4111-8111-111111111111',
  'User A',
  'en',
  'ES',
  'ES',
  'EUR',
  'Europe/Madrid'
);

insert into public.employment_records (user_id, employment_type, currency, gross_annual_income)
values ('11111111-1111-4111-8111-111111111111', 'salaried', 'EUR', 42000.50);

insert into public.business_activities (
  user_id,
  jurisdiction_code,
  activity_type,
  activity_description,
  registration_status,
  vat_registered,
  currency
)
values (
  '11111111-1111-4111-8111-111111111111',
  'ES',
  'self_employed',
  'Design practice',
  'registered',
  null,
  'EUR'
);

select set_config('request.jwt.claim.sub', '22222222-2222-4222-8222-222222222222', true);
select set_config(
  'request.jwt.claims',
  '{"sub":"22222222-2222-4222-8222-222222222222","role":"authenticated"}',
  true
);

do $$
declare
  found integer;
  updated_count integer;
  deleted_count integer;
begin
  select count(*) into found from public.profiles;
  if found <> 0 then
    raise exception 'cross-user read: user B can read user A profile';
  end if;

  select count(*) into found from public.employment_records;
  if found <> 0 then
    raise exception 'cross-user read: user B can read user A employment';
  end if;

  select count(*) into found from public.business_activities;
  if found <> 0 then
    raise exception 'cross-user read: user B can read user A business activity';
  end if;

  update public.profiles set display_name = 'Stolen' where id = '11111111-1111-4111-8111-111111111111';
  get diagnostics updated_count = row_count;
  if updated_count <> 0 then
    raise exception 'cross-user update: user B updated user A profile';
  end if;

  delete from public.employment_records where user_id = '11111111-1111-4111-8111-111111111111';
  get diagnostics deleted_count = row_count;
  if deleted_count <> 0 then
    raise exception 'cross-user delete: user B deleted user A employment';
  end if;

  delete from public.business_activities where user_id = '11111111-1111-4111-8111-111111111111';
  get diagnostics deleted_count = row_count;
  if deleted_count <> 0 then
    raise exception 'cross-user delete: user B deleted user A business activity';
  end if;
end $$;

reset role;
set local role anon;

do $$
declare
  found integer;
begin
  select count(*) into found from public.profiles;
  if found <> 0 then
    raise exception 'anonymous read returned profile rows';
  end if;
exception
  when insufficient_privilege then
    null;
end $$;

reset role;

do $$
declare
  found integer;
begin
  set local role authenticated;
  perform set_config('request.jwt.claim.sub', '11111111-1111-4111-8111-111111111111', true);
  perform set_config(
    'request.jwt.claims',
    '{"sub":"11111111-1111-4111-8111-111111111111","role":"authenticated"}',
    true
  );
  select count(*) into found from public.profiles;
  if found <> 1 then
    raise exception 'owner read failed: user A should see one profile';
  end if;
end $$;

rollback;
