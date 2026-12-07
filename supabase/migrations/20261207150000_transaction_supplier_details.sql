-- The supplier of a business payment, for the AEAT record books (libros registro).
-- Apply with `supabase db push`. Do not paste it into the SQL editor.
-- A bank movement does not carry the supplier's tax id or the number of its invoice.
-- The user states both. Null means not stated.

-- Idempotent: the columns may already exist if this file was run once by hand.
alter table public.transactions
  add column if not exists supplier_tax_id text,
  add column if not exists supplier_invoice_number text;

alter table public.transactions drop constraint if exists transactions_supplier_tax_id_check;
alter table public.transactions drop constraint if exists transactions_supplier_invoice_number_check;

alter table public.transactions
  add constraint transactions_supplier_tax_id_check
  check (supplier_tax_id is null or supplier_tax_id ~ '^[A-Z0-9]{2,20}$');

alter table public.transactions
  add constraint transactions_supplier_invoice_number_check
  check (supplier_invoice_number is null or (char_length(supplier_invoice_number) between 1 and 40 and supplier_invoice_number = btrim(supplier_invoice_number)));

-- No scope check: changing a movement to personal keeps these two fields, and NEVIO reads them
-- only on business payments made.
