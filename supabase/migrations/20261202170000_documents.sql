-- Sprint 7A: documents. A user uploads a receipt or an invoice and can attach it to a transaction.
-- Apply with `supabase db push`. Do not paste it into the SQL editor.
-- Nothing reads the content of a file: no extraction, no model.

-- Lets another table point at a transaction together with its owner.
alter table public.transactions
  add constraint transactions_id_user_key unique (id, user_id);

create table public.documents (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  -- Optional. The transaction must belong to the same user.
  transaction_id uuid,
  file_name text not null,
  mime_type text not null,
  size_bytes integer not null,
  -- Where the file is in the private bucket: the owner's folder, then the document id.
  storage_path text not null,
  created_at timestamptz not null default pg_catalog.now(),
  updated_at timestamptz not null default pg_catalog.now(),
  -- Deleting a transaction keeps the document and detaches it.
  constraint documents_transaction_owner_fkey
    foreign key (transaction_id, user_id) references public.transactions (id, user_id)
    on delete set null (transaction_id),
  constraint documents_file_name_check check (
    char_length(file_name) between 1 and 120 and file_name = btrim(file_name) and file_name !~ '[/\\[:cntrl:]]'
  ),
  constraint documents_mime_type_check check (mime_type in ('application/pdf', 'image/jpeg', 'image/png')),
  constraint documents_size_check check (size_bytes between 1 and 4194304),
  constraint documents_storage_path_check check (storage_path = user_id::text || '/' || id::text),
  constraint documents_storage_path_key unique (storage_path)
);

create index documents_user_id_idx on public.documents (user_id, created_at desc);
create index documents_transaction_id_idx on public.documents (transaction_id) where transaction_id is not null;

create trigger documents_set_updated_at
before update on public.documents
for each row execute function public.set_updated_at();

alter table public.documents enable row level security;

revoke all on table public.documents from public, anon, authenticated, service_role;
grant select, insert, update, delete on table public.documents to authenticated;

create policy documents_select_own on public.documents
for select to authenticated using (user_id = auth.uid());
create policy documents_insert_own on public.documents
for insert to authenticated with check (user_id = auth.uid());
create policy documents_update_own on public.documents
for update to authenticated using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy documents_delete_own on public.documents
for delete to authenticated using (user_id = auth.uid());

-- The private bucket. Size and type are also enforced by the storage service.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('documents', 'documents', false, 4194304, array['application/pdf', 'image/jpeg', 'image/png']);

-- A signed-in user reaches only the files in the folder named after their own id.
-- No update policy: a file is never replaced, it is deleted and uploaded again.
create policy documents_objects_select_own on storage.objects
for select to authenticated
using (bucket_id = 'documents' and (storage.foldername(name))[1] = (select auth.uid())::text);
create policy documents_objects_insert_own on storage.objects
for insert to authenticated
with check (bucket_id = 'documents' and (storage.foldername(name))[1] = (select auth.uid())::text);
create policy documents_objects_delete_own on storage.objects
for delete to authenticated
using (bucket_id = 'documents' and (storage.foldername(name))[1] = (select auth.uid())::text);
