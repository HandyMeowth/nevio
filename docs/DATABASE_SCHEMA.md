# Database

PostgreSQL on Supabase is the source of truth. Sprint 2 adds three user-owned tables in `supabase/migrations/20261201120000_user_foundation.sql`. It is applied to the single Supabase project (D3) through `supabase db push`.

| Table | Owner | Notes |
| --- | --- | --- |
| `profiles` | `id = auth.uid()` | One row per auth user. Country and tax jurisdiction are explicit choices. |
| `employment_records` | `user_id = auth.uid()` | Optional salaried record. `gross_annual_income` is `numeric(14,2)` and may be null. |
| `business_activities` | `user_id = auth.uid()` | Optional self-employment record. `vat_registered` null means the person is not sure. |

Each table has `created_at`, `updated_at`, row level security, and policies for select, insert, update, and delete limited to `authenticated` and `auth.uid()`. Anonymous roles have no grants. The service role is not used for these writes and holds no grant on these tables (D17). `supabase/tests/rls_checks.sql` is the local procedure that tries a cross-user read, update, and delete, plus an anonymous read. It rolls back. It needs a local Supabase database and has not been executed in this environment. It covers the Sprint 2 tables only.

## Sprint 3A

`supabase/migrations/20261202090000_financial_foundation.sql` adds the finance tables. The app reads and writes them with the signed-in user's Supabase client. The uploaded CSV is parsed and discarded; it is not stored. A stored amount is `numeric(14, 2)` plus an ISO currency. The app converts that to integer minor units in TypeScript. A bank row here is not taxable income and not a deductible expense.

| Table | Owner | Notes |
| --- | --- | --- |
| `bank_accounts` | `user_id = auth.uid()` | Name, ISO currency, optional last four IBAN characters, and the saved CSV column mapping. |
| `import_batches` | `user_id = auth.uid()` | One import. Counts of imported, duplicate, and rejected rows. Deleting the batch deletes its transactions. |
| `transactions` | `user_id = auth.uid()` | Booking date, signed amount, original and normalized description, optional value date and balance, the original cells, and a fingerprint. Unique on `(account_id, fingerprint)`. |

Each of these tables has row level security, four owner policies, and grants for select, insert, update, and delete to `authenticated` only. `anon` and `service_role` have no grant. No totals are stored.

## Sprint 3B

`supabase/migrations/20261202100000_categorization_rules.sql` adds the user's own rules. The category list and the built-in Spanish keyword rules live in code. A stored category is a bank label. On import, a match is saved as `suggested`. A correction is saved as `confirmed`.

| Table | Owner | Notes |
| --- | --- | --- |
| `categorization_rules` | `user_id = auth.uid()` | `contains` match on the normalized description, and a category other than `uncategorized`. Unique on `(user_id, match_type, pattern)`. |

This table has row level security, four owner policies, and grants for select, insert, update, and delete to `authenticated` only. `anon` and `service_role` have no grant. `supabase/tests/rls_checks.sql` does not cover it and has not been run.

## Sprint 3C totals

`supabase/migrations/20261202110000_transaction_totals.sql` adds `public.transaction_totals(date, date)`. It returns, for the signed-in user and an inclusive booking-date range, one row per category and currency: the signed `numeric` sum as text and the movement count. It stores nothing. The function is `security invoker`, so row level security on `transactions` still applies. `execute` is granted to `authenticated` only. The app turns those text sums into integer minor units per currency. Own-account transfers are left out of net cash flow in the app, not inside the function.

## Sprint 3C deletion request

`supabase/migrations/20261202120000_account_deletion_request.sql` adds `profiles.deletion_requested_at`. The signed-in user sets and clears it. The service role receives its first grant: `select` on `id` and `deletion_requested_at` only. The daily purge reads those two columns and deletes the auth user. Other rows leave by `on delete cascade`. Nothing else is granted to `service_role`.

## Sprint 6A NEVIO AI

`20261202160000_copilot.sql` adds `profiles.ai_consent_at` (null means no consent) and `ai_usage_daily` (user, day, question count). The user can read their own usage rows and cannot write them: only `record_ai_question()` (security definer, `authenticated` only) changes them, and it refuses above 20 questions per user and day or 500 per day in total. No question or answer is stored.

## Sprint 7A documents

`20261202170000_documents.sql` adds `documents` (file name, type, size, optional transaction, storage path) with the four owner policies, and the private storage bucket `documents` (4 MB, PDF, JPG, PNG). A file lives at `<user id>/<document id>`; storage policies let a signed-in user read, add and delete only inside their own folder. A document can point only at a transaction of the same user (`transactions_id_user_key`), and deleting the transaction detaches the document. Nothing reads the content of a file.

## Sprint 8A invoices

`20261202190000_invoices.sql` adds `invoice_issuers` (one row per user), `invoice_clients` and `invoices`. Users can only read `invoices`: rows are written by `issue_invoice` (next number of the yearly series under a lock, refuses a date before the last invoice) and removed by `delete_last_invoice` (last invoice of its series only). An invoice keeps a copy of the issuer and the client as they were when it was issued, so deleting a client changes no invoice. Amounts are integer cents with consistency checks.

`20261203090000_invoice_vat_per_line.sql` lets `invoices.vat_treatment` say `mixed`; each line of `lines` carries its own `vat_treatment`. `20261203100000_invoice_rectifications.sql` adds `rectifies_invoice_id` and `rectification_reason`, the function `issue_rectifying_invoice`, and lets the amounts of a rectifying invoice be negative. Ordinary invoices keep the series `YYYY`, rectifying ones use `YYYYR`.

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

`20261207150000_transaction_supplier_details.sql` adds `transactions.supplier_tax_id` and `transactions.supplier_invoice_number`, stated by the user on a business payment made. They fill the received invoices book (RECIBIDAS_GASTOS) of the AEAT record books. Until it is applied, NEVIO reads them as not stated.

`20261207170000_invoice_records.sql` adds `invoice_records`, read only for the user, written by triggers on `invoices` (alta on insert, anulación on delete) with the chained AEAT hash. Existing invoices get their record when the migration runs.

`20261207190000_bank_connections.sql` adds `bank_connections`: the Enable Banking session and account of a connected NEVIO account, owner-only, until the consent ends.
