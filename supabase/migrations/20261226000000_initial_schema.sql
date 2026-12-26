-- Mobile Legends Bijni initial schema, RLS policies, and Storage bucket

create or replace function public.set_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

-- Admin membership table (authorization source of truth; no client write policies)
create table if not exists public.admin_users (
  user_id uuid primary key references auth.users(id) on delete cascade,
  email text not null,
  created_at timestamptz not null default now()
);

alter table public.admin_users enable row level security;

create policy "Admins can read own membership"
  on public.admin_users
  for select
  to authenticated
  using ((select auth.uid()) = user_id);

-- Store info singleton
create table if not exists public.store_info (
  id integer primary key default 1 check (id = 1),
  name text not null,
  tagline text not null,
  address text not null,
  city text not null,
  state text not null,
  pincode text not null,
  phone text not null,
  whatsapp text not null,
  email text not null,
  hours_weekday text not null,
  hours_sunday text not null,
  is_mock_data boolean not null default false,
  updated_at timestamptz not null default now()
);

create trigger store_info_set_updated_at
  before update on public.store_info
  for each row execute function public.set_updated_at();

alter table public.store_info enable row level security;

create policy "Public can read store info"
  on public.store_info
  for select
  to anon, authenticated
  using (true);

create policy "Admins can update store info"
  on public.store_info
  for update
  to authenticated
  using (exists (select 1 from public.admin_users where user_id = (select auth.uid())))
  with check (exists (select 1 from public.admin_users where user_id = (select auth.uid())));

create policy "Admins can insert store info"
  on public.store_info
  for insert
  to authenticated
  with check (exists (select 1 from public.admin_users where user_id = (select auth.uid())));

-- Categories
create table if not exists public.categories (
  id text primary key,
  slug text not null unique,
  name text not null,
  description text not null,
  image text not null,
  sort_order integer not null default 0,
  created_at timestamptz not null default now()
);

alter table public.categories enable row level security;

create policy "Public can read categories"
  on public.categories
  for select
  to anon, authenticated
  using (true);

create policy "Admins can insert categories"
  on public.categories
  for insert
  to authenticated
  with check (exists (select 1 from public.admin_users where user_id = (select auth.uid())));

create policy "Admins can update categories"
  on public.categories
  for update
  to authenticated
  using (exists (select 1 from public.admin_users where user_id = (select auth.uid())))
  with check (exists (select 1 from public.admin_users where user_id = (select auth.uid())));

create policy "Admins can delete categories"
  on public.categories
  for delete
  to authenticated
  using (exists (select 1 from public.admin_users where user_id = (select auth.uid())));

-- Brands
create table if not exists public.brands (
  name text primary key,
  created_at timestamptz not null default now()
);

alter table public.brands enable row level security;

create policy "Public can read brands"
  on public.brands
  for select
  to anon, authenticated
  using (true);

create policy "Admins can insert brands"
  on public.brands
  for insert
  to authenticated
  with check (exists (select 1 from public.admin_users where user_id = (select auth.uid())));

create policy "Admins can delete brands"
  on public.brands
  for delete
  to authenticated
  using (exists (select 1 from public.admin_users where user_id = (select auth.uid())));

