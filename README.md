# Debug Tracker

GTM / GA4 tracking debug collaboration tool — analyst, dev agency, and client roles with threaded conversations, screenshot uploads, and round-based issue tracking.

## Stack

- **Next.js 15** (App Router, Server Actions)
- **Supabase** — Postgres + Auth (magic link) + Storage (screenshots)
- **Vercel** — hosting

---

## Setup

### 1. Clone and install

```bash
git clone <your-repo>
cd debug-tracker
npm install
```

### 2. Create a Supabase project

Go to [supabase.com](https://supabase.com) → New project (free tier is fine).

### 3. Run the schema

In your Supabase dashboard → **SQL Editor** → **New query**, paste the entire contents of `supabase/schema.sql` and run it.

This creates all tables, RLS policies, triggers, and the screenshots storage bucket.

### 4. Configure environment variables

```bash
cp .env.local.example .env.local
```

Fill in `.env.local`:

```
NEXT_PUBLIC_SUPABASE_URL=https://YOUR_PROJECT.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
NEXT_PUBLIC_SITE_URL=http://localhost:3000
```

Find your URL and anon key in Supabase → **Settings → API**.

### 5. Configure Supabase Auth

In Supabase → **Authentication → URL Configuration**:

- **Site URL**: `http://localhost:3000` (or your Vercel URL in production)
- **Redirect URLs**: add `http://localhost:3000/auth/callback` and `https://your-app.vercel.app/auth/callback`

### 6. Run locally

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

---

## Deploy to Vercel

1. Push the repo to GitHub
2. Import in Vercel → add environment variables:
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   - `NEXT_PUBLIC_SITE_URL` (your Vercel URL, e.g. `https://debug-tracker.vercel.app`)
3. Deploy

Then update Supabase Auth redirect URLs to include your production URL.

---

## Role system

| Role | Can do |
|------|--------|
| **Analyst** | Log issues, verify fixes, attach screenshots, invite members, create rounds |
| **Dev agency** | Update status, post responses, attach screenshots |
| **Client** | Read-only — simplified status labels, progress overview, no technical fields |

### Status transitions

- **Analyst** can move: `FIXED → VERIFIED` or `FIXED → OPEN` (send back)
- **Dev** can move from `OPEN` or `IN_PROGRESS` to: `IN_PROGRESS`, `FIXED`, `WON'T FIX`, `WORKAROUND`, `NEEDS_CLARIFICATION`

---

## Project structure

```
app/
  auth/
    callback/route.ts      — Magic link handler
    signout/route.ts       — Sign out
  login/page.tsx           — Magic link login
  projects/
    page.tsx               — Projects list
    NewProjectButton.tsx
    [id]/
      page.tsx             — Rounds list for a project
      members/
        page.tsx           — Member management (analyst only)
        InviteForm.tsx
      rounds/
        [roundId]/
          page.tsx         — Main tracker view (server)
          IssueListClient.tsx — Interactive list + detail panel
          NewIssueModal.tsx
          ClientOverview.tsx

components/
  Thread.tsx               — Activity thread renderer
  ComposeBox.tsx           — Message + screenshot + status compose
  ui/
    StatusBadge.tsx
    SeverityBadge.tsx

lib/
  actions.ts               — All server actions (data mutations)
  constants.ts             — Status/severity/role config
  types.ts                 — TypeScript types
  supabase/
    client.ts              — Browser client
    server.ts              — Server client

supabase/
  schema.sql               — Full DB schema + RLS + storage
```

---

## Screenshots

Screenshots are stored in Supabase Storage (`screenshots` bucket, private). Signed URLs are generated server-side and expire after 1 hour. The bucket is not public — files are only accessible to authenticated project members.
