-- Sprint 8B: several VAT rates on one invoice.
-- Apply with `supabase db push`. Do not paste it into the SQL editor.
-- Each line of `lines` now carries its own `vat_treatment`. The invoice column says "mixed"
-- when the lines differ, and keeps the single treatment otherwise.

alter table public.invoices drop constraint invoices_vat_treatment_check;
alter table public.invoices add constraint invoices_vat_treatment_check
  check (vat_treatment in ('rate_21', 'rate_10', 'rate_4', 'no_vat', 'mixed'));
