-- The rest of the Renta: rental income, the tax credits the person meets, and the spouse's figures
-- for the joint return comparison. Apply with `supabase db push`. Idempotent.
-- Amounts are integer cents. Null means not stated.

alter table public.annual_tax_entries
  -- Net rental income after expenses and the housing reduction. A loss is negative.
  add column if not exists rental_net_minor bigint,
  -- Donations to entities under Ley 49/2002, and whether they repeat a gift of at least the same
  -- amount to the same entity for three years, which raises the credit on the part above 250 EUR.
  add column if not exists donations_minor bigint,
  add column if not exists donations_recurring boolean not null default false,
  -- State family credits (maternity, large family, disabled dependants): paid even beyond the tax.
  add column if not exists family_credits_minor bigint,
  -- The community's own credits, which can only bring the tax down to zero.
  add column if not exists regional_credits_minor bigint,
  -- The spouse's figures, only to compare an individual return with a joint one.
  add column if not exists spouse_general_base_minor bigint,
  add column if not exists spouse_savings_base_minor bigint,
  add column if not exists spouse_withholdings_minor bigint;

alter table public.annual_tax_entries drop constraint if exists annual_tax_entries_credits_check;
alter table public.annual_tax_entries add constraint annual_tax_entries_credits_check check (
  (donations_minor is null or donations_minor >= 0)
  and (family_credits_minor is null or family_credits_minor >= 0)
  and (regional_credits_minor is null or regional_credits_minor >= 0)
  and (spouse_general_base_minor is null or spouse_general_base_minor >= 0)
  and (spouse_savings_base_minor is null or spouse_savings_base_minor >= 0)
  and (spouse_withholdings_minor is null or spouse_withholdings_minor >= 0)
);
