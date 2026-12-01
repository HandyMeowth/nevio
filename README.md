# NEVIO

Financial, tax and administrative copilot for independent professionals and people with more than one source of income. A Stackedge product. The first jurisdiction to research is Spain. It is not active in this repository yet.

This repository is the Sprint 0 foundation: a runnable Next.js shell, documentation, environment validation, and prepared Supabase clients. It does not calculate tax, import transactions, read documents, or call a model.

## Requirements

- Node.js 20.9 or newer (developed on Node.js 24)
- npm

## Setup

```bash
npm install
cp .env.example .env.local
npm run dev
```

Open http://localhost:3000. The app starts with the Supabase variables empty. Do not put real financial documents or credentials in this preview. There is no account system yet.

## Scripts

| Script | Purpose |
| --- | --- |
| `npm run dev` | Local app |
| `npm run lint` | ESLint |
| `npm run typecheck` | TypeScript |
| `npm test` | Unit tests |
| `npm run build` | Production build |

## What is implemented

- English landing page at `/`
- Empty overview at `/overview`
- Settings at `/settings` that report configuration without showing secrets
- Sign-in notice at `/sign-in` (no session)
- Health check at `/api/health`
- Env parsing, Supabase browser, server, and admin client factories
- GitHub Actions checks for lint, types, tests, and build

## What is only scaffolded

Feature folders for finance, documents, taxes, social security, compliance, and the copilot export a planned status. They contain no workflows. `supabase/` has no migrations and no tables.

## Environment

See `.env.example`. `SUPABASE_SERVICE_ROLE_KEY` and `OPENAI_API_KEY` are server-only. Never commit `.env.local`.

## Further reading

- `NEVIO_BRAND_GUIDELINES.md` — approved visual direction
- `docs/ARCHITECTURE.md` — product and technical blueprint
- `docs/DECISIONS.md` — choices made for this foundation, and decisions still open
- `docs/ROADMAP.md` — sprint sequence
- `AGENTS.md` — rules for coding agents