-- Products
create table if not exists public.products (
  id text primary key,
  slug text not null unique,
  name text not null check (char_length(name) between 2 and 120),
  brand text not null check (char_length(brand) between 1 and 50),
  category_id text not null references public.categories(id) on update cascade on delete restrict,
  price numeric(12, 2) not null check (price > 0 and price <= 1000000),
  mrp numeric(12, 2) not null check (mrp > 0 and mrp <= 1000000),
  stock integer not null default 0 check (stock >= 0 and stock <= 10000),
  featured boolean not null default false,
  badge text check (badge is null or char_length(badge) <= 32),
  short_description text not null check (char_length(short_description) between 4 and 200),
  description text not null check (char_length(description) between 8 and 2000),
  image text not null check (char_length(image) between 1 and 500),
  gallery jsonb not null default '[]'::jsonb,
  variants jsonb not null default '[]'::jsonb,
  specs jsonb not null default '[]'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists products_category_id_idx on public.products (category_id);
create index if not exists products_brand_idx on public.products (brand);
create index if not exists products_featured_idx on public.products (featured) where featured = true;
create index if not exists products_created_at_idx on public.products (created_at desc);

create trigger products_set_updated_at
  before update on public.products
  for each row execute function public.set_updated_at();

alter table public.products enable row level security;

create policy "Public can read products"
  on public.products
  for select
  to anon, authenticated
  using (true);

create policy "Admins can insert products"
  on public.products
  for insert
  to authenticated
  with check (exists (select 1 from public.admin_users where user_id = (select auth.uid())));

create policy "Admins can update products"
  on public.products
  for update
  to authenticated
  using (exists (select 1 from public.admin_users where user_id = (select auth.uid())))
  with check (exists (select 1 from public.admin_users where user_id = (select auth.uid())));

create policy "Admins can delete products"
  on public.products
  for delete
  to authenticated
  using (exists (select 1 from public.admin_users where user_id = (select auth.uid())));

-- Customer inquiries
create table if not exists public.inquiries (
  id text primary key,
  name text not null check (char_length(name) between 2 and 100),
  phone text not null check (char_length(phone) between 8 and 18),
  email text check (email is null or char_length(email) <= 254),
  product_id text references public.products(id) on delete set null,
  product_name text check (product_name is null or char_length(product_name) <= 140),
  variant_label text check (variant_label is null or char_length(variant_label) <= 80),
  message text not null check (char_length(message) between 4 and 1000),
  status text not null default 'new' check (status in ('new', 'contacted', 'closed')),
  created_at timestamptz not null default now()
);

create index if not exists inquiries_product_id_idx on public.inquiries (product_id);
create index if not exists inquiries_status_created_idx on public.inquiries (status, created_at desc);

alter table public.inquiries enable row level security;

create policy "Public can submit inquiries"
  on public.inquiries
  for insert
  to anon, authenticated
  with check (status = 'new');

create policy "Admins can read inquiries"
  on public.inquiries
  for select
  to authenticated
  using (exists (select 1 from public.admin_users where user_id = (select auth.uid())));

create policy "Admins can update inquiries"
  on public.inquiries
  for update
  to authenticated
  using (exists (select 1 from public.admin_users where user_id = (select auth.uid())))
  with check (exists (select 1 from public.admin_users where user_id = (select auth.uid())));

create policy "Admins can delete inquiries"
  on public.inquiries
  for delete
  to authenticated
  using (exists (select 1 from public.admin_users where user_id = (select auth.uid())));

-- Explicit grants for Data API roles (RLS still enforces row-level rules)
grant usage on schema public to anon, authenticated;
grant select on public.store_info, public.categories, public.brands, public.products to anon, authenticated;
grant insert on public.inquiries to anon, authenticated;
grant select, insert, update, delete on public.store_info, public.categories, public.brands, public.products, public.inquiries to authenticated;
grant select on public.admin_users to authenticated;
revoke insert, update, delete on public.admin_users from anon, authenticated;

-- Public Storage bucket for product images ("mobiles")
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'mobiles',
  'mobiles',
  true,
  5242880,
  array['image/jpeg', 'image/png', 'image/webp', 'image/gif', 'image/avif']
)
on conflict (id) do update
set
  public = excluded.public,
  file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;

-- Storage RLS policies for "mobiles" (public bucket serves public URLs without broad SELECT policy)
create policy "Admins can read mobiles objects"
  on storage.objects
  for select
  to authenticated
  using (
    bucket_id = 'mobiles'
    and exists (select 1 from public.admin_users where user_id = (select auth.uid()))
  );

create policy "Admins can upload mobiles objects"
  on storage.objects
  for insert
  to authenticated
  with check (
    bucket_id = 'mobiles'
    and exists (select 1 from public.admin_users where user_id = (select auth.uid()))
  );

create policy "Admins can update mobiles objects"
  on storage.objects
  for update
  to authenticated
  using (
    bucket_id = 'mobiles'
    and exists (select 1 from public.admin_users where user_id = (select auth.uid()))
  )
  with check (
    bucket_id = 'mobiles'
    and exists (select 1 from public.admin_users where user_id = (select auth.uid()))
  );

create policy "Admins can delete mobiles objects"
  on storage.objects
  for delete
  to authenticated
  using (
    bucket_id = 'mobiles'
    and exists (select 1 from public.admin_users where user_id = (select auth.uid()))
  );
