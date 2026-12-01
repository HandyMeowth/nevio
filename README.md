# NEVIO

Financial, tax and administrative copilot for independent professionals and people with more than one source of income. A Stackedge product. The first jurisdiction to research is Spain. It is not active in this repository yet.

This repository has the product shell and the Sprint 2 account journey: sign-up, sign-in, onboarding, and a saved profile. It does not calculate tax, import transactions, read documents, or call a model.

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

To exercise accounts, create a development Supabase project (separate from production), put its URL and anon key in `.env.local`, and apply `supabase/migrations` to that development project only. The service role key is not required for sign-in or profile edits. In the Supabase Auth settings, allow:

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
- Overview and settings that show the saved profile and empty financial figures
- Health check at `/api/health`
- Env parsing, Supabase browser, server, and admin client factories
- GitHub Actions checks for lint, types, tests, and build

## What is only scaffolded

Feature folders for finance, documents, taxes, social security, compliance, and the copilot export a planned status. They contain no workflows. A development Supabase project is linked and the Sprint 2 migration is recorded as applied there. The sign-up and sign-in round trip has not yet been exercised against it. Row level security is specified in SQL and covered by `supabase/tests/rls_checks.sql`, which needs a local Supabase database and has not been run.

## Environment

See `.env.example`. `SUPABASE_SERVICE_ROLE_KEY` and `OPENAI_API_KEY` are server-only. Never commit `.env.local`.

## Further reading

- `NEVIO_BRAND_GUIDELINES.md` — approved visual direction
- `docs/ARCHITECTURE.md` — product and technical blueprint
- `docs/DECISIONS.md` — choices made for this foundation, and decisions still open
- `docs/ROADMAP.md` — sprint sequence
- `AGENTS.md` — rules for coding agents
