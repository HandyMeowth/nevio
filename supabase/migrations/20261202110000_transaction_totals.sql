-- Sprint 3C: totals per category for the signed-in user and a period.
-- Apply with `supabase db push`. Do not paste it into the SQL editor.
-- The sum is done by the database on numeric values and returned as text, so no
-- amount passes through a floating-point number. Nothing is stored.

create function public.transaction_totals(p_from date, p_to date)
returns table (category text, currency text, total text, movements bigint)
language sql
stable
security invoker
set search_path = ''
as $$
  select t.category, t.currency, sum(t.amount)::text, count(*)
  from public.transactions t
  where t.user_id = auth.uid()
    and t.booking_date >= p_from
    and t.booking_date <= p_to
  group by t.category, t.currency
$$;

-- security invoker: row level security on transactions still applies.
revoke all on function public.transaction_totals(date, date) from public;
revoke all on function public.transaction_totals(date, date) from anon;
revoke all on function public.transaction_totals(date, date) from service_role;
grant execute on function public.transaction_totals(date, date) to authenticated;
