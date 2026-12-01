# NEVIO --- Architecture & Technical Blueprint

**Document:** `NEVIO_ARCHITECTURE.md`\
**Version:** 1.0\
**Status:** Initial architecture proposal --- validate against the
repository before implementation\
**Product:** NEVIO, a Stackedge product\
**Initial market:** Spain\
**Long-term market:** Europe\
**Brand direction:** Premium, approachable fintech/SaaS; violet
identity; friendly beaver mascot

------------------------------------------------------------------------

## 1. Purpose of this document

This document defines the proposed product and technical architecture
for NEVIO. It is intended to be the primary implementation brief for
Cursor and other coding agents.

It covers:

-   Product vision and scope
-   System architecture
-   Frontend and backend organization
-   Database domains and initial data model
-   Financial, tax, social-security and document workflows
-   AI architecture and guardrails
-   Jurisdiction strategy for European expansion
-   Security, privacy and compliance principles
-   Testing, deployment and engineering workflow
-   MVP sequencing and acceptance criteria

This is an architecture blueprint, not permission to implement every
module immediately. Build incrementally, keep the application runnable,
and avoid speculative infrastructure.

### Important implementation rule

Before making changes, inspect the actual repository and report its
current state. Do not assume the repository is empty, do not overwrite
existing work, and do not create a second application if one already
exists.

If a technical choice in this document conflicts with the existing
repository or a documented project decision, explain the conflict and
propose the smallest safe change before proceeding.

------------------------------------------------------------------------

## 2. Product vision

NEVIO is a financial, tax and administrative copilot for independent
professionals and people with multiple sources of income.

It should help users answer five questions:

1.  What is my real financial situation?
2.  How much have I earned and spent?
3.  What taxes and social contributions should I anticipate?
4.  What do I need to do, and by when?
5.  What is the next sensible action?

NEVIO should bring together:

-   Personal and professional financial overview
-   Income and expense tracking
-   Bank transactions
-   Invoices and supporting documents
-   Tax estimates and obligations
-   Social-security contributions and obligations
-   Deadlines and reminders
-   Financial forecasts
-   Contextual AI explanations and assistance

### 2.1 Initial target audience

The first product experience should work particularly well for someone
who:

-   Is employed under a salaried contract
-   Also operates as a self-employed professional
-   Has business expenses and potentially business income
-   Needs to understand personal and professional cash flow
-   Needs to follow tax and social-security obligations
-   Receives official notices and needs help understanding them

The product must also support full-time freelancers and autónomos
without requiring a salaried job.

### 2.2 Geographic strategy

-   Build the first functional jurisdiction pack for Spain.
-   Design the architecture so that additional European jurisdictions
    can be added independently.
-   Do not apply Spanish rules to users in other countries.
-   Do not claim that a country is supported until its rules, workflows,
    sources and tests have been implemented and reviewed.

### 2.3 Product principles

-   Clarity over feature volume.
-   Explain numbers and their origin.
-   Distinguish confirmed facts from estimates.
-   Keep the user in control of consequential actions.
-   Make manual import useful before adding external integrations.
-   Never let an LLM invent tax rates, deadlines, eligibility or legal
    conclusions.
-   Security and privacy are foundational, not later enhancements.

------------------------------------------------------------------------

## 3. Product modules

The product is organized into eight domains. The MVP should implement
only the subset specified in Section 15.

### 3.1 Dashboard

A consolidated view of the user's financial and administrative
situation.

Potential elements:

-   Income for selected period
-   Expenses for selected period
-   Net cash flow
-   Estimated tax reserve
-   Social contributions
-   Upcoming obligations
-   Recent transactions
-   Recent documents
-   Alerts requiring attention
-   AI-generated period summary

The dashboard must label the period and distinguish actual values from
estimates.

### 3.2 Financial intelligence

Responsibilities:

-   Import bank transactions from CSV initially
-   Normalize transactions from different providers
-   Categorize income and expenses
-   Support user corrections
-   Detect likely duplicates
-   Identify recurring transactions
-   Distinguish internal transfers from income and expenses
-   Associate transactions with invoices and documents
-   Produce cash-flow summaries and forecasts

Open Banking should be added only after the manual-import workflow is
reliable and provider terms, consent and regulatory responsibilities
have been assessed.

