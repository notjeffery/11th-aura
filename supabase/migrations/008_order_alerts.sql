-- Order alerts: track which orders she hasn't looked at yet
alter table public.orders
  add column if not exists seen_at timestamptz;

-- Orders that already exist count as seen, so only new ones show the "New" badge
update public.orders set seen_at = coalesce(seen_at, now());

create index if not exists orders_unseen_idx on public.orders (created_at desc) where seen_at is null;