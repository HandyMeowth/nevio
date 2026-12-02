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
- Account deletion asks for the current password on a Supabase client that does not write cookies. A wrong password does not change the profile.
- The purge route accepts only `Authorization: Bearer <CRON_SECRET>`, compared in constant time. It is the only use of the admin client. That client reads `profiles.id` and `profiles.deletion_requested_at`, then deletes the auth user. Logs and the response contain counts only.

## Required before user data

- Documents are in a private storage bucket, one folder per user, enforced by storage policies. Files are served through the server after a session check, never by a public or signed link. Invoices and receipts are personal data: they are kept until the user deletes them or the account is erased.
- File type and size checks.
- Audit logging for sensitive changes.
- Rate limits on sensitive endpoints.
- Export and the 30-day deletion request exist (D9). Inactivity deletion after 24 months does not. It is deferred until launch preparation.
- Privacy notice, terms, subprocessors, and the rest of the GDPR workstream in `ARCHITECTURE.md`.

## Never store without a reviewed reason

National ID images, portal passwords, one-time codes, and bank login credentials. Do not ask users to paste those into chat.