### 3.3 Tax intelligence

Responsibilities:

-   Store the user's tax profile and relevant registrations
-   Determine which obligations may apply
-   Calculate estimates using deterministic, versioned rules
-   Show assumptions and source references
-   Track declaration periods and payment status
-   Explain tax concepts in plain language
-   Provide scenario comparisons

For Spain, investigate and implement relevant obligations only after
confirming applicability by taxpayer profile. Examples may include
Modelo 100, 130, 303 and 390, but NEVIO must not assume every user needs
every form.

### 3.4 Social-security intelligence

Responsibilities:

-   Track self-employment registration details
-   Track RETA contribution information
-   Track reduced-contribution or tarifa plana status where applicable
-   Track contribution periods and payment status
-   Record debts, surcharges, interest and enforcement notices
-   Support pluriactividad-related information
-   Distinguish amounts assessed, amounts debited, amounts transferred
    and amounts allocated to a debt

Never infer that a bank debit or a payslip deduction proves that a
public authority has received and allocated a payment.

### 3.5 Document intelligence

Supported document types may include:

-   Invoices
-   Receipts
-   Bank statements
-   Payslips
-   Tax notices
-   Social-security notices
-   Contracts
-   Tax returns
-   Proofs of payment

Responsibilities:

-   Secure upload
-   File validation
-   OCR or document text extraction
-   Document classification
-   Structured field extraction
-   User review and correction
-   Deadline and amount detection
-   Linking to transactions, obligations and payments
-   Duplicate detection
-   Search and retrieval

Extracted data must remain marked as unverified until accepted or
otherwise validated.

### 3.6 Tax optimizer

Potential capabilities:

-   Estimate tax impact of income and expenses
-   Identify potentially deductible expenses for review
-   Forecast tax reserves
-   Compare scenarios
-   Model employment plus self-employment
-   Model continuation versus closure of an activity
-   Explain assumptions and uncertainty

Do not present a potential deduction as guaranteed eligibility. Do not
give a definitive recommendation when required facts are missing.

### 3.7 Compliance calendar

Responsibilities:

-   Maintain obligations by jurisdiction, taxpayer profile and period
-   Show due dates and status
-   Send configurable reminders
-   Link an obligation to supporting documents and payments
-   Record completion evidence
-   Preserve an audit history of status changes

### 3.8 NEVIO AI copilot

The assistant should answer questions using the user's authorized data
and approved knowledge sources.

Example questions:

-   How much did I earn this quarter?
-   Which expenses have not been categorized?
-   What payments are still unconfirmed?
-   What are my next obligations?
-   Why does this notice mention a surcharge?
-   How much should I provision for estimated taxes?

The assistant must not fabricate missing data or silently turn estimates
into facts.

------------------------------------------------------------------------

## 4. High-level system architecture

Use a modular monolith initially. Do not introduce microservices until a
measured scaling or operational need justifies them.

``` text
Browser
  |
  v
Next.js application
  |
  +-- Presentation layer
  |     +-- App shell and navigation
  |     +-- Dashboard and feature screens
  |     +-- Forms, tables, charts and dialogs
  |
  +-- Application/API layer
  |     +-- Authentication and authorization
  |     +-- Input validation
  |     +-- Use cases / application services
  |     +-- Background task orchestration
  |
  +-- Domain layer
  |     +-- Financial domain
  |     +-- Documents domain
  |     +-- Tax domain
  |     +-- Social-security domain
  |     +-- Compliance domain
  |     +-- Jurisdiction rules
  |     +-- AI orchestration
  |
  +-- Infrastructure layer
        +-- Supabase PostgreSQL
        +-- Supabase Storage
        +-- Supabase Auth
        +-- OpenAI API
        +-- Email provider
        +-- Banking provider (later)
        +-- Official data sources (where supported)
```

### 4.1 Architecture style

-   Modular monolith
-   Clear domain boundaries
-   Server-side authorization
-   Deterministic business logic
-   Explicit integration adapters
-   Versioned database migrations
-   Background processing for slow or retryable tasks
-   Audit logging for sensitive changes

### 4.2 Proposed technology stack

Use stable versions compatible with the repository and deployment
environment.

