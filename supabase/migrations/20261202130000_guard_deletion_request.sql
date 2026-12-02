-- Sprint 3C: the 30-day grace period cannot be shortened from the client.
-- Apply with `supabase db push`. Do not paste it into the SQL editor.
-- A signed-in user may update their own profile row, so without this guard a
-- stolen session could write a date in the past and have the account erased at
-- the next scheduled run. The database now stamps the request time itself.

create function public.guard_deletion_request()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if new.deletion_requested_at is not null
     and (tg_op = 'INSERT' or new.deletion_requested_at is distinct from old.deletion_requested_at) then
    new.deletion_requested_at = pg_catalog.now();
  end if;
  return new;
end;
$$;

revoke all on function public.guard_deletion_request() from public;
revoke all on function public.guard_deletion_request() from anon;
revoke all on function public.guard_deletion_request() from authenticated;
revoke all on function public.guard_deletion_request() from service_role;

create trigger profiles_guard_deletion_request
before insert or update on public.profiles
for each row execute function public.guard_deletion_request();
