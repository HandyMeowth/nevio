# NEVIO

Tax copilot for self-employed people (autónomos) in Spain. A Stackedge product, live at https://nevio.stackedge.ai. Every figure comes from a versioned rule with an official source, listed on the public page `/reglas`. The figures are estimates: NEVIO files nothing and gives no tax advice.

This repository has accounts, bank accounts with CSV import, category rules, estimates for Modelo 303 and Modelo 130 with files in the AEAT import format, a RETA contribution range, the amount to set aside, VAT deduction checks, invoicing (numbered invoices, rectifying invoices, PDF, email), document storage with optional reading by a model, NEVIO AI (explains figures, computes none), a filing calendar with email reminders, public calculators, a subscription through Stripe, a data export and a 30-day account deletion request. It covers tax year 2026. It does not connect to banks, file returns, compute the yearly income tax return, or delete inactive accounts.

## Requirements

- Node.js 20.9 or newer (developed on Node.js 24)
- npm

## Setup

```bash
npm install
cp .env.example .env.local
npm run dev
```

Open http://localhost:3000. With the Supabase variables empty, the public pages load and protected pages redirect to sign-in. Do not put real financial documents or credentials in this preview.

NEVIO uses one Supabase project (see D3 in `docs/DECISIONS.md`). To exercise accounts, put its URL and anon key in `.env.local`. Migrations in `supabase/migrations` are applied to it with `supabase db push`, never through the SQL editor. The service role key is not required for sign-in or profile edits. In the Supabase Auth settings, allow:

- Site URL: `http://localhost:3000`
- Redirect URL: `http://localhost:3000/auth/callback`

Email verification and password reset use Supabase's own email delivery. If that is not configured, the app reports the failure and does not pretend a message was sent.

## Scripts

| Script | Purpose |
| --- | --- |
| `npm run dev` | Local app |
| `npm run lint` | ESLint |
| `npm run typecheck` | TypeScript |
| `npm test` | Unit tests |
| `npm run build` | Production build |

## What is implemented

- English landing page at `/`. A saved language does not change it.
- Brand foundation at `/brand` (tokens, logo, and empty mascot slots)
- Email and password sign-up, sign-in, sign-out, email-link verification, and password reset
- Onboarding for a person who may be salaried, self-employed, or both
- Profile, employment, and business activity records, with row level security in the migration
- Overview with income, expenses, and net cash flow for a chosen period. The tax and social-security cards link to the estimates and show no amount
- Settings with a JSON and CSV download, and a password-confirmed account deletion request with a 30-day grace period
- Income and expenses month by month at `/activity`, from the bank movements of a year. Bank labels, not tax figures
- Bank accounts, CSV import, categories, and a business or personal marker at `/transactions`. A reimport keeps a marker you already set. A business movement can carry the VAT treatment and the client withholding you state
- Calendar at `/calendar`: reviewed Spain filing dates for Modelo 130 and Modelo 303. Other jurisdictions see that the calendar is not available.
- Taxes at `/taxes`: an estimate of Modelo 130 for the fourth quarter of 2026, from figures you enter. For Spain, business bank totals for 2026 are shown beside the form and are not copied into it. The estimate is not stored. Other jurisdictions see that the estimate is not available. Nothing is filed.
- Social security at `/social-security`: a RETA contribution range for 2026, from a net result you enter. It is not stored. Other jurisdictions see that the estimate is not available. Nothing is registered or paid.
- Health check at `/api/health`
- Env parsing, Supabase browser, server, and admin client factories
- GitHub Actions checks for lint, types, tests, and build

## What is only scaffolded

Finance can store bank accounts, import batches, transactions, and the signed-in user's categorization rules, and can total them for a period. A deletion request is stored on the profile and erased after 30 days by the daily purge route. Inactivity deletion after 24 months is deferred until launch preparation. The calendar lists reviewed Spain filing dates and does not send reminders. The Modelo 130 fourth-quarter 2026 estimate, the Modelo 303 estimate for a quarter of 2026 and the RETA 2026 contribution range are calculated and not stored. Transactions can be marked business or personal. The 2026 business totals on the taxes page are read from those marks and are not saved as a return. Documents can be stored and attached to transactions, and their content is not read. NEVIO AI explains calculated figures after the user agrees, and calculates none. A development Supabase project is linked. The Sprint 2 and Sprint 3 migrations through `20261202120000` are recorded as applied there. Row level security is specified in SQL and covered for the Sprint 2 tables by `supabase/tests/rls_checks.sql`, which needs a local Supabase database and has not been run. `CRON_SECRET` stays empty in `.env.example` and is set on the host, not in this repository.

## Environment

See `.env.example`. `SUPABASE_SERVICE_ROLE_KEY` and `OPENAI_API_KEY` are server-only. Never commit `.env.local`.

## Further reading

- `NEVIO_BRAND_GUIDELINES.md` — approved visual direction
- `docs/ARCHITECTURE.md` — product and technical blueprint
- `docs/DECISIONS.md` — choices made for this foundation, and decisions still open
- `docs/ROADMAP.md` — sprint sequence
- `AGENTS.md` — rules for coding agents