**Frontend** - Next.js App Router - React - TypeScript with strict
mode - Tailwind CSS - shadcn/ui - Lucide icons - Recharts for data
visualization

**Forms and validation** - React Hook Form - Zod

**Backend and persistence** - Supabase PostgreSQL - Supabase Auth -
Supabase Storage - Supabase server/client SDKs - SQL migrations - Row
Level Security

**AI** - OpenAI API - Structured Outputs where suitable - Tool/function
calling - Embeddings and pgvector only when a real retrieval use case
exists

**Operations** - GitHub - Vercel - Resend or another approved
transactional email provider - Sentry or equivalent monitoring, subject
to project needs

Do not add all dependencies at once. Add them when the relevant feature
is implemented.

### 4.3 Authentication decision

Use one identity system. Prefer Supabase Auth if the repository has no
established authentication provider and Supabase is the primary backend.

Do not run Clerk and Supabase Auth in parallel without a clear,
documented reason. If another provider is selected, document how its
user identifiers map to database ownership and how server-side
authorization is enforced.

------------------------------------------------------------------------

## 5. Repository structure

A monorepo layout is a possible target, but keep the first
implementation simple. A single Next.js application with well-separated
feature modules is acceptable for the MVP. Extract shared packages only
when there is a concrete need.

### Recommended initial structure

``` text
nevio/
├── apps/
│   └── web/
│       ├── app/
│       │   ├── (marketing)/
│       │   ├── (auth)/
│       │   ├── (app)/
│       │   ├── api/
│       │   ├── layout.tsx
│       │   └── globals.css
│       ├── components/
│       │   ├── ui/
│       │   ├── layout/
│       │   └── shared/
│       ├── features/
│       │   ├── dashboard/
│       │   ├── profile/
│       │   ├── finance/
│       │   ├── documents/
│       │   ├── taxes/
│       │   ├── social-security/
│       │   ├── compliance/
│       │   └── copilot/
│       ├── lib/
│       │   ├── auth/
│       │   ├── supabase/
│       │   ├── env/
│       │   └── utils/
│       └── public/
│           └── brand/
├── packages/                 # Add only when extraction is justified
│   ├── domain/
│   ├── tax-engine/
│   ├── financial-engine/
│   └── jurisdiction-engine/
├── supabase/
│   ├── migrations/
│   ├── functions/
│   └── seed/
├── docs/
│   ├── PRODUCT.md
│   ├── ARCHITECTURE.md
│   ├── DATABASE_SCHEMA.md
│   ├── TAX_ENGINE.md
│   ├── AI_ARCHITECTURE.md
│   ├── SECURITY.md
│   └── ROADMAP.md
├── .env.example
├── .gitignore
├── AGENTS.md
├── CLAUDE.md
├── README.md
└── package.json
```

If the repository starts as a single Next.js app at its root, do not
move it into `apps/web` solely to match this diagram. Choose the
simplest structure that supports the roadmap.

### Feature folder convention

A feature should group its own UI, validation, types and data-access
logic where practical.

``` text
features/finance/
├── components/
├── hooks/
├── schemas/
├── services/
├── types/
└── index.ts
```

Avoid giant generic `utils` or `services` folders containing unrelated
business logic.

------------------------------------------------------------------------

## 6. Frontend architecture and UX

### 6.1 Main application navigation

Proposed navigation:

-   Overview
-   Activity
-   Transactions
-   Documents
-   Taxes
-   Social Security
-   Calendar
-   NEVIO AI
-   Settings

Hide or disable modules that are not implemented. Do not display fake
functionality as if it were live.

### 6.2 Design principles

Brand direction:

-   Violet as primary brand color
-   Midnight navy for structure and trust
-   Warm off-white backgrounds
-   White surfaces
-   Sage green for positive states
-   Accessible contrast
-   Rounded but restrained components
-   Clear typography and generous spacing

The beaver mascot is the NEVIO character. Use the approved asset files
when available; do not generate a replacement animal or use arbitrary
stock mascots.

The mascot may appear in: - Onboarding - Empty states - Helpful
explanations - Loading or success moments, used sparingly - Marketing
and product illustrations

Avoid putting the mascot on every screen.

### 6.3 UI states

Every data-driven screen must account for:

-   Loading
-   Empty
-   Success
-   Validation error
-   Permission error
-   Network/server error
-   Partial or unverified data
-   Stale data, where relevant

### 6.4 Accessibility and responsiveness

-   Keyboard navigable controls
-   Visible focus states
-   Semantic HTML
-   Accessible form labels and errors
-   Sufficient color contrast
-   Responsive desktop, tablet and mobile layouts

------------------------------------------------------------------------

## 7. Data architecture

Use PostgreSQL as the source of truth for application data.

### 7.1 Data ownership

Every user-owned record must have a clear ownership path. For a
single-user-per-account MVP, `user_id` can be used on user-owned tables.
If organizations and shared workspaces are introduced, add an explicit
workspace/tenant model rather than relying on informal conventions.

Do not assume that hiding a UI element is authorization. Enforce access
on the server and through RLS.

### 7.2 Proposed data domains and entities

The following is a conceptual model, not a requirement to create every
table in the first migration.

**Identity and profile** - `profiles` - `user_preferences` -
`user_consents` - `employment_records` - `business_activities` -
`tax_residencies`

**Jurisdictions and rules** - `jurisdictions` - `tax_registrations` -
`rule_sets` - `rule_versions` - `official_sources`

**Finance** - `bank_connections` - `bank_accounts` - `transactions` -
`transaction_categories` - `recurring_transactions`

**Documents** - `documents` - `document_extractions` - `invoices` -
`expenses` - `document_links`

**Tax** - `tax_obligations` - `tax_calculations` - `tax_payments`

**Social security** - `social_security_records` -
`social_contributions` - `social_payments` - `debts` -
`enforcement_events`

**Compliance and communication** - `calendar_events` - `alerts` -
`notifications`

**AI and audit** - `conversations` - `messages` - `ai_tool_runs` -
`audit_logs`

### 7.3 Data modeling rules

-   Use UUID primary keys unless there is a documented reason not to.
-   Store timestamps in UTC; store jurisdictional due dates and local
    tax periods with explicit timezone/date semantics.
-   Use `numeric`/decimal-safe representations for monetary values. Do
    not use JavaScript floating-point arithmetic for authoritative
    financial calculations.
-   Store currency as an ISO currency code.
-   Keep original imported values alongside normalized values where
    reconciliation requires it.
-   Track source, import batch and verification status.
-   Use explicit status enums or constrained values with migration
    discipline.
-   Add `created_at` and `updated_at` consistently.
-   Use soft deletion only where there is a clear recovery/audit
    requirement; otherwise define retention and deletion policies
    explicitly.
-   Avoid duplicating derived totals when they can be reliably
    calculated; if materialized, record calculation time and rule
    version.

### 7.4 Transaction provenance

For each imported transaction, preserve enough metadata to trace it:

-   Source provider or import
-   External transaction identifier when supplied
-   Original description
-   Normalized description
-   Booking date and value date when available
-   Amount and currency
-   Account reference
-   Categorization status
-   User confirmation/correction
-   Import batch
-   Duplicate/reconciliation status

### 7.5 Payment state model

Do not represent every payment with a single boolean.

Where relevant, distinguish:

-   Expected
-   Initiated
-   Debited by bank
-   Transferred/settled
-   Received by authority (only with evidence)
-   Allocated to obligation or debt (only with evidence)
-   Failed
-   Reversed
-   Disputed
-   Unknown

A payslip deduction, bank debit, payment receipt and authority
allocation are different events.

------------------------------------------------------------------------

## 8. Financial engine

Financial calculations must be deterministic and testable.

Responsibilities:

-   Normalize monetary values
-   Aggregate income and expenses
-   Distinguish personal and business flows
-   Exclude internal transfers from income/expense totals
-   Detect duplicate imports
-   Reconcile transactions with invoices and payments
-   Produce cash-flow summaries
-   Forecast cash flow using explicit assumptions

### 8.1 Important distinctions

Keep separate concepts for:

-   Revenue/income
-   Cash received
-   Invoiced amount
-   Expense incurred
-   Cash paid
-   Taxable base
-   Tax amount
-   Social contribution
-   Transfer between own accounts
-   Refund
-   Reimbursement
-   Loan or financing proceeds

