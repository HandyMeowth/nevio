# Security

NEVIO will hold financial, employment, and tax information. Sprint 2 can store a profile once a development database is configured. The controls below are the baseline.

## In place

- `.env.local` is gitignored. `.env.example` has empty values.
- Public Supabase settings are separate from the service role key and the OpenAI key.
- Admin and server clients import `server-only`.
- Client factories throw when configuration is missing or invalid.
- Status and health payloads contain booleans and states, not secret values.
- The preview sends `noindex`.
- The sign-in screen asks for an account email and password. It does not ask for a bank password, a portal password, or a one-time code.
- Profile, employment, and business activity tables enable row level security. Policies allow the authenticated owner only.
- Protected pages check the session on the server. A proxy redirect is only a first filter.

## Required before user data

- Private storage buckets and short-lived signed URLs, when documents exist.
- File type and size checks.
- Audit logging for sensitive changes.
- Rate limits on sensitive endpoints.
- Export and account deletion, as decided in D9. The policy exists. The features do not yet.
- Privacy notice, terms, subprocessors, and the rest of the GDPR workstream in `ARCHITECTURE.md`.

## Never store without a reviewed reason

National ID images, portal passwords, one-time codes, and bank login credentials. Do not ask users to paste those into chat.
