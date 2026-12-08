-- Gross employment income of the year (íntegros del trabajo), which the deduction for low
-- employment income reads (D.A. 61ª Ley IRPF). Apply with `supabase db push`. Idempotent.
-- Integer cents. Null means not stated.

alter table public.annual_tax_entries
  add column if not exists employment_gross_minor bigint;

alter table public.annual_tax_entries drop constraint if exists annual_tax_entries_employment_gross_check;
alter table public.annual_tax_entries add constraint annual_tax_entries_employment_gross_check check (
  employment_gross_minor is null or employment_gross_minor >= 0
);