Do not treat bank balance movement as equivalent to taxable income or
deductible expense.

### 8.2 Testing

Create fixtures for: - Positive and negative amounts - Multiple
currencies - Duplicate imports - Internal transfers - Refunds - Partial
payments - Missing dates - Reversed transactions - Rounding boundaries

------------------------------------------------------------------------

## 9. Tax engine and jurisdiction design

### 9.1 Non-negotiable rule

Tax calculations must be implemented in deterministic code, not
generated directly by an LLM.

The AI may explain a result, collect missing information, or call a
calculation tool. It must not invent or silently alter the calculation.

### 9.2 Jurisdiction adapter

Use a jurisdiction-specific boundary.

Conceptual interface:

``` ts
interface JurisdictionPack {
  jurisdictionCode: string;
  getApplicableObligations(profile: TaxpayerProfile, period: TaxPeriod): Obligation[];
  calculate(input: TaxCalculationInput): TaxCalculationResult;
  getCalendar(profile: TaxpayerProfile, year: number): CalendarEvent[];
  getSources(): OfficialSourceReference[];
}
```

The exact interface should evolve with real requirements; do not create
a large abstract framework before the first Spain use case exists.

### 9.3 Rule metadata

Every implemented rule should include:

-   Jurisdiction
-   Tax or contribution type
-   Rule identifier
-   Effective start date
-   Effective end date, if known
-   Tax period
-   Official source reference
-   Retrieval/review date
-   Rule version
-   Assumptions
-   Tests
-   Reviewer/status

Possible statuses: - Draft - Reviewed - Active - Superseded - Deprecated

Never silently update a historical calculation when rules change.
Preserve the rule version used for the original result.

### 9.4 Spain first

Build and validate the first Spain workflows against official sources
and the user's actual taxpayer profile.

Potential areas to investigate: - IRPF - IVA - Modelo 100 - Modelo 130 -
Modelo 303 - Modelo 390 - RETA contributions - Reduced contribution
periods - Pluriactividad - Regularizations - Debts, surcharges and
enforcement notices

Do not assume all items apply to every user. Applicability depends on
profile, activity, tax regime, income and other facts.

### 9.5 Output requirements

Every tax result should expose:

-   Result amount
-   Currency
-   Period
-   Jurisdiction
-   Calculation timestamp
-   Rule version
-   Inputs used
-   Assumptions
-   Missing information
-   Source references
-   Whether it is an estimate or a confirmed official amount

------------------------------------------------------------------------

## 10. Social-security domain

Social-security records must not be mixed into ordinary tax calculations
without an explicit relationship.

Track separately:

-   Registration status
-   Effective dates
-   Contribution regime
-   Contribution base where relevant
-   Expected contribution
-   Actual bank debit
-   Payment evidence
-   Authority notice
-   Debt principal
-   Surcharge
-   Interest
-   Enforcement event
-   Allocation evidence
-   Dispute status

For Spain, model RETA and pluriactividad as Spain-specific concepts in
the jurisdiction pack, not universal European fields.

Do not infer that a garnishment amount equals a particular missed
monthly contribution merely because the numbers appear similar.

------------------------------------------------------------------------

## 11. Document intelligence architecture

### 11.1 Processing pipeline

``` text
User uploads file
  -> Validate type, size and malware/security policy
  -> Store in private object storage
  -> Create document record
  -> Extract text/OCR
  -> Classify document
  -> Extract structured fields
  -> Validate schema
  -> Mark extraction as unverified
  -> User reviews and confirms/corrects
  -> Link to transactions, obligations or payments
  -> Make searchable under access controls
```

### 11.2 Extraction output

Use a typed schema with fields such as:

-   Document type
-   Issuer
-   Recipient
-   Issue date
-   Due date
-   Tax period
-   Reference number
-   Principal
-   Surcharge
-   Interest
-   Total
-   Currency
-   Payment status evidence
-   Confidence per field
-   Page or text evidence

Only include fields that make sense for the document type.

### 11.3 Security

-   Private buckets only
-   Short-lived signed URLs
-   Server-side access checks
-   File size/type validation
-   No public document URLs
-   Avoid logging full document contents
-   Retention and deletion controls
-   Explicit consent for AI processing where required

