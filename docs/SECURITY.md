# Security

NEVIO will hold financial, employment, and tax information. This foundation has no user records yet. The controls below are the baseline for the next sprints.

## In place

- `.env.local` is gitignored. `.env.example` has empty values.
- Public Supabase settings are separate from the service role key and the OpenAI key.
- Admin and server clients import `server-only`.
- Client factories throw when configuration is missing or invalid.
- Status and health payloads contain booleans and states, not secret values.
- The preview sends `noindex`.
- The sign-in screen has no credential fields.

## Required before user data

- Row level security and cross-user tests on every user-owned table.
- Server-side authorization on sensitive operations.
- Private storage buckets and short-lived signed URLs.
- File type and size checks.
- Audit logging for sensitive changes.
- Rate limits on sensitive endpoints.
- A retention and deletion policy.
- Privacy notice, terms, subprocessors, and the rest of the GDPR workstream in `ARCHITECTURE.md`.

## Never store without a reviewed reason

National ID images, portal passwords, one-time codes, and bank login credentials. Do not ask users to paste those into chat.
