# Decisions

Sprint 0 recorded these choices. Open items must be confirmed before the related feature is built.

## Accepted

### D1. Single Next.js app at the repository root

The NEVIO folder was empty, so there was no existing app to preserve. The blueprint allows a single application and says not to create a monorepo only to match the `apps/web` diagram.

### D11. npm

No package manager was present. npm matches the local Node.js 24 install. Next.js 16.4, React 19, TypeScript strict, and Tailwind CSS 4 came from `create-next-app`.

### D12. Typographic mark until an approved mascot exists

No beaver or logo file was in the repository or in Downloads. The shell uses a letter mark. Do not generate a replacement animal.

### D13. The shell starts without Supabase credentials

Empty public variables mean "unconfigured". A partial or invalid pair is reported as invalid and the client factories refuse to connect. The service role key is never sent to the browser and never included in status payloads.

### D14. Preview is not indexed

`robots` is `noindex` until a public launch is intentional.

Changed 3 December 2026 by the owner: the landing and the free calculators are indexed (`lib/site.ts` lists them, `app/sitemap.ts` and `app/robots.ts` follow that list). The prices page is indexed as well (D10). Every other page keeps `noindex`.

### D16. Brand tokens follow the approved guidelines

`NEVIO_BRAND_GUIDELINES.md` is the color, type, and symbol source. Values live in `lib/brand/tokens.ts` and `app/globals.css`. Two contrast adjustments stay so small text passes WCAG AA: button fills use `#6A4DFF` instead of `#7B5CFF`, and secondary text on cream uses `#5C6B80` instead of `#64748B`.

Changed on 2026-12-02: action buttons are green (`sage-500`, hover `sage-ink`) instead of violet, by the owner's decision, so that an action stands out. Known gap: white text on `sage-500` does not reach WCAG AA contrast. Using `sage-ink` as the fill would. Open until the owner decides.

Restored on 2026-12-10: the primary button had drifted back to violet. It is green again (`#16a34a`, hover `#15803d`) everywhere it is used, app and demo alike.

The N symbol is a clean geometric vector in `public/brand/logo/nevio-symbol.svg`. It is not a crop of a brand board. Wordmark lockup files set NEVIO in Inter as SVG text; outlined letter paths are still a production task. Favicon PNG files are rasterized from that vector.

No beaver reference render is in the repository. `public/brand/mascot/` reserves the approved pose names. Those files are not created, and no substitute animal is drawn. The internal gallery is `/brand`.

### D15. Forms use the existing brand controls

The blueprint names shadcn/ui. Sprint 0 built brand-tuned button, input, and card components without the registry. Sprint 2 adds validated forms on those same controls. The shadcn registry was not initialized, because running it would replace the brand components. Add it only when a dialog or menu needs the registry behavior.

### D2. Supabase Auth is the only identity provider

Sign-up, sign-in, sign-out, email-link verification, and password reset use Supabase Auth. The application does not store passwords. A development project is linked (see D3). The flows are implemented and the live round trip has not been run yet. Do not add Clerk or a second identity system.

### D4. First profile is employment, self-employment, or both

A signed-in person can save a country, a tax jurisdiction, an optional salaried record, and an optional self-employment record. Spain can be selected. No Spanish tax or social-security rule is active, and selecting another country does not make that country supported.

### D3. One Supabase project

Changed on 2026-12-02. NEVIO keeps a single Supabase project. The earlier plan, a separate production project before launch, is dropped: the owner decided against creating a second project. The Supabase CLI labels this project "production" because it is the project's primary database.

What this means before the first real user stores data:

- The test accounts and their data are deleted from this project.
- The project is on a paid plan (Pro, region West EU (Ireland), checked in the dashboard on 2 December 2026), so it is not paused for inactivity and the database is backed up daily. These backups do not include stored files: a deleted or lost document cannot be restored from them.
- Every migration is applied once, to this project, through `supabase db push`.
- Local development and the deployed site read the same database. A destructive test is never run against it.

On 2026-12-01 the remote schema was compared with `20261201120000_user_foundation.sql` by a read-only check (tables, columns, constraints, indexes, triggers, row level security, and the twelve owner policies) and matched. The migration was then recorded as applied with `supabase migration repair`. Its SQL was not run again.

### D17. Table privileges are least-privilege

On the development project, `authenticated` holds only select, insert, update, and delete on the three Sprint 2 tables. `anon` and `PUBLIC` hold nothing. Future tables created by `postgres` in `public` start with no access for `anon`, `authenticated`, or `service_role`: each migration grants what its table needs, next to its row level security policies, so a table that forgets its policies is unreachable instead of exposed. `service_role` has no grant on these tables except the deletion lookup below. A server task that needs more must add an explicit grant in its own migration.

This is `20261201190000_harden_table_privileges.sql` for `authenticated` and `anon`, and `20261201200000_revoke_service_role_table_privileges.sql` for `service_role`, which the project defaults had left with truncate, references, trigger, and maintain. An earlier version of the same narrowing was applied by hand on the development project; the migration now carries the final state and is recorded as applied there, so a database built from `supabase/migrations` matches it. Apply schema changes through migrations, not the SQL editor, so the history stays aligned.

The first grant to the service role is `select (id, deletion_requested_at)` on `profiles`, from `20261202120000_account_deletion_request.sql`. The daily purge is the only code that uses the admin client. It cannot read a name, a country, or any other table through that grant.

### D9. Retention and deletion

Accepted on 2026-12-01. The legal retention periods for tax and business records bind the user, not NEVIO. NEVIO holds a copy to help the user meet them, and must never stop the user from leaving with the data or erasing it. This is a product policy, not legal advice: the privacy notice and terms need professional review before a commercial launch.

- Data is kept while the account is active. There is no automatic purge of an active account's financial records.
- Export is self-service at any time, as CSV and JSON.
- A user can delete a single transaction or a whole import. That is a real deletion, with no hidden trash.
- Account deletion is self-service in settings. It has a 30-day grace period, then everything is erased. The whole request completes within the one-month GDPR response time.
- Before deletion, the product reminds the user that Spanish law asks them to keep supporting records for four to six years, and offers the export first.
- After 24 months without a sign-in, the user gets a warning email. Without a reaction, the account is deleted 60 days later. The 24 months and 60 days are product choices and can change. This inactivity deletion is not built. It is deferred until launch preparation.
- Erased data leaves the database backups at their normal rotation. The privacy notice must say so.
- Logs never contain amounts, bank descriptions, or document contents.
- Every user-owned table deletes with its auth user (`on delete cascade`), as the Sprint 2 tables already do.

Sending financial data to a model is a separate consent question. It is decided with the copilot, not here.

Export is available. A signed-in user can request account deletion in settings. The account stays usable for 30 days and can be kept. A daily job then erases auth users whose request is older than 30 days, and user-owned rows leave with them. Inactivity deletion after 24 months is deferred until launch preparation. Bank transactions may be stored on the development project only, for test accounts. National ID images are still not stored.

### D8. Official sources for Spain rules

Accepted for Sprint 5A. The official publishers are the Agencia Tributaria, the Seguridad Social, and the BOE. A Spain rule cites one of these, with the page title, the URL, and the consultation date. Adviser and software sites are not rule sources.

