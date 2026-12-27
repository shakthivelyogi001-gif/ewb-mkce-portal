# EWB India — MKCE Chapter Portal

Official full-stack web portal and club management platform for **Engineers Without Borders (EWB) India — M. Kumarasamy College of Engineering (MKCE) Student Chapter** (Karur, Tamil Nadu).

Built with **Next.js (App Router)**, **React 19**, **TypeScript**, **Tailwind CSS v4**, **Framer Motion**, **Recharts**, **Lucide Icons**, **QRCode**, **PapaParse**, and **Supabase** (PostgreSQL + Auth + Storage + Row Level Security).

---

## Features Overview

### Public Pages
- **`/` (Home):** Hero section, Live Upcoming Event Countdown Timer, Animated Social Impact Counter (editable from Admin), Featured Events Carousel, Announcement Banner, and optional Public Transparent Budget Summary.
- **`/team` (Office Bearers):** Official directory featuring Dr. G.R. Gopinath, Giridharan S, Kaviyapudhalvan V.S, Manish N.S, Kavin Prabhu M, and Yogesh S.
- **`/events` & `/events/[id]`:** Search and filter by status/category, posters, gallery lightbox, PDF brochure viewer & download, dynamic video links (auto-embeds YouTube; styled links for Google Drive & Instagram Reels), prize winners list, and auto-generated QR code PNG download.
- **`/videos`:** Centralized video hub aggregated across all events, filterable by event and year.
- **`/verify`:** Digital certificate verification by Certificate ID (e.g., `EWB-MKCE-2026-042`) with verified badge & PDF/print slip download.
- **`/join`:** Student recruitment application form validated with `react-hook-form` + `zod` and stored in Supabase.
- **`/feedback`:** Star rating feedback & project suggestion box with optional anonymous toggle.

### Protected Admin Dashboard (`/admin`, redirects to `/login`)
- **Role-Based Access Control (RBAC)** enforced in both Next.js middleware (`src/middleware.ts`) and Supabase RLS (`supabase/schema.sql`):
  - **`super_admin`** (Faculty Coordinator & President): Full access to all modules, team directory, site settings, and role management.
  - **`treasurer`** (Yogesh S): Full access to **Treasury & Budget Tracker** (income, expenses, private bill receipts, monthly Recharts charts, CSV export, public budget toggle) + event management.
  - **`pr_secretary`** (PR Coordinator & Secretary): Events, galleries, brochures, certificates (with CSV bulk import), recruitment inbox, and feedback viewer.

---

## Quick Start (macOS Apple Silicon M2)

### 1. Prerequisites
- **Node.js LTS** (v20+ recommended; verify with `node -v`)
- **VS Code / Antigravity**
- A free [Supabase](https://supabase.com) account

### 2. Install Dependencies
```bash
npm install
```

### 3. Configure Supabase
1. Create a new project in the [Supabase Dashboard](https://supabase.com/dashboard).
2. Open **SQL Editor → New Query**, paste the full contents of [`supabase/schema.sql`](./supabase/schema.sql), and click **Run**.
   - This creates all 11 tables, enums, indexes, triggers, helper functions, `get_public_budget_summary()` RPC, RLS policies, and the 5 Storage buckets (`event-media`, `brochures`, `team-photos`, `treasury-receipts`, `certificates`).
3. Open a second SQL query, paste [`supabase/seed.sql`](./supabase/seed.sql), and click **Run** to load the 6 official MKCE EWB office bearers, sample events with videos/prizes, certificates, settings, and initial treasury ledger.

### 4. Set Environment Variables
Copy `.env.local.example` to `.env.local` and fill in your credentials from **Supabase Dashboard → Settings → API**:

```bash
cp .env.local.example .env.local
```

```env
NEXT_PUBLIC_SUPABASE_URL=https://your-project-ref.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-supabase-anon-key
NEXT_PUBLIC_SITE_URL=http://localhost:3000
NEXT_PUBLIC_ENABLE_DEMO_FALLBACK=true
```

> **Tip:** Even before adding `.env.local`, the app runs cleanly in **Demo Preview Mode** (including an interactive RBAC role switcher inside `/admin`) so you can inspect every page immediately.

### 5. Create Your First Super Admin User
1. In **Supabase Dashboard → Authentication → Users → Add user**, create an account (e.g., for Dr. G.R. Gopinath or Giridharan S) with "Auto Confirm User" enabled.
2. Promote that user in **SQL Editor**:
```sql
UPDATE public.profiles
SET role = 'super_admin', full_name = 'Dr. G.R. Gopinath'
WHERE email = 'gopinath.gr@mkce.ac.in';
```
3. Repeat for other office bearers (or assign roles directly from **Admin Panel → Role Management**):
```sql
-- Treasurer
UPDATE public.profiles SET role = 'treasurer', full_name = 'Yogesh S' WHERE email = 'treasurer.ewb@mkce.ac.in';

-- PR Coordinator / Secretary
UPDATE public.profiles SET role = 'pr_secretary', full_name = 'Manish N.S' WHERE email = 'secretary.ewb@mkce.ac.in';
```

### 6. Run Locally
```bash
npm run dev
```
Visit [http://localhost:3000](http://localhost:3000) for the public portal and [http://localhost:3000/admin](http://localhost:3000/admin) for the club management dashboard.

---

## Bulk Certificate CSV Import Format
In **Admin Panel → Certificates**, upload a CSV file with these headers:
```csv
cert_id,student_name,dept,event_name,issue_date,achievement
EWB-MKCE-2027-001,Arun Kumar P,Civil Engineering,EcoHack 2027,2027-01-20,1st Place
```

---

## Deploying to Vercel
1. Push this repository to GitHub (make sure `.env.local` is NOT committed — it is in `.gitignore`).
2. Import the repo into [Vercel](https://vercel.com/new).
3. Add the environment variables from `.env.local` in **Vercel Project Settings → Environment Variables** (set `NEXT_PUBLIC_SITE_URL` to your deployed Vercel domain so event QR codes use your live URL, and set `NEXT_PUBLIC_ENABLE_DEMO_FALLBACK=false` for strict production enforcement).
4. Click **Deploy**.
5. In **Supabase Dashboard → Authentication → URL Configuration**, add your Vercel domain to **Site URL** and **Redirect URLs**.

---

## Project Structure
```text
├── supabase/
│   ├── schema.sql              # Tables, enums, triggers, RLS, RPC, storage buckets
│   └── seed.sql                # 6 MKCE office bearers, sample events, videos, prizes
├── src/
│   ├── middleware.ts           # Route protection for /admin & /login
│   ├── types/database.ts       # Shared TypeScript interfaces
│   ├── lib/
│   │   ├── data.ts             # Server-side Supabase loaders + demo fallback
│   │   ├── demo-data.ts        # Built-in preview seed data
│   │   ├── utils.ts            # Formatters, YouTube parser, RBAC helpers
│   │   └── supabase/           # client.ts, server.ts, middleware.ts, storage.ts
│   ├── components/             # Public UI + /admin modular managers
│   └── app/                    # App Router pages (/, /team, /events, /videos, /verify, /join, /feedback, /login, /admin)
└── .env.local.example
```

