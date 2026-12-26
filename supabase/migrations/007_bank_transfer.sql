-- 1. Orders: bank transfer, delivery or pickup, and a "customer says they've paid" flag
alter table public.orders
  add column if not exists fulfillment text not null default 'delivery'
    check (fulfillment in ('delivery', 'pickup')),
  add column if not exists customer_marked_paid_at timestamptz;

-- Pickup orders don't need an address
alter table public.orders alter column address drop not null;
alter table public.orders alter column area drop not null;

alter table public.orders alter column payment_provider set default 'bank_transfer';

-- Add "dispatched" to the order statuses
alter table public.orders drop constraint if exists orders_status_check;
alter table public.orders add constraint orders_status_check
  check (status in ('pending', 'paid', 'processing', 'dispatched', 'delivered', 'cancelled', 'review', 'failed'));

-- 2. Store settings she edits in the admin console (one row)
create table if not exists public.store_settings (
  id int primary key default 1 check (id = 1),
  bank_name text,
  account_name text,
  account_number text,
  pickup_note text,
  delivery_note text,
  updated_at timestamptz not null default now()
);

insert into public.store_settings (id, pickup_note, delivery_note)
values (
  1,
  'We''ll send the pickup address and time on WhatsApp once your payment is confirmed.',
  'Delivery fees depend on your location. We''ll confirm yours on WhatsApp.'
)
on conflict (id) do nothing;

alter table public.store_settings enable row level security;

-- Customers see the bank details at checkout, so these are readable by everyone
create policy "Anyone can read store settings"
  on public.store_settings for select using (true);

create policy "Admins update store settings"
  on public.store_settings for update to authenticated
  using (public.is_admin()) with check (public.is_admin());

grant select on public.store_settings to anon, authenticated;
grant update on public.store_settings to authenticated;
grant all on public.store_settings to service_role;