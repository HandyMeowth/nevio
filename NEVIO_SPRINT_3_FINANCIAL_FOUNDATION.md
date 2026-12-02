# NEVIO --- Sprint 3: Financial Foundation

**Document:** `NEVIO_SPRINT_3_FINANCIAL_FOUNDATION.md`\
**Status:** Done on 2026-12-02. Slices 3A, 3B and 3C are built, verified in a browser on the development project, and deployed. Open follow-ups are in section 9.\
**Previous milestone:** Sprint 2 validated on the development project on 2026-12-01.

## 1. Mission

A signed-in user can add a bank account, import a CSV export from their bank, see the transactions, correct their categories, and see real income, expense, and cash-flow totals on the overview.

Nothing in this sprint is a tax figure. A bank movement is not taxable income and not a deductible expense.

## 2. Read before coding

`AGENTS.md`, `docs/ARCHITECTURE.md` sections 3.2, 7 and 8, `docs/DECISIONS.md` (D9 and D17 in particular), `docs/DATABASE_SCHEMA.md`.

## 3. Constraints

- One slice at a time. Each slice leaves `main` deployable and is verified in the browser before the next starts.
- Every new table: UUID key, `user_id` with `on delete cascade` to `auth.users`, `created_at`, `updated_at`, row level security, four owner policies, explicit grants to `authenticated` only. Defaults grant nothing (D17).
- Schema changes go through `supabase/migrations` and `supabase db push`. Not the SQL editor.
- Money is `numeric(14,2)` with an ISO currency code in the database. In TypeScript, amounts are integer minor units. No floating point in a sum.
- The uploaded file is parsed and discarded. It is not stored. Each row keeps its original values next to the normalized ones.
- No amount, description, or file content in logs or error messages.
- No fake rows and no sample data in the product.

## 4. Confirmed choices

1. **Categorization starts with rules, not a model.** Keyword and counterparty rules, plus the user's own corrections remembered as rules. A model suggestion can come later, behind explicit consent, because it sends bank descriptions to a provider. Recommended: rules first.
2. **A CSV parsing library.** Bank exports use semicolons, decimal commas, quoted fields, and Windows encodings. A tested parser is safer than a hand-written one. Recommended: add `papaparse`. It is the only new dependency.
3. **No bank presets at first.** The user maps columns once per account and NEVIO remembers the mapping. A preset for a named bank is added only after it is tested on a real export from that bank. Recommended: mapping first, presets later.

## 5. Slices

### 3A. Accounts and import

- Tables: `bank_accounts`, `import_batches`, `transactions`.
- Add an account: name, currency, optional last four characters of the IBAN. Never the full IBAN, never credentials.
- Upload a CSV (limit 5 MB and 10,000 rows), detect separator, encoding and decimal style, show a preview.
- Map columns: booking date, description, amount (or separate debit and credit), optional value date and balance. Save the mapping on the account.
- Validate every row. Show rejected rows with a reason. Import nothing silently.
- Duplicate detection: a fingerprint of account, booking date, amount, normalized description, and the row's occurrence number among identical rows of that day. Importing the same file twice adds nothing and says so. Two real identical payments on one day are both kept.
- Transaction list with search, account filter, and period filter.
- Delete one transaction. Delete a whole import (D9).

### 3B. Categories and corrections

- A fixed category list in code, with a kind for each: income, expense, transfer between own accounts, tax or social payment, refund, financing, uncategorized.
- Table: `categorization_rules` (system rules in code, user rules in the table).
- Apply rules on import. Mark each transaction as rule-suggested or user-confirmed.
- The user changes a category, and can choose to apply it to similar transactions and to future imports.
- Transfers between the user's own accounts are excluded from income and expense totals.

### 3C. Real totals, export, deletion

- Overview shows income, expenses, and net cash flow for a chosen period, from confirmed and suggested transactions, labeled as such. Tax and social-security cards stay empty.
- Totals are computed in SQL from `transactions`. No stored totals.
- Export my data (CSV and JSON), self-service (D9).
- Delete my account with the 30-day grace period (D9). This needs a server-side path with the service role, added by its own migration and reviewed on its own.

## 6. Tests

- Unit fixtures from `ARCHITECTURE.md` 8.2: negative and positive amounts, decimal comma and decimal point, thousands separators, duplicate import, identical same-day payments, internal transfer, refund, missing date, rounding boundary, more than one currency.
- A database check, on the pattern of `tmp-privilege-verify.sql`, that each new table has row level security, four policies, and no grant beyond `authenticated`.
- A live two-account check after each slice: account B cannot read, change, or delete account A's rows.

## 7. Out of scope

Open Banking, document upload, invoices, tax or contribution estimates, forecasts, recurring-transaction detection, model-based categorization, multi-currency conversion, shared workspaces.

## 8. Definition of done

Each slice: lint, types, unit tests and build pass in CI; migrations applied to the development project and listed on both sides; the journey verified in a browser on a real account; `docs/DATABASE_SCHEMA.md`, `docs/ROADMAP.md` and `README.md` updated to say what exists and what does not.

## 9. Follow-ups after the sprint

- The scheduled erase has been checked for refusal without the secret. A real erase of a due account has not been exercised end to end.
- A rule created from a correction uses the whole description. Let the user shorten the rule text.
- A deleted transaction comes back if the same file is imported again. Decide whether to offer "ignore for good".
- Mark each movement as business or personal. Needed before any tax figure.
- Read `dd/mm/yy` and header detection are in place. Bank presets still wait for real exports.
- Deletion after 24 months of inactivity, with its warning email, is deferred to launch preparation (D9).
- The export does not include the account email, which lives in the auth system.
