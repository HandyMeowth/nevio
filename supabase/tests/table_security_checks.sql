-- Read-only security check for every user-owned table in public.
-- Run after each migration:
--   npx supabase db query --read-only --remote=<project-ref> --file supabase/tests/table_security_checks.sql
-- One row per table. Every column must read PASS.
-- Exception: ai_usage_daily, invoices, invoice_emails and subscriptions are written
-- only by a function or by the service role, so the signed-in user can read them
-- and nothing else. Those two columns show 'SELECT ONLY' instead of PASS.
-- subscriptions also grants select, insert and update to service_role for the
-- Stripe webhook. That grant still reads PASS in no_other_role.
-- filing_reminders_sent and rule_alerts_sent are read and written by the email crons only, through the
-- service role (select, insert, delete). The signed-in user has no policy and no
-- privilege on it. Those two columns show 'SERVER ONLY', and no_other_role reads PASS.

WITH t AS (
  SELECT c.oid, c.relname, c.relrowsecurity, c.relacl
  FROM pg_class c
  JOIN pg_namespace n ON n.oid = c.relnamespace
  WHERE n.nspname = 'public' AND c.relkind = 'r'
),
privs(p) AS (
  VALUES ('SELECT'), ('INSERT'), ('UPDATE'), ('DELETE'),
         ('TRUNCATE'), ('REFERENCES'), ('TRIGGER'), ('MAINTAIN')
)
SELECT
  t.relname AS table_name,
  CASE WHEN t.relrowsecurity THEN 'PASS' ELSE 'FAIL' END AS rls_enabled,
  CASE WHEN (
    SELECT count(DISTINCT p.cmd) = 4
       AND count(*) = 4
       AND bool_and(p.roles = ARRAY['authenticated']::name[])
    FROM pg_policies p
    WHERE p.schemaname = 'public' AND p.tablename = t.relname
  ) THEN 'PASS'
    WHEN t.relname IN ('ai_usage_daily', 'invoices', 'invoice_emails', 'subscriptions') AND (
      SELECT count(*) = 1 AND bool_and(p.cmd = 'SELECT' AND p.roles = ARRAY['authenticated']::name[])
      FROM pg_policies p
      WHERE p.schemaname = 'public' AND p.tablename = t.relname
    ) THEN 'SELECT ONLY'
    WHEN t.relname IN ('filing_reminders_sent', 'rule_alerts_sent') AND NOT EXISTS (
      SELECT 1 FROM pg_policies p WHERE p.schemaname = 'public' AND p.tablename = t.relname
    ) THEN 'SERVER ONLY'
    ELSE 'FAIL' END AS four_owner_policies,
  CASE WHEN (
    SELECT bool_and(has_table_privilege('authenticated', t.oid, p) = (p IN ('SELECT', 'INSERT', 'UPDATE', 'DELETE')))
    FROM privs
  ) THEN 'PASS'
    WHEN t.relname IN ('ai_usage_daily', 'invoices', 'invoice_emails', 'subscriptions') AND (
      SELECT bool_and(has_table_privilege('authenticated', t.oid, p) = (p = 'SELECT'))
      FROM privs
    ) THEN 'SELECT ONLY'
    WHEN t.relname IN ('filing_reminders_sent', 'rule_alerts_sent') AND (
      SELECT bool_and(NOT has_table_privilege('authenticated', t.oid, p))
      FROM privs
    ) THEN 'SERVER ONLY'
    ELSE 'FAIL' END AS authenticated_crud_only,
  CASE WHEN (
    SELECT bool_and(NOT has_table_privilege('anon', t.oid, p)
                AND NOT has_table_privilege('service_role', t.oid, p))
    FROM privs
  ) AND NOT EXISTS (
    SELECT 1 FROM aclexplode(t.relacl) a WHERE a.grantee = 0
  ) THEN 'PASS'
  WHEN t.relname = 'subscriptions' AND (
    SELECT bool_and(NOT has_table_privilege('anon', t.oid, p))
       AND bool_and(has_table_privilege('service_role', t.oid, p) = (p IN ('SELECT', 'INSERT', 'UPDATE')))
    FROM privs
  ) AND NOT EXISTS (
    SELECT 1 FROM aclexplode(t.relacl) a WHERE a.grantee = 0
  ) THEN 'PASS'
  WHEN t.relname IN ('filing_reminders_sent', 'rule_alerts_sent') AND (
    SELECT bool_and(NOT has_table_privilege('anon', t.oid, p))
       AND bool_and(has_table_privilege('service_role', t.oid, p) = (p IN ('SELECT', 'INSERT', 'DELETE')))
    FROM privs
  ) AND NOT EXISTS (
    SELECT 1 FROM aclexplode(t.relacl) a WHERE a.grantee = 0
  ) THEN 'PASS'
  ELSE 'FAIL' END AS no_other_role,
  CASE WHEN EXISTS (
    SELECT 1 FROM pg_constraint k
    WHERE k.conrelid = t.oid AND k.contype = 'f'
      AND k.confrelid = 'auth.users'::regclass AND k.confdeltype = 'c'
  ) THEN 'PASS' ELSE 'FAIL' END AS deletes_with_user
FROM t
ORDER BY t.relname;
