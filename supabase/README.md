# Supabase

No project is linked. The Sprint 2 migration is in the repository and has not been applied to a remote database.

Use separate development and production projects. Apply migrations to development only:

1. Create a development project.
2. Put `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY` in `.env.local`.
3. Leave `SUPABASE_SERVICE_ROLE_KEY` unset unless a later server task needs it. Profile reads and writes use the signed-in user and row level security.
4. Apply `supabase/migrations/20261201120000_user_foundation.sql` with the Supabase CLI or the development SQL editor. Do not run it against production from a laptop session.
5. In Authentication, set the site URL to `http://localhost:3000` and allow `http://localhost:3000/auth/callback`.
6. Configure the project's email delivery before expecting verification or password-reset messages.

To check row level security locally, after `supabase start` and a database reset:

```bash
psql "postgresql://postgres:postgres@127.0.0.1:54322/postgres" -v ON_ERROR_STOP=1 -f supabase/tests/rls_checks.sql
```

The script inserts two fixture users, proves user B cannot read, update, or delete user A's rows, proves an anonymous read does not return rows, and rolls back. It has not been run here because the Supabase CLI is not installed and no database is configured.

`functions/` and `seed/` stay empty. Do not seed real personal data.