No rule is active. The Modelo 130 and Modelo 303 filing windows are reviewed: the sources were consulted on 2026-12-02 and the dates have tests. Filing dates do not calculate an amount. Sprint 5B estimates Modelo 130 for the fourth quarter of 2026 from figures the user enters (D5). Sprint 5C estimates a RETA 2026 contribution range from the same kind of entered figures. Neither estimate marks a rule active.

### D5. First tax calculations

Accepted for Sprint 5B on 2026-12-02. The first calculation is an estimate of Modelo 130 for the fourth quarter of 2026 only. The person enters the figures. The result is not stored, there is no migration, and bank transactions are not read. The 2026 payment-on-account percentage is 20%, reviewed. The low-income reduction is reviewed. The 2026 simplified flat item (10%, cap 3,000 EUR) is reviewed with a pending legal basis: Real Decreto-ley 43/2026, re-check on 2026-12-28. The 2027 percentage (19% when turnover in the last return filed was under 250,000 EUR, otherwise 20%) is a draft with the same pending basis and is not used. NEVIO does not file the return. Update 2026-12-28: Congress validated Real Decreto-ley 43/2026 on 22 December 2026 (BOE of 24 December, BOE-A-2026-27040). The pending basis is removed from both rules; the 2027 percentage stays a draft and is not used.

Accepted for Sprint 5C on 2026-12-02. The RETA estimate is a 2026 contribution range only. The person enters the expected annual net result, the contributions already in the expenses, and whether they are a company partner. The result is not stored, there is no migration, and bank transactions are not read. The 15 brackets, the five rates, and the 7% or 3% deduction are reviewed. There is no 2027 bracket table. The page shows the minimum and maximum contribution. The person chooses the base, and NEVIO does not register or pay anything.

Accepted for Sprint 5D on 2026-12-02. Each transaction has an activity scope: unreviewed, business, or personal. Existing rows and new imports start as unreviewed. A reimport does not change a scope the person already set. The Spain taxes page shows 2026 totals of movements marked business, from the bank dates, beside the Modelo 130 form. Those totals include VAT. They are not written into the form, and the Modelo 130 calculation still uses only the figures the person enters. The overview cards link to the Taxes and Social Security estimates and show no amount.

### D18. NEVIO AI

Decided 2 December 2026. The assistant explains figures the tax engine calculated and never calculates one. It receives totals and estimates, never bank descriptions or identity. The user agrees on the page before the first question and can turn it off. Provider: OpenAI, model `gpt-6-luna`, no storage on either side. Cost is capped in the database: 20 questions per user and day, 500 per day for the service, 500 output tokens per answer. A monthly spending limit is also set in the OpenAI account. Details in `AI_ARCHITECTURE.md`.

### D19. Documents, step 1

Decided 2 December 2026. A user stores invoices and receipts (PDF, JPG, PNG, 4 MB) and attaches them to transactions. The type is read from the first bytes of the file. Upload and download pass through the server: no storage link reaches the browser. Files are kept until the user deletes them or the account is erased; the purge route erases the files before the user. The data export lists the files, and they are downloaded one by one from the Documents page. No extraction, and nothing is sent to NEVIO AI (D6 stays open).

### D20. AEAT file for Modelo 303

Decided 2 December 2026. NEVIO writes the Modelo 303 estimate as a file in the official format (layout `DR303e26v101.xlsx`, version 1.01, pages 01 and 03; the source file is in `docs/aeat`). The user imports it on the AEAT site, checks every box and files there. NEVIO files nothing. Field positions in `features/taxes/aeat/layouts.ts` are generated from the official layout, not typed by hand, and tests check lengths and positions. The NIF and the name are typed for each download and are never stored or logged. Fixed choices of the first profile (general regime only, no cash accounting, no special pro rata, not in SII, files Modelo 390, negative result carried forward) are shown next to the download. Not confirmed yet: that the AEAT import accepts the file. Only a real import by a taxpayer can show it. Modelo 130 (layout `DR130e15v12.xls`, version 1.2, page 01) is generated the same way for the fourth quarter of 2026: the file route recalculates the estimate from the figures of the form, so no box comes from the browser.

### D21. Invoices

Decided 3 December 2026 by the owner: simple invoicing, open to every user. A user saves their own details and their clients, and issues invoices that NEVIO numbers in order inside a yearly series (`issue_invoice`, with a lock, in the database). Amounts are calculated by `features/invoices/amounts.ts` with the versioned VAT rule, so only 2026 dates are accepted until the 2027 rule exists. An issued invoice cannot be edited; only the last one of a series can be deleted. The invoice is a page the user prints or saves as PDF. NEVIO is not a Veri*Factu system: no chained record, no QR code, nothing sent to the AEAT, and the Invoices page says so. The owner accepts the regulatory risk of offering invoicing without Veri*Factu; the question is in the asesor review. No link yet between an invoice and a bank movement.

Added 3 December 2026. Each line has its own VAT rate; VAT is calculated once per rate on the sum of its lines. A rectifying invoice (`issue_rectifying_invoice`) corrects an ordinary invoice by differences: it names the invoice it corrects and the reason, takes its number in the series of the year followed by R, keeps the client and the withholding percentage of the original, and can carry negative amounts, rounded away from zero so a full reversal mirrors the original to the cent. A rectified invoice cannot be deleted. A rectifying invoice is not itself rectified. To check with the asesor: the R series and the wording of the reference.

Added later on 3 December 2026. An invoice can be linked to the bank movement that paid it (`set_invoice_transaction`): same amount to the cent, movement dated on or after the invoice, one movement for one invoice, and only after the user confirms. An invoice is sent by email as a PDF built on the server (`pdf-lib`), through Resend, with the user's address as reply-to; `record_invoice_email` limits sendings to 20 a day for a user and 300 a day for the service.

### D22. Filing reminders, public language, domain

Decided 3 December 2026. Users who turn reminders on (`profiles.filing_reminders_at`) get an email 15 and 3 days before each filing deadline of the reviewed calendar. The daily task `/api/cron/filing-reminders` books each reminder in `filing_reminders_sent` before sending, so none goes out twice. The email carries the date and the returns due, and no amount. Public pages are in Spanish unless the visitor's first language is English. The owner keeps the domain `nevio.stackedge.ai`. Subscription billing is D10.

### D10. Subscription billing

Decided 3 December 2026. One paid plan, named NEVIO: 9.90 EUR a month (990 cents) or 99 EUR a year (9900 cents). Prices are before VAT. There is no commitment. Checkout and the customer portal are Stripe. The webhook `/api/stripe/webhook` verifies the signature and writes `subscriptions` with the service role. A signed-in user can read only their own row. No feature is gated. `hasPaidPlan` is true for `active` and `trialing`, and for `canceled` while `current_period_end` is still ahead. While a subscription is still open, Settings offers the portal. After it has ended, Settings offers Checkout again and reuses the Stripe customer. Subscription billing stays separate from the user's tax payments and from payments to an authority. Stripe Tax at Checkout runs only when `STRIPE_AUTOMATIC_TAX` is `true`. The prices page `/precios` is indexed.

The owner creates the NEVIO product and the two prices in the Stripe dashboard, sets the env vars, registers the webhook for `checkout.session.completed`, `customer.subscription.created`, `customer.subscription.updated` and `customer.subscription.deleted`, and applies the migration with `supabase db push`.

