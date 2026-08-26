# Clipa

A real, working two-sided marketplace: brands launch clip-for-pay campaigns,
clippers submit clips and get paid on verified views, and an admin panel
approves accounts, campaigns, updates view counts, and tracks payouts.

Built with Next.js (App Router, TypeScript, Tailwind CSS 4) and Supabase
(Postgres, Auth, Row Level Security). No Base44, no vendor lock-in — this is
your codebase, plain source files, deployable anywhere that runs Next.js.

## What's real vs. what's manual (read this before you show it to anyone)

- **View counts are entered by hand** (in `/admin`), not pulled automatically
  from TikTok/Instagram/YouTube. Those platforms require an approved
  developer app to pull view counts via API, which takes time to get and
  isn't something to fake. The `last_view_check` timestamp on every clip
  makes it transparent to brands and clippers that counts are checked
  periodically, not live.
- **Payouts to clippers are manual.** The admin panel tracks who's owed what
  and lets you mark a payout as paid once you've sent it (bank transfer,
  PayPal, whatever you use) — it doesn't move money itself.
- **Stripe is wired up for brands paying in** (`app/api/checkout/route.ts`)
  but not yet connected to a button anywhere in the UI — campaigns can be
  created and funded manually while you validate the model. Wire it in once
  you're ready to require real payment before a campaign goes live (the
  comment at the top of that file explains exactly what to change).

None of this is a shortcut taken to look finished — it's the honest MVP
scope: the two things worth automating first (matching brands to clippers,
and giving both sides a real dashboard) are done for real; the two things
that need either platform API approval or handling real money (view
tracking, payouts) are deliberately manual until you have volume that
justifies automating them.

## 1. Create a Supabase project

1. Go to [supabase.com](https://supabase.com), create a free project.
2. In the dashboard, go to **SQL Editor**, paste the entire contents of
   `supabase/schema.sql`, and run it. This creates every table, the
   row-level-security policies, and a trigger that auto-creates a profile
   row whenever someone signs up.
3. Go to **Settings → API** and copy the **Project URL** and the
   **anon public key**.

## 2. Configure environment variables

Copy `.env.local.example` to `.env.local` and fill in the two Supabase
values from step 1:

```
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
```

Leave `STRIPE_SECRET_KEY` blank unless you're wiring up the checkout route.

## 3. Run it locally

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## 4. Make yourself the first admin

Sign up through the app once (as either role — it doesn't matter, you're
about to override it). Then in Supabase's SQL Editor, run:

```sql
update profiles set role = 'admin' where email = 'you@example.com';
```

Log out and back in. You'll now land on `/admin` and can approve the next
real brand and clipper who sign up.

## 5. Deploy

The easiest path is [Vercel](https://vercel.com) (made by the same team as
Next.js, free tier is enough to start):

1. Push this project to a GitHub repo.
2. Import it in Vercel.
3. Add the same two `NEXT_PUBLIC_SUPABASE_*` environment variables in
   Vercel's project settings.
4. Deploy. Vercel builds and hosts it — no server to manage.

Your Supabase project is already live and reachable from anywhere, so no
separate backend deploy step is needed.

## Project structure

```
app/
  page.tsx                  landing page
  (auth)/login, signup      auth pages
  brand/                    brand dashboard, campaign create/detail
  clipper/                  clipper dashboard, campaign browse/submit
  admin/                    approval queues, view-count tool, payouts
  api/checkout/             Stripe Checkout stub (not yet wired to a button)
lib/
  actions/                  server actions (the actual read/write logic)
  supabase/                 browser + server Supabase clients, auth middleware
  types.ts                  shared TypeScript types mirroring the schema
supabase/schema.sql         full database schema + RLS policies
```

## What to build next, roughly in order

1. Get through steps 1–4 above and confirm the full loop works end to end:
   sign up as a brand, get yourself approved as admin, approve the brand,
   create a campaign, approve the campaign, sign up as a clipper, get that
   approved too, submit a clip, approve it as the brand, update its view
   count as admin, and mark a payout paid.
2. Swap the `mailto:` link in the clipper dashboard's payout request for
   your real contact process once you're running this for real people.
3. Once you're pulling in real campaigns and it's worth the setup time, look
   into TikTok's, Meta's, and YouTube's official APIs for pulling view
   counts automatically instead of typing them into `/admin` by hand.
4. Wire the Stripe checkout route into the campaign creation flow once
   you want brands to fund campaigns with a card instead of manually.
