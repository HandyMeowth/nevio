-- Subscription billing. One row per user, written by the Stripe webhook.
-- Apply with `supabase db push`. Do not paste it into the SQL editor.
-- The signed-in user can read their row and cannot write it. The service role
-- writes it and bypasses row level security; the grant below is what allows that.

create table public.subscriptions (
  user_id uuid primary key references auth.users (id) on delete cascade,
  stripe_customer_id text not null,
  stripe_subscription_id text,
  status text not null,
  price_id text,
  current_period_end timestamptz,
  cancel_at_period_end boolean not null default false,
  updated_at timestamptz not null default pg_catalog.now(),
  constraint subscriptions_customer_check check (char_length(stripe_customer_id) between 1 and 255),
  constraint subscriptions_subscription_check check (stripe_subscription_id is null or char_length(stripe_subscription_id) between 1 and 255),
  constraint subscriptions_status_check check (char_length(status) between 1 and 32),
  constraint subscriptions_price_check check (price_id is null or char_length(price_id) between 1 and 255),
  constraint subscriptions_customer_key unique (stripe_customer_id),
  constraint subscriptions_subscription_key unique (stripe_subscription_id)
);

alter table public.subscriptions enable row level security;
revoke all on table public.subscriptions from public, anon, authenticated, service_role;
grant select on table public.subscriptions to authenticated;
grant select, insert, update on table public.subscriptions to service_role;

create policy subscriptions_select_own on public.subscriptions
for select to authenticated using (user_id = auth.uid());
