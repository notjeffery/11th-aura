-- Product type: perfume oils (her main product) or other fragrances
alter table public.products
  add column if not exists product_type text not null default 'oil'
  check (product_type in ('oil', 'fragrance'));