------------------------------------------------------------------------

## 12. AI architecture

### 12.1 Role of AI

AI is an orchestration, interpretation and explanation layer. It is not
the authoritative source of financial or legal calculations.

Suitable tasks: - Explain financial summaries - Classify documents -
Extract structured document data - Suggest transaction categories -
Summarize official notices - Retrieve relevant rule/source passages -
Ask follow-up questions - Call deterministic tools - Draft reminders or
checklists

### 12.2 Tool-based design

Expose narrow, typed tools such as:

-   `get_financial_summary`
-   `list_uncategorized_transactions`
-   `get_upcoming_obligations`
-   `get_document_summary`
-   `calculate_tax_estimate`
-   `get_social_contribution_status`

Each tool must: - Authenticate the user - Enforce ownership and
permissions - Validate input - Return structured data - Avoid broad
unrestricted SQL access - Log relevant execution metadata

The model must not receive database credentials or unrestricted database
access.

### 12.3 RAG

Only introduce vector search when the content corpus and retrieval use
case justify it.

Potential sources: - Official tax guidance - Official social-security
guidance - User-uploaded documents - Approved internal explanations

Each retrieved item should retain: - Source identifier - Jurisdiction -
Publication/update date when available - Effective period where
relevant - URL or document reference - Relevant excerpt

Do not mix unofficial advice with official rules without labeling the
difference.

### 12.4 AI answer format

For tax/social-security questions, aim to structure responses around:

1.  Short answer
2.  What is known from the user's data
3.  Calculation or rule used
4.  Assumptions and missing information
5.  Source references
6.  Suggested next step

If evidence is insufficient, say so and ask for the missing information.

### 12.5 Human confirmation

Require explicit user confirmation before any consequential external
action, including:

-   Submitting a declaration
-   Making a payment
-   Changing a registration
-   Sending a legal or official communication
-   Deleting important financial records

The MVP should not perform automatic tax filings or payments.

------------------------------------------------------------------------

## 13. Integrations

### 13.1 Banking

Start with CSV import.

Later, evaluate Open Banking providers such as Tink, GoCardless Bank
Account Data or Salt Edge. Assess:

-   Country coverage
-   Account coverage
-   Consent model
-   Data refresh frequency
-   Pricing
-   Contractual and regulatory obligations
-   Data retention and deletion
-   Production approval requirements

Do not promise a connection until the provider is contracted, configured
and tested.

### 13.2 Official Spanish services

Investigate official AEAT and TGSS services and their actual
authentication/authorization models.

Do not assume that a general public API exists for retrieving all
personal tax, RETA, debt and notification information.

If direct integration is unavailable or not appropriate, support: -
Manual PDF upload - CSV import where supported - User-entered
information - Secure links to official portals - Document-based tracking

### 13.3 Email and notifications

Use an email provider for: - Verification - Password/account messages -
Reminders - Important alerts

Notifications must be configurable. Avoid sending sensitive document
contents or full financial details by email.

### 13.4 Payments and subscriptions

Stripe may be used for NEVIO subscription billing. Keep subscription
billing separate from user tax payments and public-authority payments.

------------------------------------------------------------------------

## 14. Security, privacy and GDPR

NEVIO handles highly sensitive financial, employment and tax
information.

### 14.1 Core controls

-   RLS on all user-owned tables
-   Server-side authorization on sensitive operations
-   No service-role key in browser code
-   Secrets only in environment variables or secret management
-   HTTPS
-   Private storage buckets
-   Signed URLs with short expiry
-   Input validation
-   Rate limiting on sensitive endpoints
-   Audit logging
-   Backups and recovery plan
-   Dependency and vulnerability monitoring
-   Secure error handling
-   Data minimization

### 14.2 RLS

For every table, document: - Who owns the row - Who can read it - Who
can create it - Who can update it - Who can delete it - Whether an
admin/system process needs access

Write tests for cross-user access attempts.

### 14.3 GDPR workstream

Before public launch, determine and document: - Controller and processor
roles - Lawful bases for each processing purpose - Privacy notice -
Terms of service - Data processing agreements - Data subject request
process - Data export - Deletion and retention policy - Subprocessor
list - International transfer assessment, if applicable - Breach
response process - Whether a DPIA is required