### D23. What the NEVIO plan pays for

Decided 3 December 2026 by the owner: one paid plan, 9.90 EUR a month or 99 EUR a year before VAT, no commitment. Four features are paid and checked on the server (`features/billing/services/access.ts`): the AEAT files, document reading, invoices sent by email, and NEVIO AI. Everything else is free, the estimates included. `PAID_PLAN_FREE_EMAILS` gives the plan to the owner and to invited testers. When the subscription cannot be read, a paid feature stays closed. Not decided: a limit on bank imports in the free plan.

### D24. VAT deduction checks

Decided 3 December 2026. The Taxes page points out, for the quarter shown, the business expenses with VAT and no attached document, and the transport expenses, with the rule `es.vat.deduction-checks.2026` (source: Manual práctico IVA 2026, chapter 5, frequent questions 1, 3, 5 and 7). It counts movements and reminds the rule. It changes no figure: the Modelo 303 estimate still treats all VAT paid as deductible. Restaurant, travel and other limits are not covered because no official source was checked for them.

### D25. Typeface

Decided 3 December 2026 by the owner: Plus Jakarta Sans replaces Inter everywhere, for a warmer look. The brand guidelines in the brand pack still name Inter; this decision overrides them.

### D32. Each half of the income tax uses its own allowance, not only its own scale

Decided 5 December 2026, after a test comparing the same taxpayer in Madrid and in Cataluña showed
the state half moving between the two, which it must not.

The nine communities that set their own mínimo personal y familiar set it, in the words of their
own norms, "para el cálculo del gravamen autonómico". It applies to the community half alone. The
state half keeps the state amounts wherever the taxpayer lives. Applying the regional mínimo to
both halves understates the tax of everyone living in those nine communities — for an autónoma in
Madrid on a 25.200 euro base, by 38,63 euros.

`fullQuotaMinor` therefore takes two allowances rather than one, and the yearly estimate exposes
both so the figure can be checked against the AEAT's own breakdown, which also splits them.

### D31. The onboarding asks one question, and only goes deeper on a yes

Decided 5 December 2026. The mínimo personal y familiar covers the taxpayer, the descendants, the
ascendants and disability, with the regional amounts: nine communities set their own, the rest
apply the state ones the law supplies where a community is silent.

The questions follow the household, not the law. A taxpayer with no dependants and no disability
answers no once and is done: `personalAllowanceMinor(allowance)` with no household at all returns
the right figure. Each yes opens the questions that answer needs, and nothing more. Covering these
amounts matters because leaving them out would have made NEVIO announce more tax than is owed to
exactly the households least able to absorb the surprise.

Two conditions are taken on trust rather than checked, and the screen says so: that an ascendant
or descendant actually qualifies (who they live with, their age, and income under 8.000 euros).
The Valencian norm adds its own income condition for ascendants, which is not checked either.

### D30. Official figures are carried as printed, even when they do not add up

Decided 5 December 2026. The fifteen autonomous IRPF scales come from the ministry's own tables
(Tributación Autonómica, Medidas 2026, chapter IV, 23 September 2026), one rule per community, each
carrying the regional norm that sets it.

Three of those published scales print a cumulative quota that is a cent or two off their own
arithmetic: Canarias prints 1.237,30 euros where 9 % of 13.748 gives 1.237,32; Asturias prints
11.377,62 where 21,50 % gives 11.377,61; Extremadura prints 1.720,50 where its own band gives
1.720,51. The printed figure is what the AEAT applies, so NEVIO carries it as printed and each rule
says where its gap is. `scaleIsConsistent` takes a tolerance for exactly these three, and for
nothing else: every other band must follow from the one below it to the cent.

The Basque Country and Navarre raise their own income tax under the foral regime. NEVIO does not
cover them and says so rather than guessing.

### D29. The demo is the panel, with invented movements

Decided 4 December 2026. The public demo had a single page and a dead rail. It now has a page per module (`/demo/<slug>`, `features/demo/modules.ts`), and every page renders the components the signed-in screen renders, through `AppFrame` and `features/demo/components/DemoShell.tsx`. The data is the only difference: `features/demo/sample.ts` instead of the person's rows. A test asserts that every module of `lib/modules.ts` has a demo page, so the two cannot drift.

What needs an account is left out rather than faked: the AEAT file and the quarter form are hidden behind a `demo` flag on `Modelo303Card`, and no demo screen writes anything. The Modelo 130 and the RETA range really calculate, through the public actions the calculator pages already use.

Three faults the demo exposed were fixed in the panel itself, not only in the demo: the overview defaulted to the current month, which is empty in its first days, and now defaults to the year; the year figures showed income, expenses and a net that did not follow from them, and now show taxes, contributions and other movements too; the checklist repeated "pending" for ever, and now drops the steps that are behind the person. The two estimate tiles of the financial position, which never carried an amount and pointed at the pages that do, were removed: the set-aside card above them carries the figures.

### D28. One typeface, set quietly

Decided 4 December 2026 by the owner, looking at stackedge.ai: Inter everywhere, headings
included, with tight letter spacing and no heavy weight. Sora is dropped. Headings that were
`font-extrabold` are now `font-semibold`. This supersedes the typography of D27.

Emails name a system stack (`-apple-system`, Segoe UI, Roboto, Helvetica, Arial): mail clients
do not load web fonts, and without a stack they fall back to a serif.

### D27. Direction D identity

Decided 3 December 2026 by the owner: the Direction D brand kit replaces the ribbon identity. The mark is a rounded speech bubble holding a rising N line, with the lowercase wordmark `nevio`. Palette: purple `#6A3FF2` (brand and buttons), lavender `#A78BFA` (gradients and accents), pale lavender `#EDE9FF` (soft surfaces), midnight navy `#0B0B2B` (text and dark surfaces). Headings are in Sora, the interface and body text in Inter. This supersedes D25 (Plus Jakarta Sans).

The mark paths live in `lib/brand/mark.ts` and every logo file shares them. The favicon bitmaps are copied from the kit. The kit folder is not committed. The beaver stays the mascot: the kit's mascot image has a checkerboard baked into its background, so the earlier cut-out is kept until a clean one exists.

### D26. No direct filing with the AEAT

Decided 3 December 2026. NEVIO does not file returns. It produces the file in the AEAT record design and the user imports and signs it on the Sede. The claim on the site stays "files ready for the AEAT", never "connected to" or "API with" a public body.

What was checked, on official AEAT documents:

- The AEAT has a direct filing service for software ("Especificaciones de los servicios de Declaraciones", version 30, service `PresBasicaDos`). The sender authenticates with an electronic certificate when connecting, and the holder of that certificate is the filer. An accepted return cannot be cancelled.
- The specification describes no way to call the service from a web page. NEVIO never holds a user's certificate, so a user cannot file through NEVIO in their own name.
- Filing for someone else as "Colaborador" needs membership of an association of tax advisers that has an agreement with the AEAT. The one association checked (ASOCIAE) asks for a tax adviser activity code. Stackedge is not a tax adviser.
- The service also names the capacity "Apoderado". The procedure and the obligations it brings were not checked. It is a question for the adviser, not a development item.

