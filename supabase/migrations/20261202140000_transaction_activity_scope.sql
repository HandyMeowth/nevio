-- Sprint 5D: business or personal marker on each transaction.
-- Apply with `supabase db push`. Do not paste it into the SQL editor.
-- A tax estimate may only use movements the user marked as business.
-- Existing and newly imported rows start as 'unreviewed' and count for nothing.

alter table public.transactions
  add column activity_scope text not null default 'unreviewed';

alter table public.transactions
  add constraint transactions_activity_scope_check
  check (activity_scope in ('unreviewed', 'business', 'personal'));

-- Totals of the movements marked as business, per category, for a period.
-- The sum is done on numeric values and returned as text. Nothing is stored.
create function public.business_transaction_totals(p_from date, p_to date)
returns table (category text, currency text, total text, movements bigint)
language sql
stable
security invoker
set search_path = ''
as $$
  select t.category, t.currency, sum(t.amount)::text, count(*)
  from public.transactions t
  where t.user_id = auth.uid()
    and t.activity_scope = 'business'
    and t.booking_date >= p_from
    and t.booking_date <= p_to
  group by t.category, t.currency
$$;

-- security invoker: row level security on transactions still applies.
revoke all on function public.business_transaction_totals(date, date) from public;
revoke all on function public.business_transaction_totals(date, date) from anon;
revoke all on function public.business_transaction_totals(date, date) from service_role;
grant execute on function public.business_transaction_totals(date, date) to authenticated;
