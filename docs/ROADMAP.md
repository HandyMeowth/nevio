# Roadmap

The blueprint in `ARCHITECTURE.md` is the source for scope. Status below is the repository, not a launch promise.

| Sprint | Focus | Status |
| --- | --- | --- |
| 0 | Repository, shell, env validation, docs, CI | In this foundation |
| 1 | Approved mascot assets, tokens, onboarding UI | Tokens, logo components, and `/brand` are in the shell. Beaver renders and onboarding UI are not |
| 2 | Supabase Auth, profile, employment and activity records, RLS | Implemented in the app and in `supabase/migrations`. A development project is linked, the schema was checked against the migration, and the migration is recorded as applied. The live sign-in round trip and the database RLS script have not been run |
| 3 | Accounts, CSV import, categorization, real dashboard totals | Slices 3A, 3B, and 3C are in the app: bank accounts, CSV import, categories, corrections, overview cash-flow totals, a JSON or CSV download, and a 30-day account deletion request. Inactivity deletion after 24 months is deferred until launch preparation |
| 4 | Private document storage, extraction, review | Not started |
| 5 | Verified Spain tax and social-security rules, obligation tracking | Not started |
| 6 | Copilot tools with permission checks | Not started |
| 7 | Calendar, reminders, privacy review, private beta | Not started |

## Not in the MVP

Automatic filing, authority payments, registration changes, full European coverage, a general ledger, payroll, multi-company consolidation, investment advice, and unverified AEAT or TGSS APIs.
