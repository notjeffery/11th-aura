-- PRODUCT DETAILS: category, scent family, notes, homepage flags
alter table public.products
  add column if not exists gender text not null default 'unisex' check (gender in ('women','men','unisex')),
  add column if not exists scent_family text check (scent_family in ('oud','floral','fresh','sweet')),
  add column if not exists notes_top text,
  add column if not exists notes_heart text,
  add column if not exists notes_base text,
  add column if not exists is_new boolean not null default false,
  add column if not exists is_bestseller boolean not null default false,
  add column if not exists is_spotlight boolean not null default false,
  add column if not exists spotlight_tagline text,
  add column if not exists sort_order int not null default 0;

-- REVIEWS: link to a product, optional photo, verified label
alter table public.testimonials
  add column if not exists product_id uuid references public.products(id) on delete set null,
  add column if not exists photo_url text,
  add column if not exists is_verified boolean not null default false;

-- ANNOUNCEMENTS: she switches these on from the admin console
create table if not exists public.announcements (
  id uuid primary key default gen_random_uuid(),
  message text not null,
  link_url text,
  link_label text,
  is_active boolean not null default false,
  starts_at timestamptz,
  ends_at timestamptz,
  created_at timestamptz not null default now()
);

alter table public.announcements enable row level security;

-- Public only sees announcements that are switched on and inside their date window
create policy "Public can read live announcements"
  on public.announcements for select
  using (
    is_active = true
    and (starts_at is null or starts_at <= now())
    and (ends_at is null or ends_at >= now())
  );

grant select on public.announcements to anon, authenticated;
grant all on public.announcements to service_role;