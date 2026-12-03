-- Sprint 8D: an invoice linked to the bank movement that paid it.
-- Apply with `supabase db push`. Do not paste it into the SQL editor.
-- One movement pays one invoice, in full. The link is only made when the amounts are equal
-- to the cent and the movement is not earlier than the invoice.

alter table public.invoices add column transaction_id uuid;
alter table public.invoices add constraint invoices_transaction_owner_fkey
  foreign key (transaction_id, user_id) references public.transactions (id, user_id)
  on delete set null (transaction_id);
create unique index invoices_transaction_key on public.invoices (transaction_id) where transaction_id is not null;

-- Links an ordinary invoice to the movement that paid it, or removes the link when the
-- movement is null. Returns false when the invoice or the movement is not the user's,
-- or when the amount or the date does not fit. A movement already used raises 23505.
create function public.set_invoice_transaction(p_invoice_id uuid, p_transaction_id uuid)
returns boolean
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_user uuid := auth.uid();
  v_invoice record;
begin
  if v_user is null then
    raise exception 'not signed in';
  end if;
  select i.id, i.issue_date, i.payable_minor into v_invoice
  from public.invoices i
  where i.id = p_invoice_id and i.user_id = v_user and i.rectifies_invoice_id is null;
  if v_invoice.id is null then
    return false;
  end if;
  if p_transaction_id is null then
    update public.invoices i set transaction_id = null where i.id = p_invoice_id and i.user_id = v_user;
    return true;
  end if;
  if not exists (
    select 1 from public.transactions t
    where t.id = p_transaction_id and t.user_id = v_user
      and t.amount * 100 = v_invoice.payable_minor
      and t.booking_date >= v_invoice.issue_date
  ) then
    return false;
  end if;
  update public.invoices i set transaction_id = p_transaction_id where i.id = p_invoice_id and i.user_id = v_user;
  return true;
end;
$$;

revoke all on function public.set_invoice_transaction(uuid, uuid) from public, anon, service_role;
grant execute on function public.set_invoice_transaction(uuid, uuid) to authenticated;
