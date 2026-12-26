-- Newsletter subscribers, Customer reviews, and Homepage spotlight slides

create table if not exists public.newsletter_subscribers (
  id uuid primary key default gen_random_uuid(),
  email text not null unique check (char_length(email) between 5 and 254),
  created_at timestamptz not null default now()
);

create index if not exists newsletter_subscribers_created_at_idx
  on public.newsletter_subscribers (created_at desc);

alter table public.newsletter_subscribers enable row level security;

create policy "Public can subscribe to newsletter"
  on public.newsletter_subscribers
  for insert
  to anon, authenticated
  with check (true);

create policy "Admins can read newsletter subscribers"
  on public.newsletter_subscribers
  for select
  to authenticated
  using (exists (select 1 from public.admin_users where user_id = (select auth.uid())));

create policy "Admins can delete newsletter subscribers"
  on public.newsletter_subscribers
  for delete
  to authenticated
  using (exists (select 1 from public.admin_users where user_id = (select auth.uid())));

-- Customer reviews shown on homepage
create table if not exists public.reviews (
  id text primary key,
  author_name text not null check (char_length(author_name) between 2 and 80),
  role text not null default 'Verified Buyer' check (char_length(role) <= 60),
  quote text not null check (char_length(quote) between 8 and 500),
  rating integer not null default 5 check (rating between 1 and 5),
  display_date text not null default 'Recent' check (char_length(display_date) <= 40),
  published boolean not null default true,
  sort_order integer not null default 0,
  created_at timestamptz not null default now()
);

create index if not exists reviews_sort_order_idx
  on public.reviews (sort_order asc, created_at desc);

alter table public.reviews enable row level security;

create policy "Anon can read published reviews"
  on public.reviews
  for select
  to anon
  using (published = true);

create policy "Authenticated can read published or admin all reviews"
  on public.reviews
  for select
  to authenticated
  using (
    published = true
    or exists (select 1 from public.admin_users where user_id = (select auth.uid()))
  );

create policy "Admins can insert reviews"
  on public.reviews
  for insert
  to authenticated
  with check (exists (select 1 from public.admin_users where user_id = (select auth.uid())));

create policy "Admins can update reviews"
  on public.reviews
  for update
  to authenticated
  using (exists (select 1 from public.admin_users where user_id = (select auth.uid())))
  with check (exists (select 1 from public.admin_users where user_id = (select auth.uid())));

create policy "Admins can delete reviews"
  on public.reviews
  for delete
  to authenticated
  using (exists (select 1 from public.admin_users where user_id = (select auth.uid())));

-- Homepage spotlight carousel slides
create table if not exists public.spotlight_slides (
  id text primary key,
  title text not null check (char_length(title) between 2 and 80),
  subtitle text not null check (char_length(subtitle) between 2 and 120),
  image text not null check (char_length(image) between 1 and 500),
  alt text not null check (char_length(alt) between 2 and 160),
  learn_href text not null check (char_length(learn_href) between 1 and 300),
  buy_href text not null check (char_length(buy_href) between 1 and 300),
  sort_order integer not null default 0,
  active boolean not null default true,
  created_at timestamptz not null default now()
);

create index if not exists spotlight_slides_sort_order_idx
  on public.spotlight_slides (sort_order asc, created_at desc);

alter table public.spotlight_slides enable row level security;

create policy "Anon can read active spotlight slides"
  on public.spotlight_slides
  for select
  to anon
  using (active = true);

create policy "Authenticated can read active or admin all spotlight slides"
  on public.spotlight_slides
  for select
  to authenticated
  using (
    active = true
    or exists (select 1 from public.admin_users where user_id = (select auth.uid()))
  );

create policy "Admins can insert spotlight slides"
  on public.spotlight_slides
  for insert
  to authenticated
  with check (exists (select 1 from public.admin_users where user_id = (select auth.uid())));

create policy "Admins can update spotlight slides"
  on public.spotlight_slides
  for update
  to authenticated
  using (exists (select 1 from public.admin_users where user_id = (select auth.uid())))
  with check (exists (select 1 from public.admin_users where user_id = (select auth.uid())));

create policy "Admins can delete spotlight slides"
  on public.spotlight_slides
  for delete
  to authenticated
  using (exists (select 1 from public.admin_users where user_id = (select auth.uid())));

-- Grants for Data API roles
grant insert on public.newsletter_subscribers to anon, authenticated;
grant select, delete on public.newsletter_subscribers to authenticated;
grant select on public.reviews, public.spotlight_slides to anon, authenticated;
grant insert, update, delete on public.reviews, public.spotlight_slides to authenticated;

-- Seed existing homepage reviews and spotlight slides
insert into public.reviews (id, author_name, role, quote, rating, display_date, published, sort_order) values
  ('rev-1', 'Arjun Boro (Sample)', 'Verified Buyer', 'Bought my new 5G phone from Mobile Legends Bijni last month. Sealed box, honest pricing, and quick data transfer from my old device.', 5, '2 weeks ago', true, 0),
  ('rev-2', 'Sneha Roy (Sample)', 'Verified Buyer', 'EMI paperwork took less than 20 minutes and the staff patiently explained all camera features before I picked the final model.', 5, '1 month ago', true, 1),
  ('rev-3', 'Rohan Das (Sample)', 'Verified Buyer', 'Best place in Bijni for original fast chargers, earbuds, and upgrades. Got a fair exchange value on my previous smartphone.', 5, '2 months ago', true, 2)
on conflict (id) do nothing;

insert into public.spotlight_slides (id, title, subtitle, image, alt, learn_href, buy_href, sort_order, active) values
  ('slide-iphone-17-pro', 'iPhone 17 Pro', 'Hello, Apple Intelligence.', '/images/ref/spotlight-iphone.webp', 'iPhone 17 Pro macro camera module', '/catalog/apple-iphone-17-pro', '/catalog?brand=Apple', 0, true),
  ('slide-galaxy-s26-ultra', 'Galaxy S26 Ultra', 'Galaxy AI', '/images/ref/spotlight-galaxy.webp', 'Samsung Galaxy S26 Ultra camera and stylus', '/catalog/samsung-galaxy-s26-ultra-5g', '/catalog?brand=Samsung', 1, true)
on conflict (id) do nothing;
