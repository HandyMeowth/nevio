# Roadmap

The blueprint in `ARCHITECTURE.md` is the source for scope. Status below is the repository, not a launch promise.

| Sprint | Focus | Status |
| --- | --- | --- |
| 0 | Repository, shell, env validation, docs, CI | In this foundation |
| 1 | Approved mascot assets, tokens, onboarding UI | Tokens, logo components, and `/brand` are in the shell. Beaver renders and onboarding UI are not |
| 2 | Supabase Auth, profile, employment and activity records, RLS | Implemented in the app and in `supabase/migrations`. A development project is linked, the schema was checked against the migration, and the migration is recorded as applied. The live sign-in round trip and the database RLS script have not been run |
| 3 | Accounts, CSV import, categorization, real dashboard totals | Slices 3A, 3B, and 3C are in the app: bank accounts, CSV import, categories, corrections, overview cash-flow totals, a JSON or CSV download, and a 30-day account deletion request. Inactivity deletion after 24 months is deferred until launch preparation |
| 4 | Private document storage, extraction, review | Storage done (7A): upload, attach to a transaction, download, delete. Extraction and review not started |
| 5 | Verified Spain tax and social-security rules, obligation tracking | 5A is in the app: a versioned rule registry and reviewed Spain filing dates for Modelo 130 and Modelo 303. 5B adds an unsaved Modelo 130 estimate for the fourth quarter of 2026 only, from figures the user enters. The 2027 percentage stays a draft and is not used. 5C adds an unsaved RETA contribution range for 2026 only. The 2027 contribution tables are not published and are not stored. 5D marks each transaction as unreviewed, business, or personal, and shows the 2026 business bank totals beside the Modelo 130 form without filling it in. 5E stores, on a business movement, the VAT treatment and the client withholding the user states, and shows 2026 amounts without VAT, VAT charged, VAT paid and withholdings as an estimate. 5F adds an unsaved Modelo 303 estimate for one quarter of 2026, general regime only, from those details. It treats all VAT paid as deductible and uses bank dates. 5G proposes the income, expenses and withholdings of the Modelo 130 form from the same movements; the user can change every amount. 5H shows on the overview a rough amount to set aside: the VAT of the current quarter plus the income tax on account since 1 January, without earlier payments, credits or reductions. Spanish interface: the navigation, the banner and the overview follow the saved language (Spanish, otherwise English); the other screens are still in English. Pluriactividad is not modeled. Reminders are not sent. Nothing is filed |
| 6 | Copilot tools with permission checks | 6A done: NEVIO AI explains calculated figures, with consent and daily limits. Tools not started |
| 7 | Calendar, reminders, privacy review, private beta | Not started. Filing dates are listed in sprint 5A. Reminders, the privacy review, and the private beta are not |

## Not in the MVP

Automatic filing, authority payments, registration changes, full European coverage, a general ledger, payroll, multi-company consolidation, investment advice, and unverified AEAT or TGSS APIs.
