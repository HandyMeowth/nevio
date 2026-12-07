-- What the yearly estimate cannot read from the bank movements, and the user has to state:
-- the quarterly instalments already paid, the employment income with its withholdings, and the
-- savings base. Without the instalments the estimate overstates every refund by what was paid.
-- Apply with `supabase db push`. Do not paste it into the SQL editor.

-- One row per user and fiscal year. Amounts are integer cents, like everywhere else in NEVIO.
-- Every amount is nullable: null means not stated, which the estimate says out loud rather than
-- treating as a zero the user never entered.
create table public.annual_tax_entries (
  user_id uuid not null references auth.users (id) on delete cascade,
  fiscal_year smallint not null,
  -- Modelo 130 instalments already paid for the year, across its four quarters.
  instalments_minor bigint,
  -- Net employment income, as the payer's withholding certificate states it, and the tax withheld
  -- on it. NEVIO does not derive these from payslips: the certificate is what the AEAT holds.
  employment_net_minor bigint,
  employment_withholdings_minor bigint,
  -- Interest, dividends and capital gains, which the savings scale taxes apart from the activity.
  savings_base_minor bigint,
  savings_withholdings_minor bigint,
  created_at timestamptz not null default pg_catalog.now(),
  updated_at timestamptz not null default pg_catalog.now(),
  constraint annual_tax_entries_pkey primary key (user_id, fiscal_year),
  constraint annual_tax_entries_year_check check (fiscal_year between 2020 and 2100),
  constraint annual_tax_entries_instalments_check check (instalments_minor is null or instalments_minor >= 0),
  constraint annual_tax_entries_employment_net_check check (employment_net_minor is null or employment_net_minor >= 0),
  constraint annual_tax_entries_employment_withholdings_check check (employment_withholdings_minor is null or employment_withholdings_minor >= 0),
  constraint annual_tax_entries_savings_base_check check (savings_base_minor is null or savings_base_minor >= 0),
  constraint annual_tax_entries_savings_withholdings_check check (savings_withholdings_minor is null or savings_withholdings_minor >= 0)
);

alter table public.annual_tax_entries enable row level security;
revoke all on table public.annual_tax_entries from public, anon, authenticated, service_role;
grant select, insert, update, delete on table public.annual_tax_entries to authenticated;

create policy annual_tax_entries_select_own
on public.annual_tax_entries
for select
to authenticated
using (user_id = auth.uid());

create policy annual_tax_entries_insert_own
on public.annual_tax_entries
for insert
to authenticated
with check (user_id = auth.uid());

create policy annual_tax_entries_update_own
on public.annual_tax_entries
for update
to authenticated
using (user_id = auth.uid())
with check (user_id = auth.uid());

create policy annual_tax_entries_delete_own
on public.annual_tax_entries
for delete
to authenticated
using (user_id = auth.uid());
