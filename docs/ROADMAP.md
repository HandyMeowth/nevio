# Roadmap

`ARCHITECTURE.md` is the source for scope. What follows is the state of the repository on
7 December 2026, not a promise about a launch.

The last column is the one that matters before the private beta: code that exists and passes its
tests, but that nobody has ever run against the real world, is not the same as code that works.

| Sprint | Focus | In the repository | Run for real |
| --- | --- | --- | --- |
| 0 | Repository, shell, env validation, docs, CI | Done | Yes |
| 1 | Mascot assets, tokens, onboarding UI | Done: brand tokens, logo, favicon and mascot under `public/brand`, Direction D identity, onboarding screens | Yes |
| 2 | Supabase auth, profile, employment and activity records, RLS | Done, 24 migrations applied to the live project | Yes: sign-up, sign-in and the profile are used daily |
| 3 | Bank accounts, CSV import, categories, dashboard totals | Done, including corrections, exports and the 30-day deletion request | Yes |
| 4 | Private documents: storage, extraction, review | Done: upload, attach to a movement, download, delete, and reading with a separate consent | Storage yes; reading a real invoice, not yet |
| 5 | Verified Spain rules, Modelo 130 and 303, RETA, obligations | Done: 19 versioned rules, both quarterly estimates, the RETA range, and the AEAT import files | Estimates yes; **the AEAT import has never been tested with a certificate** |
| 6 | Copilot with permission checks | Done: NEVIO AI explains the figures it computed, with consent and daily limits | Yes |
| 7 | Calendar, reminders, privacy review, private beta | Calendar and reminders done, including the email when a rule changes | Beta not started: see `BETA.md` |

## Beyond the original plan

These were not in the sprint list and are in the repository today.

| Area | State | Run for real |
| --- | --- | --- |
| Invoicing | Issue an invoice, PDF, payment tracking, and invoices feeding the tax estimates at their own date | **Never exercised end to end** |
| Subscription | Stripe Checkout, customer portal, webhook writing the `subscriptions` table. The portal now offers both prices, with no adjustable quantity | **No real payment has ever been made** |
| Yearly income tax (P1) | Done: the state scale, the fifteen regional scales, the personal and family allowance with its regional amounts, the taxable base, the savings base on its own scale, the instalments and employment income the user states, and the screens for all of it | Figures checked against the AEAT, on one account |
| Retirement | Pension plans for the self-employed with their costs | Read-only |
| News | Public `/novedades` page, monthly newsletter with double opt-in | Sending not yet observed |
| Public demo | Static per language, Spanish at `/demo` | Yes |
| Manual expense | A business expense entered by hand, without a bank line | **Has never run against the database** |

## What the yearly estimate still does not cover

Joint filing with a spouse, every tax credit (state and regional), and the reduction for
economically dependent self-employed workers. Each one is stated on screen rather than ignored.

## Not in the MVP

Automatic filing, paying the authorities, registration changes, full European coverage, a general
ledger, payroll, multi-company consolidation, investment advice, and unverified AEAT or TGSS APIs.