Next steps, in order: a step-by-step import guide once the import has been tested on the Sede, then a partner gestoría that already files for third parties, as a paid option. Nothing about the Seguridad Social was checked: no promise there.

## Deferred

### D7. Banking

Open Banking is out of scope. CSV import stores accounts, import batches, and transactions. Category rules, corrections, cash-flow totals, and the 30-day account deletion request are in the app.

## Open

### D6. Document extraction provider

Decided 2 December 2026: OpenAI, the same model as NEVIO AI (`gpt-6-luna`), through the Responses API with a strict JSON schema and `store: false`. A separate consent (`profiles.document_reading_consent_at`) is required because the whole file is sent. The model transcribes printed figures and never calculates. Fixed rules in `features/documents/reading.ts` map the reading to the VAT choice and the withholding NEVIO offers, and compare the printed amount with the bank movement. Nothing is saved until the user applies it, and the estimates are still derived from the bank amount. Limits in the database: 15 readings per user and day, 300 per day for the service.



## Retirement screen (5 December 2026)

Decided by the owner on 5 December 2026. A Retirement screen (`/retirement`, demo `/demo/jubilacion`) projects the public pension with the reviewed 2026 rules (`es.ss.retirement-pension.2026`): the 25-year base reguladora (300 bases / 350), the 2026 percentage scale, the ordinary age, the 2026 maximum pension. The base is held constant, in today's euros, with no inflation, gaps, minimum-pension top-up or gender-gap supplement, and the dual 2026 formula is not used (it can only be more favourable). It shows what a higher base costs and adds, and what a pension plan saves in income tax with `es.irpf.pension-plan-limits.2026` (1.500 EUR, plus 4.250 EUR for a PPES, capped at 30% of net income) through the existing annual income tax estimate. Nothing is stored and nothing is sold.

Commercial partnership with a pension plan provider: wanted by the owner, not built. Art. 26 bis of the pension plans law reserves the marketing of individual plans to authorised entities, so a commission per contract may require an authorisation. Next step: legal review, then a clearly labelled sponsored placement with no personalised recommendation. Investment advice stays out of scope.

Update, 5 December 2026: the owner chose to go ahead without a legal review, in the two lowest-risk forms. (1) A neutral list of the self-employed pension plans (PPES) on the Retirement screen: alphabetical, published costs with their date and sources, a link to each manager, no payment and no recommendation. (2) A personal invitation link to a provider's investment funds, never to a pension plan, labelled as an invitation that benefits the inviter too, hidden until `fundsInvite` in `features/retirement/ppes-plans.ts` holds a link. No commission per pension plan signed.

## News and monthly newsletter (7 December 2026)

Decided by the owner on 7 December 2026. A public `/novedades` page lists every entry of the rule change log (`features/taxes/rules/changes.ts`) by month, with its official source and what NEVIO did, plus the news guides. A monthly newsletter goes out on the 1st at 08:00 UTC (`/api/cron/newsletter`): the previous month's changes, the filing windows of the next 75 days and the guides checked in the month. Double opt-in: the form sends a signed link (HMAC with `CRON_SECRET`, valid 72 hours) and the address reaches the list only when its owner clicks it. Subscribers live in Resend, one segment per language (`RESEND_NEWSLETTER_SEGMENT_ES`, `RESEND_NEWSLETTER_SEGMENT_EN`); Resend keeps the unsubscribe state and adds the unsubscribe link. Without those variables the form says the newsletter opens soon and nothing is stored or sent. A weekly regulatory watch (a scheduled task) proposes new change-log entries and rule updates on a branch; nothing reaches main without the owner's approval.

## Possible savings screen (7 December 2026)

Decided by Benoit on 7 December 2026: a "Savings" screen (`/savings`, demo `/demo/ahorros`) lists the savings the law allows that NEVIO sees in the year's figures, each with its official rule and a status: applied, available, or check it when NEVIO cannot confirm a condition. Covered: the simplified modality's flat item, a self-employed pension plan at the deductible maximum, the 20% reduction for a new activity (art. 32.3 LIRPF), the reduced contribution of the first 12 months, the multiple activity refund, and usual expenses missing from the business movements. Every amount comes from the same annual estimate as the rest of the app. The 20% reduction is shown, never applied to the estimates. Direct filing with the AEAT stays out (D26): the Sede import guide is ready and stays unpublished until a NEVIO file has been imported and validated on the Sede.

## AEAT record books (7 December 2026)

- NEVIO writes the joint VAT and income tax record books (type T) in the AEAT XLSX format, from the AEAT record design LSI.xlsx and the template PLANTILLA_LIBROS_UNIFICADOS. It files nothing.
- Benoit chose to add two fields to business payments: the supplier's tax id and the supplier's invoice number. They need the migration `20261207150000_transaction_supplier_details.sql`. Until it is applied, the fields are hidden and the books leave those columns empty.
- The NIF, the name and the IAE heading are typed for each download and not stored, as for the Modelo 130 file.

## Veri*Factu, light preparation (7 December 2026)

- Real Decreto-ley 43/2026 (BOE 25 November 2026) moves the invoicing software obligation to 6 October 2028. Benoit chose a light preparation now.
- The database writes a chained invoicing record (alta) when an invoice is issued, and a cancellation record (anulación) when the last invoice is deleted, with the AEAT hash (SHA-256, specification v0.1.2). Migration `20261207170000_invoice_records.sql`.
- No sending to the AEAT and no QR code yet: a QR now would promise a check that does not exist. Both come before October 2028.

## Deadline alerts for every return a person files (7 December 2026)

- The filing calendar adds Modelos 111 and 115 (fourth quarter until 20 January) and 349 (quarterly, same days as the 303), from the AEAT calendar.
- Each person sees, and is reminded of, only the returns they file: 130 and 303 always; 111 when the activity pays professionals, 115 when it pays rent, 349 when it invoices EU clients without Spanish VAT. Public pages keep 130 and 303.
- Benoit kept D22: the reminder emails carry no amount.

## Bank connection through Enable Banking (7 December 2026)

- Benoit chose Enable Banking (licensed PSD2 account information provider) for the automatic bank import. Read access only, consent on the bank's own page, the last 89 days of one account per connection, imported through the same pipeline and fingerprints as the CSV import.
- Configured by `ENABLE_BANKING_APP_ID` and `ENABLE_BANKING_PRIVATE_KEY` in Vercel. Without them the card is hidden. Restricted mode (free) until a contract is signed: only accounts Benoit linked in the Enable Banking panel work, so it stays a test until then.
- No bank session is stored yet: each import asks the bank's consent again.
- Added the same day: `bank_connections` (migration `20261207190000_bank_connections.sql`) keeps the Enable Banking consent per NEVIO account, read and written only with the owner's session. New movements are read when the owner opens Transactions (at most every 12 hours) or presses "Leer movimientos nuevos", with a week of overlap and the import fingerprints against duplicates. No service task reads bank data. Disconnecting ends the consent at Enable Banking and keeps the imported movements.

## 2027 rules, first part (7 December 2026)

- VAT rates (Ley 37/1992, arts. 90 and 91) and professional withholding (RIRPF art. 95.1) are permanent law; no change for 2027 was published by 7 December 2026. Both rules now cover 2027 with the same values, so invoices can be issued from 1 January 2027. To check again against the BOE in January 2027.
- Still 2026 only, waiting for the official 2027 texts: RETA contributions (not set by 7 December 2026), the Modelo 303 and 130 estimates, the Renta and the regional scales.

