# Database

PostgreSQL on Supabase is the source of truth. Sprint 2 adds three user-owned tables in `supabase/migrations/20261201120000_user_foundation.sql`. Apply that file to a development project only.

| Table | Owner | Notes |
| --- | --- | --- |
| `profiles` | `id = auth.uid()` | One row per auth user. Country and tax jurisdiction are explicit choices. |
| `employment_records` | `user_id = auth.uid()` | Optional salaried record. `gross_annual_income` is `numeric(14,2)` and may be null. |
| `business_activities` | `user_id = auth.uid()` | Optional self-employment record. `vat_registered` null means the person is not sure. |

Each table has `created_at`, `updated_at`, row level security, and policies for select, insert, update, and delete limited to `authenticated` and `auth.uid()`. Anonymous roles have no grants. The service role is not used for these writes and holds no grant on these tables (D17). `supabase/tests/rls_checks.sql` is the local procedure that tries a cross-user read, update, and delete, plus an anonymous read. It rolls back. It needs a local Supabase database and has not been executed in this environment.

## Modeling rules for the first migration

- UUID primary keys.
- Timestamps in UTC. Store a jurisdictional due date with an explicit date meaning, not as an ambiguous timestamp.
- Money as `numeric`, with an ISO currency code. Keep original imported values when reconciliation needs them.
- `user_id` ownership for the single-user MVP. Add a workspace model only when sharing exists.
- `created_at` and `updated_at` on user-owned rows.
- Row level security on every user-owned table, plus a test that user A cannot read user B.

## Conceptual domains

Identity and profile, jurisdictions and rules, finance, documents, tax, social security, compliance, and AI audit. The entity list is in `ARCHITECTURE.md`. Those names are a map, not a schema commitment.

## Payment states

Do not collapse a payment into one boolean. Where a later feature tracks payment, distinguish expected, initiated, debited, settled, received by the authority, allocated, failed, reversed, disputed, and unknown. Receipt by an authority requires evidence.
