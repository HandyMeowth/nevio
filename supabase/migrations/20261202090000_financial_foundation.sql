-- Sprint 3A financial foundation: bank accounts, import batches, transactions.
-- Apply with `supabase db push`. Do not paste it into the SQL editor.
-- A bank movement stored here is not taxable income and not a deductible expense.

create table public.bank_accounts (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  name text not null,
  currency text not null,
  iban_last4 text,
  csv_mapping jsonb,
  created_at timestamptz not null default pg_catalog.now(),
  updated_at timestamptz not null default pg_catalog.now(),
  constraint bank_accounts_name_length check (char_length(btrim(name)) between 1 and 80),
  constraint bank_accounts_currency_check check (currency ~ '^[A-Z]{3}$'),
  constraint bank_accounts_iban_last4_check check (iban_last4 is null or iban_last4 ~ '^[A-Z0-9]{4}$'),
  constraint bank_accounts_mapping_check check (csv_mapping is null or jsonb_typeof(csv_mapping) = 'object'),
  -- Lets child rows prove that the account belongs to the same user.
  constraint bank_accounts_id_user_key unique (id, user_id)
);

create table public.import_batches (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  account_id uuid not null,
  file_name text not null,
  row_count integer not null,
  imported_count integer not null,
  duplicate_count integer not null,
  rejected_count integer not null,
  created_at timestamptz not null default pg_catalog.now(),
  updated_at timestamptz not null default pg_catalog.now(),
  constraint import_batches_account_owner_fkey
    foreign key (account_id, user_id) references public.bank_accounts (id, user_id) on delete cascade,
  constraint import_batches_file_name_length check (char_length(file_name) between 1 and 255),
  constraint import_batches_counts_check check (
    row_count >= 0
    and imported_count >= 0
    and duplicate_count >= 0
    and rejected_count >= 0
    and imported_count + duplicate_count + rejected_count = row_count
  ),
  constraint import_batches_id_user_key unique (id, user_id)
);

create table public.transactions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  account_id uuid not null,
  import_batch_id uuid not null,
  booking_date date not null,
  value_date date,
  amount numeric(14, 2) not null,
  currency text not null,
  original_description text not null,
  normalized_description text not null,
  balance_after numeric(14, 2),
  original_row jsonb not null,
  fingerprint text not null,
  category text not null default 'uncategorized',
  category_status text not null default 'uncategorized',
  created_at timestamptz not null default pg_catalog.now(),
  updated_at timestamptz not null default pg_catalog.now(),
  constraint transactions_account_owner_fkey
    foreign key (account_id, user_id) references public.bank_accounts (id, user_id) on delete cascade,
  -- Deleting an import deletes the transactions it created.
  constraint transactions_batch_owner_fkey
    foreign key (import_batch_id, user_id) references public.import_batches (id, user_id) on delete cascade,
  constraint transactions_amount_check check (amount <> 0),
  constraint transactions_currency_check check (currency ~ '^[A-Z]{3}$'),
  constraint transactions_original_description_length check (char_length(original_description) <= 500),
  constraint transactions_normalized_description_length check (char_length(normalized_description) <= 500),
  constraint transactions_original_row_check check (jsonb_typeof(original_row) = 'object'),
  constraint transactions_fingerprint_check check (fingerprint ~ '^[0-9a-f]{64}$'),
  constraint transactions_category_check check (category ~ '^[a-z_]{1,40}$'),
  constraint transactions_category_status_check check (
    category_status in ('uncategorized', 'suggested', 'confirmed')
  ),
  constraint transactions_category_state_check check (
    (category = 'uncategorized') = (category_status = 'uncategorized')
  ),
  -- The same file imported twice adds nothing.
  constraint transactions_account_fingerprint_key unique (account_id, fingerprint)
);

create index bank_accounts_user_id_idx on public.bank_accounts (user_id);
create index import_batches_user_id_idx on public.import_batches (user_id);
create index import_batches_account_id_idx on public.import_batches (account_id);
create index transactions_user_date_idx on public.transactions (user_id, booking_date desc);
create index transactions_account_date_idx on public.transactions (account_id, booking_date desc);
create index transactions_import_batch_id_idx on public.transactions (import_batch_id);

create trigger bank_accounts_set_updated_at
before update on public.bank_accounts
for each row execute function public.set_updated_at();

create trigger import_batches_set_updated_at
before update on public.import_batches
for each row execute function public.set_updated_at();

create trigger transactions_set_updated_at
before update on public.transactions
for each row execute function public.set_updated_at();

alter table public.bank_accounts enable row level security;
alter table public.import_batches enable row level security;
alter table public.transactions enable row level security;

-- Defaults grant nothing (D17). These revokes keep the file safe on a database
-- that still has the platform defaults.
revoke all on table public.bank_accounts from public, anon, authenticated, service_role;
revoke all on table public.import_batches from public, anon, authenticated, service_role;
revoke all on table public.transactions from public, anon, authenticated, service_role;

grant select, insert, update, delete on table public.bank_accounts to authenticated;
grant select, insert, update, delete on table public.import_batches to authenticated;
grant select, insert, update, delete on table public.transactions to authenticated;

create policy bank_accounts_select_own on public.bank_accounts
for select to authenticated using (user_id = auth.uid());
create policy bank_accounts_insert_own on public.bank_accounts
for insert to authenticated with check (user_id = auth.uid());
create policy bank_accounts_update_own on public.bank_accounts
for update to authenticated using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy bank_accounts_delete_own on public.bank_accounts
for delete to authenticated using (user_id = auth.uid());

create policy import_batches_select_own on public.import_batches
for select to authenticated using (user_id = auth.uid());
create policy import_batches_insert_own on public.import_batches
for insert to authenticated with check (user_id = auth.uid());
create policy import_batches_update_own on public.import_batches
for update to authenticated using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy import_batches_delete_own on public.import_batches
for delete to authenticated using (user_id = auth.uid());

create policy transactions_select_own on public.transactions
for select to authenticated using (user_id = auth.uid());
create policy transactions_insert_own on public.transactions
for insert to authenticated with check (user_id = auth.uid());
create policy transactions_update_own on public.transactions
for update to authenticated using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy transactions_delete_own on public.transactions
for delete to authenticated using (user_id = auth.uid());
