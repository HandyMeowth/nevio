# Database

PostgreSQL on Supabase will be the source of truth. No tables, migrations, or row level security policies exist yet.

Create tables only with the feature that needs them. Do not generate the full conceptual model in one migration.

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