Do not assume that user consent alone solves every GDPR requirement.

### 14.4 Sensitive data

Do not store national ID/passport images, credentials or official portal
passwords unless there is a compelling, reviewed need. Never ask users
to paste passwords, one-time codes or bank login credentials into the AI
chat.

------------------------------------------------------------------------

## 15. MVP scope and delivery sequence

Build the MVP around one valuable user journey:

**A Spanish user who is both employed and self-employed can understand
their financial position, import transactions and documents, see
carefully qualified tax/social-security estimates, and know what needs
attention next.**

### MVP must-have

1.  Authentication and account profile
2.  Employment and self-employment profile
3.  Spain jurisdiction selection
4.  Financial dashboard
5.  CSV transaction import
6.  Transaction categorization and correction
7.  Document upload and extraction
8.  Document review and confirmation
9.  Initial Spain tax/social-security tracking
10. Obligation calendar
11. AI copilot with controlled tools
12. Audit trail and privacy controls

### Not in MVP

-   Automatic tax filing
-   Automatic authority payments
-   Automatic deregistration or registration changes
-   Full European tax coverage
-   Full accounting ledger
-   Payroll processing
-   Complex multi-company consolidation
-   Investment advice or portfolio management
-   Unverified direct AEAT/TGSS API integrations

### Suggested sprint sequence

**Sprint 0 --- Repository and product foundation** - Inspect repository
and Git state - Confirm framework and package manager - Create app
shell - Configure lint, type checking and build - Establish environment
validation - Create project documentation - Add CI checks

**Sprint 1 --- Brand and core UX** - Add approved logo and mascot
assets - Implement color tokens and typography - Build navigation and
responsive shell - Build dashboard layout with clearly labeled
demo/empty states - Implement onboarding UI

**Sprint 2 --- Identity and profile** - Configure authentication -
Create profile schema and migrations - Implement user profile and
employment/activity records - Add RLS and authorization tests

**Sprint 3 --- Financial foundations** - Create bank account and
transaction schema - Build CSV import and mapping - Normalize
transactions - Categorize and allow corrections - Build first real
dashboard aggregates

**Sprint 4 --- Documents** - Private storage - Upload and metadata -
Extraction pipeline - Review/correction UI - Document-to-transaction
linking

**Sprint 5 --- Spain tax/social foundation** - Confirm initial supported
taxpayer profiles - Research official sources - Implement only verified
rules - Add versioned rule metadata - Implement tests and calculation
explanations - Add obligation tracking

**Sprint 6 --- AI copilot** - Controlled tool layer - User-context
retrieval - Document summaries - Financial summaries - Tax/social
explanations with sources - Safety and hallucination tests

**Sprint 7 --- Compliance and beta** - Calendar and reminders - Audit
and privacy review - End-to-end tests - Monitoring and backup review -
Private beta onboarding

The schedule should be revised after repository setup and the first
technical spike. Do not promise a fixed launch date before dependencies
and legal requirements are understood.

------------------------------------------------------------------------

## 16. Testing strategy

### 16.1 Required test layers

-   Unit tests for domain logic
-   Unit tests for financial calculations
-   Unit tests for tax rules
-   Schema validation tests
-   Integration tests for database access
-   RLS isolation tests
-   API authorization tests
-   Document extraction schema tests
-   AI tool permission tests
-   End-to-end tests for core journeys

### 16.2 Critical test scenarios

-   User A cannot read User B's transactions or documents
-   Duplicate CSV import does not double-count transactions
-   Internal transfers do not inflate income
-   A refund is not treated as ordinary revenue without correct
    classification
-   Unverified OCR data is not treated as confirmed
-   An estimate is clearly labeled as an estimate
-   A historical tax calculation retains its original rule version
-   A payment deduction is not treated as authority receipt without
    evidence
-   Missing profile data prevents unsupported tax conclusions
-   AI tools cannot access records outside the authenticated user's
    scope

### 16.3 Definition of done

A feature is not done until:

-   It works in the UI
-   Inputs are validated
-   Authorization is enforced
-   Loading, empty and error states exist
-   Relevant tests pass
-   Type checking and linting pass
-   Documentation is updated
-   No secrets or personal data are committed
-   The feature is usable on mobile and desktop where relevant

