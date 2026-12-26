# Mobile Legends Bijni

Next.js 16 storefront and admin dashboard for Mobile Legends Bijni, backed by **Supabase** (Postgres, Storage bucket `mobiles`, and Supabase Auth).

## Environment Variables

Copy `.env.example` to `.env.local` and set your Supabase credentials:

```bash
NEXT_PUBLIC_SUPABASE_URL=https://your-project-ref.supabase.co
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=sb_publishable_your_key_here
```

## Database & Storage Setup

Schema, RLS policies, and the `mobiles` Storage bucket are versioned in:

- [`supabase/migrations/20261226000000_initial_schema.sql`](supabase/migrations/20261226000000_initial_schema.sql)
- [`supabase/seed.sql`](supabase/seed.sql)

## Admin Auth Setup

Admin routes (`/admin`, product mutations, inquiry reads/updates/deletes, and Storage uploads to `mobiles`) require both:

1. A signed-in Supabase Auth user (Email + Password).
2. A matching row in `public.admin_users`.

After creating your admin user in **Supabase Dashboard → Authentication → Users**, grant admin access in the SQL Editor:

```sql
insert into public.admin_users (user_id, email)
values ('<AUTH_USER_UUID>', '<ADMIN_EMAIL>');
```

## Local Development

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).