## Automatic sorting proposals (7 December 2026)

Benoit asked for sorting as automatic as TaxDown. For each movement still to sort, NEVIO proposes the label, business or personal, and the VAT, in this order of sources: the person's own past choices for the same counterparty (three out of four at least), a short list of work tools, the usual side of the label (salary, groceries and tax payments personal; the self-employed contribution and client receipts business), and an account the person keeps for one side (nine movements out of ten, five at least). A foreign supplier gets no VAT proposal: its invoice may carry Spanish VAT or none. A proposal is never saved on its own. The person accepts one movement or all of them in one click, and the server works the proposals out again before saving. No migration.

## Employee and self-employed in the Renta (7 December 2026)

Benoit wants the Renta to cover people like him, with a salary and an activity. The Renta form now works out the reduced net employment income from the withholding certificate: gross pay, less the employee's Social Security contributions, less the 2,000 EUR flat expense (art. 19.2.f), less the art. 20 reduction, which is lost when the activity's net income is above 6,500 EUR. Rule `es.irpf.employment-income.2026`. The figure goes into the existing field only when the person clicks "Use". Once a salary and an activity are both entered, the card explains why such a return often ends with tax to pay and points to a higher withholding at the employer (art. 88.5 RIRPF) and to the Social Security refund for multiple activity. The 2026 tax credit for low salaries (DA 61ª LIRPF) is not applied: it also requires other income under 6,500 EUR. No migration.

## Import of the AEAT tax data (7 December 2026)

The DFP file of Renta Web has no published layout, and connecting with the person's Cl@ve, as TaxDown does as a colaborador social, needs an agreement with the AEAT. NEVIO reads instead the "Consulta de Datos Fiscales" page that the person copies (select all, copy) and pastes into the Renta form. The text is read in the browser and never sent or stored. NEVIO reads employment pay, Social Security and withholdings for every payer, bank interest, interest, dividends and bond yields with their withholdings, and the Modelo 130 instalments when listed, then fills the form for the person to check and save. Sales of shares or funds are flagged because the gain needs the purchase price. Data of another year than the form's is shown but not filled. The test fixture copies the page layout with invented figures.

## Fundador offer (7 December 2026)

Decided by Benoit on Claude's recommendation: 50% off for as long as the subscription lasts, for the first 50 subscribers (4.95 EUR a month or 49.50 EUR a year, before VAT). It is a Stripe coupon (50%, duration forever) with a promotion code limited to 50 redemptions, named by `STRIPE_FOUNDER_PROMOTION_CODE` (promo_…). While places are left, Checkout applies the code for the person, and the prices page and Settings show the offer, without the count of places left (Benoit does not want the number of subscribers to show). Without the variable, or once the places are gone, nothing shows. Reviews stay a separate ask with nothing in return, as Trustpilot requires.

## Gestor who files for the person (7 December 2026)

Benoit is open to a partner gestoría filing for the people who ask. Until it is signed, the Taxes screen offers "¿Prefieres que un gestor lo presente por ti?": the person picks quarterly returns, the Renta or both, and the request reaches Benoit by email with their address as reply-to. Nothing is promised beyond being told the price for NEVIO customers. The demo shows the same card and sends nothing. The overview also asks for a Trustpilot review once onboarding is 30 days old, with nothing in return.

## Faster first steps (7 December 2026)

Goal set with Benoit: from sign-up to the first estimate in under three minutes. The onboarding now fills in the usual answers (Spain, euro, Madrid time, self-employed, the browser's language), each one still editable. Finishing it leads to the import page with a short welcome (download the CSV, upload it, accept the suggestions), a way to do it later and a link to the demo. The importer pre-selects the columns from their names (fecha, concepto, importe, cargo and abono, saldo, Revolut's export) when the account has no saved mapping. The bank connection is shown only to the owner while Enable Banking is in restricted mode; `ENABLE_BANKING_PUBLIC=true` opens it to everyone once the contract is signed.

## Credits, joint return, rental income and gains in the Renta (7 December 2026)

Benoit chose to close the Renta gaps against TaxDown. The yearly estimate now applies the tax credits the person states: donations under Ley 49/2002 (80% on the first 250 EUR, 40% on the rest or 45% when recurring, on gifts up to 10% of the base), the community's credits (down to a zero tax) and the state family credits (paid beyond the tax). Rule `es.irpf.tax-credits.2026`. With the spouse's bases, the Renta card compares two individual returns with one joint return (3,400 EUR reduction, one personal allowance, children in full) and says which costs less. Rental income enters the general base, worked out from the rent, the costs capped by law, the 3% amortisation and the housing reduction by case (rule `es.irpf.rental-income.2026`). Gains on shares, funds and ETFs are worked out first in, first out and added to the savings base on request. Migration `20261207210000_annual_entries_credits.sql` adds the columns; until it is applied, the old figures still save and the new ones ask for the migration.

## Read-only access for the gestor (7 December 2026)

From Settings the person creates a link for their gestor, without a NEVIO account: the 2026 figures by quarter (invoices issued, business payments with their VAT), the invoices, the business movements as CSV and the AEAT record books, for which the gestor types the tax id and name (used for the file only). Only the SHA-256 of the 256-bit token is stored (`gestor_shares`). The page reads with the public key through three security definer functions that check the hash, the 90-day expiry and the revocation, and return only the 2026 business data; the service role gets no access to the financial tables. A new link closes the old one, and the person can close it at any time. The page is noindex, closed in robots.txt and sends no referrer. Migration `20261207220000_gestor_shares.sql`.

## More regional credits (7 December 2026)

