# NEVIO --- Sprint 2: User Foundation

**Document:** `NEVIO_SPRINT_2_USER_FOUNDATION.md`\
**Status:** Implementation brief for Cursor\
**Repository:** Existing Next.js 16 application at repository root\
**Previous milestone:** Foundation and brand foundation completed\
**Backend direction:** Supabase, with PostgreSQL portability and modular
domain boundaries.

## 1. Mission

Build the first real user journey for NEVIO:

A user can create an account, securely sign in, complete onboarding
describing their professional and tax situation, save that profile, and
arrive at a personalized dashboard.

First supported profile: a person living in Spain who is both a salaried
employee and an autónomo.

The model must remain extensible to other professional profiles and
European jurisdictions. This sprint does not implement tax calculations
or claim full support for other countries.

## 2. Read before coding

Read completely: - `NEVIO_ARCHITECTURE.md` -
`NEVIO_BRAND_GUIDELINES.md` - `docs/DECISIONS.md` - `docs/ROADMAP.md` -
`AGENTS.md` - `CLAUDE.md`, if present - `README.md`

Inspect the current repository, Git status, routes, Supabase clients,
environment validation, components, tokens, tests and build. Verify the
actual code rather than assuming this brief exactly matches it.

## 3. Constraints

-   Work in the existing Next.js app at repository root.
-   Do not create a second app or migrate to a monorepo.
-   Do not overwrite working features without justification.
-   Never expose Supabase service-role credentials to browser code.
-   Never commit `.env.local` or secrets.
-   Do not apply migrations to production.
-   No tax calculations, Open Banking, document extraction or AI copilot
    in this sprint.
-   Do not invent a mascot image. Keep the existing mascot empty state
    until approved assets are supplied.
-   Avoid unnecessary dependencies.
-   Keep the app runnable throughout.

If Supabase credentials are unavailable, implement code and migrations
safely, document missing configuration, and provide setup instructions.
Do not fabricate credentials or claim live authentication has been
tested.

## 4. Architecture decisions

### Backend

Use Supabase for PostgreSQL, Auth and RLS. Keep domain logic independent
of Supabase SDK types where practical. Put Supabase-specific access
behind a small data-access/service layer. SQL migrations are the source
of truth for schema changes.

### Environments

Use separate Supabase projects for development and production. Never
point local development migrations at production.

### Identity

Use Supabase Auth as the single identity provider unless the repository
contains an already-approved alternative. Do not introduce Clerk or
another auth provider in parallel. Use the authenticated Supabase user
ID as identity. Never store passwords in application tables.

### Jurisdiction

Use `ES` for Spain. Keep the model capable of additional jurisdiction
codes. Do not put Spanish tax rules into profile fields.

## 5. Deliverables

### A. Authentication

Implement: - Email/password sign-up and sign-in - Sign-out - Email
verification handling according to Supabase settings - Password reset
request and update flow - Session persistence and refresh - Protected
application routes - Appropriate redirects - Loading, success and error
states

Security: - Zod validation - Never log passwords, tokens or secrets -
Server-side session verification for protected pages/actions - Derive
identity from authenticated session, never browser-supplied user IDs -
Prevent open redirects

If email delivery is not configured, document the requirement. Do not
fake successful delivery.

### B. User profile

Create a one-to-one profile linked to `auth.users`.

Suggested fields: - `id` UUID matching `auth.users.id` -
`display_name` - `preferred_language` - `country_of_residence` -
`tax_jurisdiction` - `currency` - `timezone` -
`onboarding_completed_at` - `created_at` - `updated_at`

The user must explicitly select country and tax jurisdiction. Do not
infer tax residence from IP or browser locale.

### C. Employment records

Suggested fields: - `id` - `user_id` - `employer_name` optional -
`employment_type` - `start_date` optional - `end_date` optional -
`gross_annual_income` optional - `currency` - `is_current` -
`created_at` - `updated_at`

Do not require employer name or salary for onboarding.

### D. Business activities

Suggested fields: - `id` - `user_id` - `jurisdiction_code` -
`activity_type` - `business_name` optional - `activity_description`
optional - `registration_status` - `registration_start_date` optional -
`registration_end_date` optional - `vat_registered` nullable/unknown
allowed - `currency` - `is_current` - `created_at` - `updated_at`

Do not assume all Spanish autónomos have identical VAT or income-tax
obligations.

### E. Onboarding flow

Create a responsive multi-step flow:

1.  **Welcome:** explain what NEVIO manages and that estimates are not
    official filings or professional advice.
2.  **Country and jurisdiction:** country, tax jurisdiction, currency
    and editable timezone. Explicit user selection.
3.  **Professional situation:** salaried employee,
    self-employed/freelancer, business owner, other/configure later.
    Implement the first two; clearly label unsupported future states.
4.  **Employment:** optional employer, start date, gross annual income
    and currency.
5.  **Self-employment:** activity description, optional business name,
    registration status/date and VAT registration status (yes/no/not
    sure).
6.  **Review:** summary, edit navigation, explanation of data use and
    confirmation.
7.  **Completion:** persist profile and related records, set
    `onboarding_completed_at`, redirect to dashboard.

