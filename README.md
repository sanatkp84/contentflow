# ContentFlow

A premium collaborative project management platform built for YouTube teams and content creators — Linear-grade UI, Supabase-powered backend, deployable on Vercel's free tier.

## Stack

- **Frontend:** React 18, Vite, TypeScript, Tailwind CSS, Framer Motion, React Router, React Hook Form, Lucide Icons
- **Backend:** Supabase (Auth, Postgres, Realtime, Row Level Security)
- **Charts:** Chart.js via react-chartjs-2
- **Calendar:** FullCalendar
- **PDF Reports:** jsPDF + jspdf-autotable
- **Drag & drop:** @hello-pangea/dnd

## 1. Install dependencies

```bash
npm install
```

## 2. Create a Supabase project

1. Go to [supabase.com](https://supabase.com) and create a new project (the free tier is enough).
2. In your project dashboard, open **SQL Editor → New query**, paste the entire contents of [`supabase/schema.sql`](supabase/schema.sql), and run it. This creates all tables, RLS policies, triggers, and seeds the default task categories.
3. Open **Project Settings → API** and copy:
   - **Project URL**
   - **anon public key**
4. Open **Authentication → Providers** and make sure **Email** is enabled. Under **Authentication → URL Configuration**, set the **Site URL** to your local dev URL (`http://localhost:5173`) during development, and to your Vercel domain once deployed. Add both as **Redirect URLs**.

## 3. Configure environment variables

```bash
cp .env.example .env
```

Fill in `.env`:

```
VITE_SUPABASE_URL=https://your-project-ref.supabase.co
VITE_SUPABASE_ANON_KEY=your-anon-key
VITE_APP_NAME=ContentFlow
VITE_COMPANY_NAME=Your Company
```

## 4. Run locally

```bash
npm run dev
```

Visit `http://localhost:5173`, sign up for an account, and you're in. The first user to sign up is auto-assigned the `owner` role; everyone else defaults to `member` (roles can be adjusted directly in the `profiles` table).

## How authentication works

- Users sign up with **username + email + password**. Usernames are enforced unique at both the app layer and the database (`profiles.username` has a unique constraint).
- Users can sign in with **either their email or their username**. Username login is resolved server-side via the `get_email_by_username` Postgres function (a `SECURITY DEFINER` RPC) so the `profiles` table never needs to be publicly readable by anonymous visitors.
- Sessions persist via Supabase's `localStorage`-backed session by default. Unchecking **Remember me** on login switches the session to `sessionStorage` for that browser tab, so it clears when the tab closes.
- Password reset uses Supabase's built-in `resetPasswordForEmail` + `updateUser` flow, redirecting to `/reset-password`.
- All app routes are wrapped in `ProtectedRoute` — no page renders without an active session.

## Task priority engine

Priority is **never** set manually. `src/utils/priority.ts` derives it purely from the deadline:

- `< 24h` → Urgent
- `< 3 days` → High
- `< 7 days` → Medium
- `≥ 7 days` or no deadline → Low

Every list (dashboard, kanban, table, calendar) sorts by the same `sortByUrgency` helper, so the closest deadline always floats to the top automatically.

## Realtime

Tasks, comments, and activity logs all subscribe to Supabase Realtime channels (`postgres_changes`), so kanban moves, new comments, and dashboard activity update live across every connected client without a refresh.

## Database schema

See [`supabase/schema.sql`](supabase/schema.sql) for the full schema:

- `profiles` — user identity, linked 1:1 to `auth.users`
- `tasks` — core task records with category, priority, status, deadline
- `comments` — realtime task comments
- `categories` — seeded content categories
- `activity_logs` — auto-populated via triggers on task insert/update
- `reports` — a record of every generated monthly PDF report

Every table has Row Level Security enabled with policies scoped to authenticated users.

## Deploying to Vercel

1. Push this project to a GitHub repository.
2. In [Vercel](https://vercel.com), click **Add New → Project** and import the repo.
3. Vercel auto-detects Vite — leave the build command as `npm run build` and the output directory as `dist`.
4. Add the environment variables from your `.env` (`VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY`, `VITE_APP_NAME`, `VITE_COMPANY_NAME`) under **Project Settings → Environment Variables**.
5. Deploy. `vercel.json` already includes the SPA rewrite rule so client-side routing works on refresh/direct links.
6. Back in Supabase, add your production Vercel URL to **Authentication → URL Configuration → Redirect URLs** so password reset and email verification links work in production.

## Project structure

```
src/
  components/    reusable UI (ui/, layout/, auth/, tasks/, dashboard/, analytics/, calendar/)
  contexts/      Auth, Theme, Toast providers
  hooks/         realtime data hooks (useTasks, useComments, useActivity, useProfiles)
  lib/           supabase client, constants, cn/date utils
  pages/         route-level screens (auth/, Dashboard, Tasks, Calendar, Analytics, Reports, Settings)
  routes/        ProtectedRoute / PublicOnlyRoute guards
  types/         shared TypeScript types
  utils/         priority engine, PDF report generator
supabase/
  schema.sql     full Postgres schema + RLS policies
```

## Notes on the free-tier build

- Calendar, Analytics, and Reports are code-split with `React.lazy` so the initial bundle stays small — FullCalendar, Chart.js, and jsPDF only load when those routes are visited.
- No server runtime is required; this is a fully static SPA backed directly by Supabase, so it fits comfortably on Vercel's free Hobby plan.
