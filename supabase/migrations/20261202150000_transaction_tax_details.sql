-- Sprint 5E: VAT treatment and client withholding on business movements.
-- Apply with `supabase db push`. Do not paste it into the SQL editor.
-- A bank movement does not say the VAT rate or whether the client withheld
-- income tax. The user states both. Nothing is guessed: null means not stated.

alter table public.transactions
  add column vat_treatment text,
  add column withholding_percent smallint;

alter table public.transactions
  add constraint transactions_vat_treatment_check
  check (vat_treatment is null or vat_treatment in ('rate_21', 'rate_10', 'rate_4', 'no_vat'));

alter table public.transactions
  add constraint transactions_withholding_percent_check
  check (withholding_percent is null or withholding_percent in (0, 7, 15));

-- Only a business movement carries tax details.
alter table public.transactions
  add constraint transactions_tax_details_business_check
  check (activity_scope = 'business' or (vat_treatment is null and withholding_percent is null));

-- A client withholds on a payment received, never on a payment made.
alter table public.transactions
  add constraint transactions_withholding_inflow_check
  check (withholding_percent is null or amount > 0);
