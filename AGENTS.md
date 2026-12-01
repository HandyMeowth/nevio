<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

# NEVIO agent rules

Read `docs/ARCHITECTURE.md` before changing product behavior. If that document conflicts with the code or with `docs/DECISIONS.md`, stop and explain the conflict. Do not silently pick a side.

## Scope

- The app is a single Next.js project at the repository root. Do not introduce `apps/web` or a monorepo unless a concrete extraction need exists.
- Build one sprint at a time. Leave the app runnable.
- Do not add dependencies, database tables, or integrations for features that are not being implemented.
- Tax, social-security, document extraction, Open Banking, filing, and the copilot are not implemented. Do not present them as live.
- Hide or disable unfinished modules. Do not add fake amounts, fake obligations, or sample financial records.

## Product rules

- The landing page `/` stays English. A saved locale must not override it. Use `effectiveLocale` in `lib/locale.ts`.
- Spain is the first jurisdiction to research. Do not apply Spanish rules to other countries, and do not claim a country is supported until its rules, sources, and tests exist.
- Tax and contribution math belongs in deterministic code with a rule version. A model may explain a result or call a tool. It must not invent rates, deadlines, eligibility, or legal conclusions.
- Keep confirmed facts, estimates, and unverified extractions distinct.
- A bank debit, a payslip deduction, and an authority allocation are different events.
- Require explicit confirmation before any consequential action. The product must not file a return or pay an authority automatically.
- Do not ask users to paste passwords, one-time codes, or bank login credentials.
- Follow `NEVIO_BRAND_GUIDELINES.md` for color, type, and the N symbol. No beaver reference render is in the repo. Do not generate a substitute animal.

## Engineering

- TypeScript strict mode. Validate inputs with Zod where a boundary accepts data.
- Monetary calculations, when they exist, must use decimal-safe arithmetic. Do not use JavaScript floating point as the authority.
- User-owned records need server-side authorization and row level security. Hiding a control is not authorization.
- The service role key and OpenAI key stay on the server. Do not log secrets or document contents.
- Do not commit `.env.local`, credentials, customer data, or real tax documents.
- `main` should stay deployable. Prefer small commits. Do not force-push shared branches.

## Current stack

Next.js App Router, React, TypeScript, Tailwind CSS, Zod, Supabase client libraries, Vitest. shadcn/ui is the intended component system and is not initialized. Sprint 2 forms use the brand-tuned controls in `components/ui`. Add the registry when a dialog or menu needs it.
