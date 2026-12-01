-- Sprint 2 privilege hardening.
-- Safe to run more than once: every statement is a no-op when already satisfied.
-- It changes privileges only. It does not touch rows, policies, or triggers.

-- Signed-in users keep select, insert, update, and delete from the first migration.
-- They do not need to empty a table, reference it from a foreign key, attach a
-- trigger, or run maintenance on it.
revoke truncate, references, trigger, maintain
  on table public.profiles, public.employment_records, public.business_activities
  from authenticated;

-- Future tables created by postgres in public start with no access for API roles.
-- Each migration must grant what its table needs, next to its row level security
-- policies. A table that forgets its policies is then unreachable, not exposed.
alter default privileges for role postgres in schema public
  revoke all on tables from anon;

alter default privileges for role postgres in schema public
  revoke all on tables from authenticated;
