create extension if not exists "pgcrypto";

-- PRODUCTS
create table public.products (
  id uuid primary key default gen_random_uuid(),
  slug text unique not null,
  name text not null,
  description text,
  image_url text,
  is_active boolean not null default true,
  is_featured boolean not null default false,
  created_at timestamptz not null default now()
);

-- SIZES + PRICES (one row per size per product, prices in kobo)
create table public.product_variants (
  id uuid primary key default gen_random_uuid(),
  product_id uuid not null references public.products(id) on delete cascade,
  size_ml int not null check (size_ml in (10, 20, 30, 50, 100)),
  price_kobo int not null check (price_kobo > 0),
  in_stock boolean not null default true,
  unique (product_id, size_ml)
);

-- ORDERS
create table public.orders (
  id uuid primary key default gen_random_uuid(),
  reference text unique not null,
  customer_name text not null,
  customer_phone text not null,
  customer_email text,
  address text not null,
  area text not null,
  notes text,
  subtotal_kobo int not null,
  delivery_fee_kobo int not null default 0,
  total_kobo int not null,
  status text not null default 'pending'
    check (status in ('pending','paid','review','failed','processing','delivered','cancelled')),
  payment_provider text not null default 'opay',
  opay_order_no text,
  paid_at timestamptz,
  created_at timestamptz not null default now()
);

-- ORDER ITEMS (name and price copied at time of order)
create table public.order_items (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders(id) on delete cascade,
  variant_id uuid references public.product_variants(id) on delete set null,
  product_name text not null,
  size_ml int not null,
  unit_price_kobo int not null,
  quantity int not null check (quantity > 0),
  line_total_kobo int not null
);

-- TESTIMONIALS (only approved ones show on the site)
create table public.testimonials (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  message text not null,
  rating int check (rating between 1 and 5),
  is_approved boolean not null default false,
  created_at timestamptz not null default now()
);

-- ROW LEVEL SECURITY
alter table public.products enable row level security;
alter table public.product_variants enable row level security;
alter table public.orders enable row level security;
alter table public.order_items enable row level security;
alter table public.testimonials enable row level security;

create policy "Public can read active products"
  on public.products for select using (is_active = true);

create policy "Public can read variants"
  on public.product_variants for select using (true);

create policy "Public can read approved testimonials"
  on public.testimonials for select using (is_approved = true);

-- orders and order_items have no public policies:
-- only the server (service role key) can read or write them.

-- STORAGE BUCKET for product photos (public read)
insert into storage.buckets (id, name, public)
values ('product-images', 'product-images', true)
on conflict (id) do nothing;