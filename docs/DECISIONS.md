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

`NEVIO_BRAND_GUIDELINES.md` arrived after the first shell. Colors, Inter, and the violet N symbol now follow it. Two contrast adjustments are recorded so small text still passes WCAG AA: button fills use `#6A4DFF` instead of `#7B5CFF`, and secondary text uses `#5C6B80` instead of `#64748B` on the cream background. The beaver files are not created. There is no approved reference render in the repository, and the guidelines say not to substitute another animal.

### D15. shadcn/ui waits for the first interactive form

The blueprint names shadcn/ui. Sprint 0 needs buttons, cards, and navigation only, so those live in `components/ui` without the registry. Initialize shadcn/ui when a dialog, menu, or validated form is built.

## Deferred

### D2. Authentication provider

Supabase Auth is the intended provider. It is not wired. Do not add Clerk or a second identity system.

### D7. Banking

Open Banking is out of scope. CSV import is the first later path, and it is not built.

### D10. Subscription billing

Stripe is not integrated. If billing is added, keep it separate from user tax payments and authority payments.

## Open

### D3. Supabase project strategy

No Supabase project is attached. Development and production need separate projects before real data is stored.

### D4. First Spain taxpayer profile

No profile is supported. Employed-plus-self-employed is the intended first journey, and it is not implemented.

### D5. First tax calculations

None. A model must not fill this gap.

### D6. Document extraction provider

Not selected. No upload pipeline exists.

### D8. Official sources for Spain rules

Not selected. No rule is active.

### D9. Retention and deletion

Not decided. Do not store financial records until a policy exists.