Support back/next, progress, conditional steps, per-step validation,
useful errors, mobile layout and save/resume if practical. Do not
collect ID/passport images, bank credentials or sensitive documents.

### F. Personalized dashboard

After onboarding show: - Greeting using display name -
Country/jurisdiction - Employment/self-employment status - Honest empty
financial overview - Next-step checklist - Supported profile/settings
links - Future modules marked "Coming soon" or "Later"

Never display invented amounts, transactions, estimates or due dates.

### G. Settings

Allow the user to view and edit: - Display name - Language - Country and
tax jurisdiction - Employment details - Business activity details

Validate and save securely.

## 6. Database and RLS

Create migrations for only: 1. `profiles` 2. `employment_records` 3.
`business_activities`

Requirements: - UUID keys - Foreign keys to `auth.users` - `created_at`,
`updated_at` - Indexes on `user_id` - Appropriate check constraints -
Explicit nullability - Consistent `updated_at` trigger if used -
Migrations committed to Git - No production-only manual schema edits

Enable RLS on every user-owned table. Use `auth.uid()` ownership checks.

Test that: - User A cannot read User B's rows - User A cannot update
User B's rows - User A cannot delete User B's rows - Anonymous users
cannot access protected rows

Do not assume RLS works merely because policies exist. Add executable
tests or a documented local verification procedure.

## 7. Routes

Adapt to existing conventions:

``` text
/
├── sign-in
├── sign-up
├── forgot-password
├── reset-password
├── onboarding
├── overview
├── settings
│   ├── profile
│   └── professional
└── brand
```

Protect routes server-side, not only with client redirects. Marketing
home remains public.

## 8. Suggested feature organization

Follow existing conventions where sound:

``` text
features/
├── auth/
│   ├── components/
│   ├── schemas/
│   └── services/
├── onboarding/
│   ├── components/
│   ├── schemas/
│   └── services/
├── profile/
│   ├── components/
│   ├── schemas/
│   └── services/
└── dashboard/
    ├── components/
    └── services/
```

Potential service boundaries: `authService`, `profileService`,
`employmentService`, `businessActivityService`, `onboardingService`.

Keep database queries out of large UI components. Share Zod schemas
between client and server where appropriate.

## 9. UX and design

Follow `NEVIO_BRAND_GUIDELINES.md` and existing tokens: - Violet, navy
and cream - Inter - Existing N symbol and logo components - Existing
mascot empty state until approved assets arrive - Existing 10px control
and 16px card radii - Honest empty states - Accessible labels, focus
states and validation - No horizontal overflow at 390px

## 10. Tests and quality gates

Test: - Valid/invalid profile data - Missing jurisdiction - Invalid
currency and dates - Optional income fields - Conditional onboarding
requirements - Employee-only profile - Self-employed-only profile -
Employee + self-employed profile - Own-profile access - Cross-user
read/update/delete denial - Anonymous access denial - Protected routes -
Sign-out/session behavior - Server-side validation

If live Supabase credentials are unavailable, distinguish local unit
tests from RLS integration tests that require a configured local
Supabase instance.

## 11. Environment and setup

Update `.env.example` with placeholder names only. Document Supabase
URL, publishable/anon key, any genuinely required server-only admin key,
and auth callback/redirect URLs.

Do not require a service-role key for normal user CRUD. Prefer the
authenticated user's session and RLS. Never print secret values.

## 12. Out of scope

Do not implement: - IRPF/IVA calculations - Modelo 130/303/100 logic -
RETA contribution calculations - Tarifa plana eligibility -
Pluriactividad reimbursement calculations - Open Banking or CSV
transaction import - Document upload/OCR - AI copilot - Automatic filing
or payments - Stripe billing - European tax packs beyond Spain profile
extensibility

## 13. Definition of done

Sprint 2 is complete when: 1. User can sign up and sign in with
configured Supabase. 2. Email verification and password reset behavior
is implemented and documented. 3. Protected routes are checked
server-side. 4. User completes onboarding. 5. Profile, employment and
business data persist in PostgreSQL. 6. RLS prevents cross-user access.
7. Dashboard reflects saved profile and honest empty financial states.
8. User can edit profile and professional details. 9. Mobile onboarding
works without horizontal overflow. 10. Lint, type checking, tests and
production build pass. 11. Migrations and documentation are committed.
12. No secrets or real personal financial data are committed.

## 14. Cursor execution protocol

Before coding: 1. Inspect repository and Git status. 2. Confirm branch
and latest commit. 3. Read required project documents. 4. Check whether
Supabase development credentials exist without displaying values. 5.
Present a short implementation plan and blockers. 6. Show proposed
migrations and RLS policies. 7. Wait for approval before applying
migrations to any remote database.

During implementation: - Work in small, reviewable steps. - Keep app
runnable. - Run targeted tests. - Do not silently change architecture. -
Do not add unrelated dependencies. - Never use production credentials
for development.

At completion report routes, components, migrations, RLS policies,
tested auth flows, onboarding flows, tests/build results, required
environment configuration and unresolved blockers.

**NEVIO --- Your financial life, under control.**
