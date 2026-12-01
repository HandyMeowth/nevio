-- Sprint 2 privilege hardening, part 2.
-- Safe to run more than once. It changes privileges only.

-- Nothing in the app uses the admin client on these tables. The project defaults
-- still left the service role with truncate, references, trigger, and maintain.
-- Remove them. A later server task that needs access adds its own explicit grant.
revoke all
  on table public.profiles, public.employment_records, public.business_activities
  from service_role;

-- Same rule as for the other API roles: future tables start with no access.
alter default privileges for role postgres in schema public
  revoke all on tables from service_role;