------------------------------------------------------------------------

## 17. Environments and deployment

Recommended environments:

-   Local development
-   Preview deployments
-   Production

Use separate Supabase projects or appropriately isolated environments
for development and production.

Environment variables should be documented in `.env.example`, with
placeholder values only.

Typical variables may include: - `NEXT_PUBLIC_SUPABASE_URL` -
`NEXT_PUBLIC_SUPABASE_ANON_KEY` (or current publishable key
convention) - `SUPABASE_SERVICE_ROLE_KEY` (server only; only if
required) - `OPENAI_API_KEY` (server only) - Email provider
credentials - Stripe keys when billing is implemented - Banking provider
credentials when banking integration is implemented

Never commit `.env` files or real credentials.

Before production: - Verify build - Run migrations through a controlled
process - Verify RLS - Configure domain and HTTPS - Configure
monitoring - Verify backups and recovery - Review privacy and legal
materials

------------------------------------------------------------------------

## 18. Git and coding-agent workflow

### 18.1 Git principles

-   `main` should remain deployable.
-   Use feature branches.
-   Make small, focused commits.
-   Review diffs before merging.
-   Do not force-push shared branches.
-   Never commit secrets, customer data or real tax documents.

### 18.2 Agent responsibilities

**Cursor** - Primary interactive coding environment - UI
implementation - Small and medium feature work - Debugging and
refactoring

**Claude Code/Cowork** - Repository analysis - Multi-file
implementation - Larger refactoring - Test generation and architecture
review

**Product/architecture review** - Validate requirements and scope -
Review architecture decisions - Review tax-domain assumptions - Review
security-sensitive changes

Avoid having multiple agents edit the same files or branch at the same
time. Give each task a clear scope and ask the agent to report changed
files, tests and unresolved questions.

### 18.3 Agent instructions

Maintain: - `AGENTS.md` for general coding-agent rules - `CLAUDE.md` for
Claude-specific workflow if needed - `README.md` for developer setup -
This architecture document as a high-level reference

If instructions conflict, stop and ask for clarification rather than
silently choosing.

------------------------------------------------------------------------

## 19. Open decisions

These decisions must be confirmed rather than guessed:

1.  Is the initial repository a single Next.js app or a monorepo?
2.  Which authentication provider is already selected?
3.  Which Supabase project/environment strategy will be used?
4.  Which exact Spain taxpayer profile is the first supported case?
5.  Which tax calculations are in scope for the first release?
6.  Which document extraction provider/model will be used?
7.  Which Open Banking provider is commercially and legally suitable?
8.  Which official sources will be used to validate Spain rules?
9.  What are the retention and deletion requirements?
10. What is the initial subscription and billing scope?

Use the simplest viable answer for MVP. Record decisions in
`docs/DECISIONS.md`.

------------------------------------------------------------------------

## 20. First instruction to Cursor

Before implementation:

1.  Inspect the repository and report the current structure, Git status,
    framework, package manager and existing files.
2.  Identify whether the repository is empty or already initialized.
3.  Propose the smallest implementation plan for Sprint 0.
4.  Identify any conflicts between this document and the repository.
5.  Do not create a monorepo or move files unless justified.
6.  Do not add all dependencies or create all database tables at once.
7.  Do not implement tax calculations or external integrations in the
    foundation sprint.
8.  Wait for approval before any destructive operation or major
    architecture decision.

After approval, implement Sprint 0 only, keep the app runnable, and
report: - Files created or modified - Commands executed - Tests and
build results - Environment variables needed - What is implemented
versus merely scaffolded - Decisions that still need approval

------------------------------------------------------------------------

## 21. Definition of the first milestone

The first milestone is complete when:

-   The local app starts reliably.
-   The production build passes.
-   The repository has clear documentation and coding-agent
    instructions.
-   The initial visual shell reflects the NEVIO brand direction.
-   Environment variables are validated safely.
-   Supabase integration is prepared without exposing secrets.
-   No unsupported tax or banking integration is claimed.
-   Git history contains a clean, reviewable initial foundation.

**Build a trustworthy financial copilot, not a collection of
disconnected features.**

**NEVIO --- Your financial life, under control.**
