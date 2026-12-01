# Supabase

No project is linked. No migration has been written.

When Sprint 2 starts:

1. Create separate development and production projects.
2. Put the URL and anon key in `.env.local`.
3. Keep the service role key on the server only.
4. Add SQL migrations under `supabase/migrations` for the tables that sprint needs.
5. Enable row level security in the same migration that creates a user-owned table.

`functions/` and `seed/` stay empty until a function or a non-production seed is required. Do not seed real personal data.
