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

### D16. Brand tokens follow the approved guidelines

`NEVIO_BRAND_GUIDELINES.md` is the color, type, and symbol source. Values live in `lib/brand/tokens.ts` and `app/globals.css`. Two contrast adjustments stay so small text passes WCAG AA: button fills use `#6A4DFF` instead of `#7B5CFF`, and secondary text on cream uses `#5C6B80` instead of `#64748B`.

The N symbol is a clean geometric vector in `public/brand/logo/nevio-symbol.svg`. It is not a crop of a brand board. Wordmark lockup files set NEVIO in Inter as SVG text; outlined letter paths are still a production task. Favicon PNG files are rasterized from that vector.

No beaver reference render is in the repository. `public/brand/mascot/` reserves the approved pose names. Those files are not created, and no substitute animal is drawn. The internal gallery is `/brand`.

### D15. Forms use the existing brand controls

The blueprint names shadcn/ui. Sprint 0 built brand-tuned button, input, and card components without the registry. Sprint 2 adds validated forms on those same controls. The shadcn registry was not initialized, because running it would replace the brand components. Add it only when a dialog or menu needs the registry behavior.

### D2. Supabase Auth is the only identity provider

Sign-up, sign-in, sign-out, email-link verification, and password reset use Supabase Auth. The application does not store passwords. No Supabase project is attached in this repository, so the flows are implemented and the live round trip has not been run. Do not add Clerk or a second identity system.

### D4. First profile is employment, self-employment, or both

A signed-in person can save a country, a tax jurisdiction, an optional salaried record, and an optional self-employment record. Spain can be selected. No Spanish tax or social-security rule is active, and selecting another country does not make that country supported.

## Deferred

### D7. Banking

Open Banking is out of scope. CSV import is the first later path, and it is not built.

### D10. Subscription billing

Stripe is not integrated. If billing is added, keep it separate from user tax payments and authority payments.

## Open

### D3. Supabase project strategy

No Supabase project is attached. Development and production need separate projects before real data is stored.

### D5. First tax calculations

None. A model must not fill this gap.

### D6. Document extraction provider

Not selected. No upload pipeline exists.

### D8. Official sources for Spain rules

Not selected. No rule is active.

### D9. Retention and deletion

Not decided. Sprint 2 stores the account profile, an optional user-entered gross annual income, and a self-employment description. Those are profile facts, not a ledger, and there is still no retention policy. Do not store bank transactions, documents, or national ID images until that policy exists.
