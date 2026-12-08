-- A business payment can be a purchase under the reverse charge (inversión del sujeto pasivo):
-- a service from a supplier in another EU country (reverse_eu) or from outside the EU
-- (reverse_non_eu), invoiced without VAT. Apply with `supabase db push`. Idempotent.

alter table public.transactions drop constraint if exists transactions_vat_treatment_check;
alter table public.transactions add constraint transactions_vat_treatment_check
  check (vat_treatment is null or vat_treatment in ('rate_21', 'rate_10', 'rate_4', 'no_vat', 'reverse_eu', 'reverse_non_eu'));