Possible savings now works out the home rent credit of the Comunitat Valenciana (20% up to 800 EUR, 25% up to 950 EUR at 35 or under, tapering from 27,000 to 30,000 EUR of base), Andalucía (15% up to 1,200 EUR under 35, base up to 25,000 EUR) and Galicia (10% up to 300 EUR at 35 or under, base up to 22,000 EUR), from the AEAT 2025 practical manual, beside those of Madrid and Catalonia. Each stays a "check": NEVIO cannot see every condition (deposit, payment method, landlord's tax id). The Renta card also lists where each figure goes in Renta Web, by menu path.

## Push alerts for deadlines (7 December 2026)

Benoit chose push alerts on top of the email reminders. On the Calendar screen, a person turns on alerts for one device: the browser subscribes through `public/sw.js` (shows the alert, opens NEVIO, caches nothing) and the subscription is stored in `push_subscriptions` (migration `20261207230000_push_subscriptions.sql`). The daily reminder job sends the alert with no amount, like the email, to everyone with a device subscribed, even without the email reminders, and drops subscriptions the browser gave up. Push stays off until `NEXT_PUBLIC_VAPID_PUBLIC_KEY` and `VAPID_PRIVATE_KEY` are set in Vercel; the private key is generated and pasted by Benoit, never through the chat. On iPhone the alerts need NEVIO added to the home screen. The demo shows the same card and turns nothing on.

## Site audit (8 December 2026)

A full pass over the 72 public pages (status, console errors, one h1, em dashes, mobile overflow, image alt text, broken internal links): no broken link, no overflow, no em dash. Fixed: the home page and the Modelo 303 calculator read the date at request time (`connection()`), so the demo countdown no longer freezes at the build; the home page lists what NEVIO now does (automatic sorting, the full Renta, salary and activity together, the AEAT tax data, record books, Veri*Factu records, the gestor link) and shows the Fundador offer while it lasts; on a phone the hero starts with the title and the sign-up button, without the mascot; sign-up and password texts no longer mention the auth provider; the sign-up buttons are green. Long meta descriptions of some guides are left for a later pass.

## App mobile: PWA first (8 December 2026)

Decided with Benoit: NEVIO on the phone is the installed web app (PWA), not a store app for now. The stores can come later by wrapping the same site. Three additions: a green "Foto de un ticket" button opens the camera, shrinks the photo in the browser to a JPEG under 4 MB (2000 px on the longest side) and saves it in Documents, where it can be attached and read; the installed app receives PDF, JPG and PNG files shared from other apps (`share_target`, Android only: iOS does not offer it) through `/compartir`, which saves them in Documents for a signed-in account; the overview starts, on a phone only, with the photo button, the movements left to sort and the next deadline. Settings and the overview show how to install NEVIO (a button where the browser offers it, the Safari steps on an iPhone). The service worker is registered when the app opens and still caches nothing. The demo shows the same card and button; a photo taken there is not saved.

## Free Renta for employees (8 December 2026)

Decided with Benoit as the free entry point against TaxDown: `/calculadoras/renta` works out the 2026 return of an employee with employment income only, in the browser and without an account. It takes the withholding certificate figures (gross pay, Social Security, withholdings, second payers), the region, the year of birth and the children, and shows whether Hacienda gives money back or the person pays, line by line, and whether they have to file (art. 96: 22,000 EUR, 15,876 EUR when the other payers paid over 1,500 EUR). Two new rules: the deduction for low employment income of 2026 (D.A. 61ª Ley IRPF after RDL 5/2026: 590.89 EUR up to 17,094 EUR, falling to nothing at 20,048.45 EUR, never above the tax) and the filing limits. Regional credits, pension plans, the joint return and the foral territories are left out and said so; the account adds the rest. The result leads to a free account and, for people who are also self-employed, to the pluriactividad guide.

The same deduction now applies in the signed-in Renta (8 December 2026). The yearly figures take the gross salary next to the net employment income (new column `employment_gross_minor`, migration 20261208100000); the employment helper and the AEAT tax data import fill it. The deduction applies when the gross pay is below 20,048.45 EUR and the other income (activity net income, rental income, savings base) is at most 6,500 EUR, capped by the share of the general tax the employment income carries. Until the migration is applied, everything else is saved and the gross pay is left out.

From the Renta calculator to an account (8 December 2026). The figures typed in `/calculadoras/renta` stay in the visitor's browser (localStorage, one month), never on NEVIO's servers. The onboarding then starts as an employee with the salary filled in, ends on the Renta card instead of the bank import, and the Renta card offers to put the gross pay, the net employment income and the withholdings into the yearly figures, which the person checks and saves. The calculator no longer promises a campaign reminder: there is no Renta reminder yet.

## Renta campaign reminders (8 December 2026)

The daily reminders job also sends the Renta campaign: an email and a push on the opening day and 10 days before the end, to everyone who turned reminders or device alerts on (no model filter: everyone files a Renta). The dates come only from the yearly Orden: `features/reminders/renta-campaign.ts` holds the 2026 campaign with null dates, and nothing is sent until they are filled with their source. The taxes page offers to turn reminders on under the Renta card while they are off, which is what the Renta calculator now promises.

The Renta calculator also takes, under "Más", the regional and state family credits the person meets (amounts they enter), donations (credit worked out), and a spouse's salary to compare two individual returns with one joint return (art. 84: 3,400 EUR reduction, children counted in full). The joint figure leaves out the low-salary deduction and says so. Three guides point to it: the Renta refund for employees and the 2026 low-salary deduction (Spanish, figures read from the rules), and a tax refund guide for employees in Spain (English article).

An employee without an activity (an employment record and no business activity) no longer sees Facturas and Seguridad Social in the menu; the pages still open from a link. The session is now read once per request (`getSessionContext` wrapped in React `cache`), so the shell's check costs one small count query, not a second sign-in check.

Sorting proposals, fix (8 December 2026). Benoit's own account showed the rule "an account used for the activity" proposing transfers from his savings account (+3,000 EUR) as business income. The account rule now applies to payments only: money coming in is called income only from the person's history or a known label. Transfers between one's own accounts and pockets ("To EUR Personal", "From Compte d'épargne", "Traspaso a cuenta de ahorro") are proposed as an own transfer, personal.

## Reverse charge on services bought abroad (8 December 2026)

Benoit registered in the ROI (036 filed on 8 December 2026). A business payment can now be marked "Inversión del sujeto pasivo, proveedor UE" or "…, proveedor fuera de la UE" (payments only; migration 20261208120000 widens the check on `transactions.vat_treatment`). The bank amount is the base; NEVIO self-assesses 21% (the general rate, the one of the software and services autónomos buy) and deducts it in the same return: EU supplier in boxes 10-11 and 36-37, non-EU supplier in boxes 12-13 and 28-29, so the result does not move. Boxes 27 and 45 include them, and the AEAT file carries them. The received-invoice book marks the line as reverse charge (S) with the self-assessed VAT. Not covered yet: the Modelo 349 for intra-EU services acquired, and the matching boxes of the Modelo 390; reduced rates under the reverse charge. The foreign-supplier hint now says which option to pick.

The Modelo 349 card now also lists key I: business payments marked "reverse charge, EU supplier" in the quarter, summed per supplier EU VAT number (the supplier tax id stated on the movement, VIES form with EL for Greece). A purchase without that number is counted apart and the card says to add it. Key S totals still go in box 59 of the 303; key I purchases are already in boxes 10-11. The Modelo 390 boxes for intra-EU services acquired remain to do.

## Ayuda T, partner gestoría (8 December 2026)

Ayuda T answered: customers who come from NEVIO get 20% off their recurring services for a year, through a landing page of theirs, and NEVIO sees the stage of each lead in their CRM without personal data; the full integration comes with their new platform in May 2027. Until then the hand-over is manual: the person goes to their landing page from the gestor card (tagged utm_source=nevio, utm_campaign = quarterly, renta or both), and once signed up shares a read-only gestor link from Settings. `features/gestor/partner.ts` holds the partner; the card switches from the email request to the landing page as soon as `landingUrl` is set.

## Product videos on the home page (9 December 2026)

Decided with Benoit: the three NEVIO videos (A day in the life of Ana, the full demo, the sorting spotlight), in Spanish and in English, are served from `public/videos` and not from YouTube, because the Stackedge channel cannot be reached for now. The two films share one large player with a tab each (A day in the life of Ana open first), in a "Vídeo" section after the panel, with Benoit's own thumbnails as posters and nothing loaded before the click; the spotlight plays as a silent loop under "Cómo funciona", beside the sorting step. The demo screens under /demo stay unchanged, so the demo keeps matching the live dashboard. Benoit asked for no transcript on the page. Two VideoObjects describe the films for search, without a transcript.

## NEVIO o Xolo, and the UK guide (9 December 2026)

Decided with Benoit, who also targets English-speaking autónomos: a comparison page `/nevio-o-xolo` (Xolo is the online tax firm that courts the same English-speaking public; its Lite plan only invoices and leaves calculating and filing to the user), prices and conditions read on Xolo's own pricing page and Lite FAQ on 9 December 2026; and the article "Moving from the UK to Spain as a self-employed professional", which covers the right to work after Brexit (Withdrawal Agreement, self-employment authorisation, international teleworker visa), the 2013 treaty, RETA and CA3837, and the end of voluntary Class 2 National Insurance abroad from 6 April 2026.

## Modelo 390: services bought in the EU and box numbers

Decided 10 December 2026. The annual VAT card (app and demo, same component) now shows, beside the 4/10/21 % lines, the intra-EU services acquired (sum of 303 boxes 10-11, self-assessed at 21 %, 390 boxes 551-552) and the other reverse-charge purchases (303 boxes 12-13, 390 boxes 27-28), each only when there is one. Deductible VAT is a section of its own: current domestic purchases (total, 390 boxes 48-49) and intra-EU services (303 boxes 36-37, total 390 boxes 597-598). Every line names its 390 boxes; the totals say to split by rate when needed, since NEVIO keeps one deductible figure. Box numbers come from the AEAT instructions for the 390 of 2025; a note says the form wins if it changes. A short note explains that an EU service appears as charged and as deductible, shown only when there is one. Still not covered: the 390 file itself, and reduced rates under the reverse charge.

## Beckham Law and ROI guides; moving guides listed last (10 December 2026)

Two English articles, to answer what Xolo keeps for its paid plans, free and honestly: "The Beckham Law and autónomos" says plainly that an ordinary autónomo does not qualify, lists the four routes that accept self-employed income (employment, directorship, ENISA-qualified entrepreneurial activity, highly qualified services to start-ups or R&D above 40%) and the six-month Modelo 149 deadline; "Getting your EU VAT number" walks through Modelo 036 boxes 582 and 584, the three-month answer, the VIES check and the «inversión del sujeto pasivo» mention. Benoit's target stays autónomos already in Spain, so the "moving" family is now listed last on /guias instead of first.

## Invoices to EU business clients: reverse charge mention, EU VAT numbers, VIES check (10 December 2026)

An invoice to a client in another EU member state with a line without VAT now carries «Inversión del sujeto pasivo» in its legal note (added unless the user wrote it; the invoicing rules require it when the client declares the VAT), and both parties' tax numbers are printed as EU VAT numbers (ES prefix for the issuer, EL for Greece). Creating a client in another EU country checks its VAT number with the European Commission's VIES service and says valid, not recognised, or could not be checked; the client is saved in every case.

## US guide (10 December 2026)

"Moving from the US to Spain as a self-employed professional", in the "moving" family listed last on /guias (Benoit's target stays autónomos already in Spain): right to work, Spanish residence, the 1990 treaty and its 2019 protocol, the US return that citizens keep filing, and the US-Spain Social Security agreement, under which a self-employed resident of Spain pays in Spain only, with the Spanish certificate of coverage attached to Schedule SE.

## Dossier for the gestor (10 December 2026)

Benoit's "light gestor mode": no gestor accounts and no shared access, a ZIP the autónomo downloads per quarter and sends to their gestor. From the record books card (same fields: NIF, name, activity, quarter; not stored), "Descargar el dossier para mi gestor" returns `NEVIO-dossier-2026-<q>T.zip` with a Spanish LEEME.txt, the AEAT record books to the end of the quarter, the quarter's Modelo 303 boxes (the same year chain as the Taxes screen), the Modelo 349 operators (keys S and I) and the quarter's issued invoices as PDF. CSVs use semicolons, decimal commas and a BOM for Spanish spreadsheets. A gestor SaaS (multi-client access) is set aside until NEVIO has paying autónomos and Ayuda T's feedback.

## Overview made more visual (10 December 2026)

Benoit's line: NEVIO takes the autónomo up to filing, visually and simply, then they file themselves (guided) or through a gestor. On the overview (app and demo alike): the amount to set aside comes first; a new "Lo que podrías pagar de menos" card shows the year's possible saving and its three largest items with one green button to Savings (the same opportunities, now read by a shared loader); the monthly chart shows income and expenses as paired bars with a legend, tooltips and a screen-reader list; the year's figures sit two per row on a phone.

## Modelo 303 file: page DID (10 December 2026)

First real test on the AEAT's own Modelo 303 2026 simulator (OPEN form): a NEVIO file without page DID was rejected ("FRECH", "E060010 Contenido incorrecto en 'Pagina DID'"). The file now always ends with page DID of layout DR303e26v101, blank (no account, SEPA mark "0"), so the user chooses direct debit or refund on the form. Re-tested on the simulator with a test NIF and made-up figures: the file imports and fills the form; the only error left is "E010072 Declarante no identificado", expected with a test NIF, plus information notices (30100, INF024, 31190). A test with Benoit's own NIF is still to do before publishing the import guide.

## Modelo 130 file validated, import guide published (10 December 2026)

Modelo 303: Benoit's own file, imported on the Sede with his NIF, gave "00001 No existen errores" (only notices 30100, INF024, 31190). Modelo 130: tested on Pre 130 with his Cl@ve. The fourth quarter cannot be chosen before it has ended, so the test used a copy marked 3T, without filing. Two fixes came out of it: the declaration type follows note 1 of layout DR130e15v12 (I to pay, N zero, B negative, "to deduct"), because N with a negative result gives error 3921; and with type B, boxes [14], [17] and [19] are written without the minus sign, because the form rejects the sign there and adds it itself ("Campo actualizado"). The corrected file gave "00000 No existen errores". The guide "presentar-modelo-303-con-fichero" is published and indexed, with a line on quarters that are not yet open. On Taxes (app and demo), a "Dos maneras de presentar" card offers the two ends of the journey: file yourself with the guide (you are responsible), or hand the quarter to a gestor (the dossier, or read-only access from Settings).

## Search on the guides page (10 December 2026)

Benoit's request, as more articles are coming: /guias has a search box above the guides and articles. It searches in the browser over the title, the description, the category and the section headings, ignores accents and case, needs every word of the query, and lists title matches first. As the articles are in English and most readers search in Spanish, a few Spanish words also match their English equivalent (IVA and VAT, Renta and income tax, gastos and expenses, factura and invoice...). With an empty box the grouped list is shown as before, rendered on the server, so nothing changes for search engines. Same day, made easier to browse: the page is wider, with topic tabs (Todo, Guías and the article categories, each with its count) in a column on a wide screen and a row of chips on a phone; a tab can be shared as /guias#filing; cards sit two per row and the whole card is clickable. Venir a España stays the last tab.

## Four helpers that find money (10 December 2026)

Benoit's brief after the market audit: stand out by making life simpler and by making the client money, with visuals that stay attractive and simple. Four helpers, the same in the app and the demo, each worked out from rules NEVIO already has:

- Before 31 December (Savings): two sliders, an expense brought forward and a pension plan contribution, run through the annual income tax estimate. It shows what the two cost once the saving is counted. A durable item above 300 EUR a unit is said to be spread over several years; NEVIO does not model amortisation.
- Do you charge enough? (Savings, and the public calculator /calculadoras/tarifa-autonomo): the lowest hourly rate that leaves the monthly take-home asked for, by bisection over the 2026 contribution of the income bracket and the income tax of the community, for one person in simplified direct estimation. Amounts without VAT.
- What the tax agency already knows about you (Taxes): the invoices issued in NEVIO, grouped by client, with the return through which each client reports them (Modelo 190 when they withhold, 349 for an EU client, 347 above 3.005,06 EUR a year with VAT), next to the user's own income and withholdings. It stops when the user declares less than clients report. NEVIO has no access to AEAT data and says so.
- Invoices you are missing (Documents): business payments of the year with no document attached, grouped by supplier, with the VAT inside them and a written request email per supplier (a mailto with no recipient; the user sends it). This is the first step of the "invoice hunter". Reading a mailbox to fetch the invoices is not built: it needs a decision between Gmail access (Google's restricted-scope review) and a forwarding address (an inbound mail domain).

The home page has a "NEVIO busca dinero por ti" section with the four, the list of everything NEVIO does names them, and the overview links to each one.

## Invoice hunter: Gmail, read only (10 December 2026)

Benoit chose the direct Gmail connection over a forwarding address. From "Facturas que te faltan" in Documents the user connects Gmail (Google OAuth, scope gmail.readonly), presses "Buscar mis facturas", and NEVIO searches, per supplier, the emails with a PDF around the year, pairs each payment with the PDF closest in date (7 days before to 12 after, one PDF per payment) and proposes the pairs. A PDF is saved in Documents, attached to its payment, only when the user confirms it. Nothing else from the mailbox is stored; the refresh token is kept sealed (AES-256-GCM, key in MAIL_TOKEN_KEY) in `mail_connections`, and "Desconectar" revokes it at Google and deletes the row.

Hidden everywhere, demo included, until GOOGLE_CLIENT_ID, GOOGLE_CLIENT_SECRET and MAIL_TOKEN_KEY are set. Matching is by supplier and date, not by amount: reading each PDF's total would send every candidate to the model. Open: gmail.readonly is a restricted scope, so opening this to clients needs Google's verification and a yearly security assessment; until then only test users added by hand on the Google consent screen can connect, and their access lapses after seven days. Not gated to the NEVIO plan yet: Benoit to decide.

## Living in Spain articles (19 December 2026)

Decided by Benoit on 19 December 2026: NEVIO also covers life in Spain for autónomos, to grow a community beyond tax (Instagram: one tax post and two life posts a week). A new article category "living" (Living in Spain / Vivir en España) sits before "Venir a España", with four first articles, each sourced and dated like the others, for Barcelona, Madrid and Málaga first: the rules of renting a home (deposit, extra guarantee, agency fees, yearly update with IRAV and the 2% limit of RDL 29/2026, stressed zones), empadronamiento, free help for autónomos from the city halls, and free museum hours. Housing is covered with facts and official sources only, no opinion on the housing policy debate.

Decided by Benoit on 28 December 2026, completing D23: in the Gmail invoice search, connecting the mailbox and searching are free, so the person sees how many invoices NEVIO found before paying. Attaching a found PDF to its payment is a fifth paid feature (`mail-invoice-attach`), checked on the server in `attachFoundInvoiceAction`. Without the plan the list stays visible, the attach buttons give way to one button to the plan in Settings. The prices page does not mention it until Google has verified the app: until then only Google test users can connect.

## The newsletter as a media (29 December 2026)

Decided by Benoit on 29 December 2026: the weekly newsletter stays under the NEVIO name and becomes the audience channel. Each Tuesday issue that goes out is kept in `newsletter_issues` (migration `20261229170000_newsletter_issues.sql`: the day and the headlines it carried) and is a public page, `/newsletter/<day>`, rebuilt from the same digest as the email, without the reader's own region. `/newsletter` lists the latest issues and the sitemap names each one. Without the table the pages show no archive and the send is unchanged. Every issue carries one line to forward it, with the page to share and the sign-up link (`utm_source=forward`). The sign-up form is also under every guide (`source` "guias") and under every archived issue (`source` "issue"). The number of subscribers is never shown publicly. A French edition is left for later.

## NEVIO Fiscal becomes monthly (31 December 2026)

Decided by Benoit on 31 December 2026: NEVIO Fiscal leaves the weekly Tuesday send and goes out on the first Tuesday of the month. The cron in `vercel.json` stays weekly; `/api/cron/newsletter` sends only when the day is a Tuesday and the day of the month is 7 or less. Each issue covers the rule changes and guides since the previous issue, plus the filing windows ahead, and keeps the same blocks. The issue of 5 January 2027 opens by saying the letter becomes monthly. Every Fiscal issue ends with a line on NEVIO Barcelona and NEVIO Madrid, every Thursday, in English, for expats, with a link to `/newsletter`. City editions stay weekly on Thursday. The number of subscribers is never shown.

## City newsletters for Barcelona and Madrid (31 December 2026)

Decided by Benoit on 31 December 2026: `/newsletter` offers three sign-ups. NEVIO Fiscal stays the existing edition, monthly on the first Tuesday, in Spanish and English, with the current form. NEVIO Barcelona and NEVIO Madrid go out every Thursday, in English, for expats: weekend plans, exhibitions, openings, good deals, language and paperwork. Each city form asks only for an email. Double opt-in is unchanged: the signed link now carries `edition` (`fiscal`, `barcelona` or `madrid`, default `fiscal`), and links already sent without `edition` stay valid as Fiscal. Confirmed city addresses go to `newsletter_city_subscribers` (migration `20261231120000_newsletter_city_subscribers.sql`, primary key `(email, city)`), to the shared Resend segment `RESEND_NEWSLETTER_SEGMENT_CITIES`, and to the city topic `RESEND_NEWSLETTER_TOPIC_BARCELONA` or `RESEND_NEWSLETTER_TOPIC_MADRID`. One common segment and one topic per city, because the free Resend plan allows only 3 segments. Without the matching variables, that city form shows the existing unavailable message. The migration is pasted in the SQL editor and is not applied from the app. No city issue is sent in this change. The number of subscribers is never shown.

## City newsletter engine (31 December 2026)

Decided by Benoit on 31 December 2026: NEVIO Barcelona and NEVIO Madrid now have an issue engine. Each Thursday letter lives in `features/city/issues`, is rendered by `cityIssueEmail`, and is tracked in `newsletter_city_issues` (`city`, `issue_day`, `approved_at`, `sent_at`, `broadcast_id`). A signed preview (`CRON_SECRET`) shows a draft with a noindex tag and a green "Send test to me" button. The test copy goes only to the legal owner and carries an "Approve this issue" link valid for 72 hours. The Thursday cron (`0 6 * * 4`, `/api/cron/city-newsletter`) sends a city issue only when it exists, is approved, and has not already gone out, through `POST /broadcasts` with `segment_id` of the shared cities segment and `topic_id` of that city. `/newsletter/barcelona` and `/newsletter/madrid` list sent issues. Fiscal archives stay at `/newsletter/<day>`. The only issue file in this change is an example used by the tests. The number of subscribers is never shown. Sign-up is unchanged.
