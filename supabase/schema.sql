-- ==============================================================================
-- Engineers Without Borders (EWB) India — MKCE Chapter
-- Supabase PostgreSQL Schema, RLS Policies, Triggers, RPC & Storage Buckets
-- Run this script in the Supabase SQL Editor (Dashboard -> SQL Editor -> New Query)
-- ==============================================================================

-- Enable required extensions
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- ------------------------------------------------------------------------------
-- 1. Custom Enums
-- ------------------------------------------------------------------------------
DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'user_role') THEN
    CREATE TYPE public.user_role AS ENUM ('super_admin', 'treasurer', 'pr_secretary');
  END IF;

  IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'event_status') THEN
    CREATE TYPE public.event_status AS ENUM ('upcoming', 'completed');
  END IF;

  IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'transaction_type') THEN
    CREATE TYPE public.transaction_type AS ENUM ('income', 'expense');
  END IF;

  IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'application_status') THEN
    CREATE TYPE public.application_status AS ENUM ('pending', 'approved', 'rejected');
  END IF;

  IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'feedback_status') THEN
    CREATE TYPE public.feedback_status AS ENUM ('unread', 'reviewed');
  END IF;
END $$;

-- ------------------------------------------------------------------------------
-- 2. Tables
-- ------------------------------------------------------------------------------

-- 2.1 profiles (links to auth.users; role stays NULL until promoted by super_admin)
CREATE TABLE IF NOT EXISTS public.profiles (
  id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  full_name text NOT NULL DEFAULT '',
  email text NOT NULL UNIQUE,
  role public.user_role NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

-- 2.2 team_members (Office Bearers)
CREATE TABLE IF NOT EXISTS public.team_members (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  role text NOT NULL,
  bio text NOT NULL DEFAULT '',
  photo_url text,
  display_order integer NOT NULL DEFAULT 1,
  email text,
  linkedin text,
  updated_at timestamptz NOT NULL DEFAULT now()
);

-- 2.3 events
CREATE TABLE IF NOT EXISTS public.events (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title text NOT NULL,
  category text NOT NULL CHECK (category IN ('Workshop', 'Hackathon', 'Community Service', 'Seminar', 'Technical')),
  event_date timestamptz NOT NULL,
  venue text NOT NULL,
  status public.event_status NOT NULL DEFAULT 'upcoming',
  description text NOT NULL DEFAULT '',
  registration_url text,
  poster_url text,
  brochure_url text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

-- 2.4 event_photos
CREATE TABLE IF NOT EXISTS public.event_photos (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  event_id uuid NOT NULL REFERENCES public.events(id) ON DELETE CASCADE,
  image_url text NOT NULL,
  caption text NOT NULL DEFAULT '',
  created_at timestamptz NOT NULL DEFAULT now()
);

-- 2.5 event_videos
CREATE TABLE IF NOT EXISTS public.event_videos (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  event_id uuid NOT NULL REFERENCES public.events(id) ON DELETE CASCADE,
  label text NOT NULL,
  video_url text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);

-- 2.6 event_prizes
CREATE TABLE IF NOT EXISTS public.event_prizes (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  event_id uuid NOT NULL REFERENCES public.events(id) ON DELETE CASCADE,
  position text NOT NULL,
  winner_name text NOT NULL,
  department text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);

-- 2.7 treasury_transactions
CREATE TABLE IF NOT EXISTS public.treasury_transactions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  type public.transaction_type NOT NULL,
  title text NOT NULL,
  category text NOT NULL,
  amount numeric(12, 2) NOT NULL CHECK (amount > 0),
  transaction_date date NOT NULL DEFAULT CURRENT_DATE,
  event_id uuid REFERENCES public.events(id) ON DELETE SET NULL,
  receipt_url text,
  notes text NOT NULL DEFAULT '',
  added_by uuid REFERENCES public.profiles(id) ON DELETE SET NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);

-- 2.8 certificates
CREATE TABLE IF NOT EXISTS public.certificates (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  cert_id text NOT NULL UNIQUE,
  student_name text NOT NULL,
  department text NOT NULL,
  event_name text NOT NULL,
  issue_date date NOT NULL DEFAULT CURRENT_DATE,
  achievement text NOT NULL DEFAULT 'Participation',
  pdf_url text,
  created_at timestamptz NOT NULL DEFAULT now()
);

-- 2.9 recruitment_applications
CREATE TABLE IF NOT EXISTS public.recruitment_applications (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  reg_no text NOT NULL,
  department text NOT NULL,
  year text NOT NULL,
  email text NOT NULL,
  phone text NOT NULL,
  interests text NOT NULL,
  reason text NOT NULL,
  status public.application_status NOT NULL DEFAULT 'pending',
  created_at timestamptz NOT NULL DEFAULT now()
);

-- 2.10 feedback
CREATE TABLE IF NOT EXISTS public.feedback (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  event_name text NOT NULL,
  rating integer CHECK (rating BETWEEN 1 AND 5),
  message text NOT NULL,
  is_anonymous boolean NOT NULL DEFAULT false,
  submitter_name text,
  status public.feedback_status NOT NULL DEFAULT 'unread',
  created_at timestamptz NOT NULL DEFAULT now()
);

-- 2.11 site_settings
CREATE TABLE IF NOT EXISTS public.site_settings (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  key text NOT NULL UNIQUE,
  value jsonb NOT NULL DEFAULT '{}'::jsonb,
  updated_at timestamptz NOT NULL DEFAULT now()
);

-- ------------------------------------------------------------------------------
-- 3. Indexes
-- ------------------------------------------------------------------------------
CREATE INDEX IF NOT EXISTS idx_events_status_date ON public.events(status, event_date DESC);
CREATE INDEX IF NOT EXISTS idx_events_category ON public.events(category);
CREATE INDEX IF NOT EXISTS idx_event_photos_event_id ON public.event_photos(event_id);
CREATE INDEX IF NOT EXISTS idx_event_videos_event_id ON public.event_videos(event_id);
CREATE INDEX IF NOT EXISTS idx_event_prizes_event_id ON public.event_prizes(event_id);
CREATE INDEX IF NOT EXISTS idx_treasury_date ON public.treasury_transactions(transaction_date DESC);
CREATE INDEX IF NOT EXISTS idx_certificates_cert_id ON public.certificates(upper(cert_id));
CREATE INDEX IF NOT EXISTS idx_recruitment_status ON public.recruitment_applications(status, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_feedback_status ON public.feedback(status, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_team_order ON public.team_members(display_order ASC);

-- ------------------------------------------------------------------------------
-- 4. Updated-at Triggers & Auth Profile Sync
-- ------------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.set_updated_at()
RETURNS trigger
LANGUAGE plpgsql
AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_profiles_updated_at ON public.profiles;
CREATE TRIGGER trg_profiles_updated_at
  BEFORE UPDATE ON public.profiles
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

DROP TRIGGER IF EXISTS trg_team_updated_at ON public.team_members;
CREATE TRIGGER trg_team_updated_at
  BEFORE UPDATE ON public.team_members
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

DROP TRIGGER IF EXISTS trg_events_updated_at ON public.events;
CREATE TRIGGER trg_events_updated_at
  BEFORE UPDATE ON public.events
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

DROP TRIGGER IF EXISTS trg_site_settings_updated_at ON public.site_settings;
CREATE TRIGGER trg_site_settings_updated_at
  BEFORE UPDATE ON public.site_settings
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- Automatically mirror new auth.users rows into profiles with NULL role (zero admin privilege until promoted)
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  INSERT INTO public.profiles (id, full_name, email, role)
  VALUES (
    NEW.id,
    COALESCE(NEW.raw_user_meta_data ->> 'full_name', ''),
    COALESCE(NEW.email, ''),
    NULL
  )
  ON CONFLICT (id) DO NOTHING;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- ------------------------------------------------------------------------------
-- 5. Security-Definer Role Helper Functions (avoids RLS recursion)
-- ------------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.current_user_role()
RETURNS public.user_role
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT role FROM public.profiles WHERE id = auth.uid();
$$;

CREATE OR REPLACE FUNCTION public.has_any_role(allowed_roles public.user_role[])
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT COALESCE(public.current_user_role() = ANY(allowed_roles), false);
$$;

-- Safe aggregated public budget RPC (respects site_settings.public_budget.visible)
CREATE OR REPLACE FUNCTION public.get_public_budget_summary()
RETURNS jsonb
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  is_visible boolean;
  total_income numeric;
  total_expense numeric;
  monthly jsonb;
  by_category jsonb;
BEGIN
  SELECT COALESCE((value ->> 'visible')::boolean, false)
    INTO is_visible
    FROM public.site_settings
   WHERE key = 'public_budget';

  IF NOT COALESCE(is_visible, false) THEN
    RETURN jsonb_build_object('visible', false);
  END IF;

  SELECT
    COALESCE(SUM(CASE WHEN type = 'income' THEN amount ELSE 0 END), 0),
    COALESCE(SUM(CASE WHEN type = 'expense' THEN amount ELSE 0 END), 0)
  INTO total_income, total_expense
  FROM public.treasury_transactions;

  SELECT COALESCE(jsonb_agg(row_to_json(m) ORDER BY m.month), '[]'::jsonb)
  INTO monthly
  FROM (
    SELECT
      to_char(date_trunc('month', transaction_date), 'YYYY-MM') AS month,
      COALESCE(SUM(CASE WHEN type = 'income' THEN amount ELSE 0 END), 0) AS income,
      COALESCE(SUM(CASE WHEN type = 'expense' THEN amount ELSE 0 END), 0) AS expense
    FROM public.treasury_transactions
    GROUP BY date_trunc('month', transaction_date)
    ORDER BY date_trunc('month', transaction_date) ASC
  ) m;

  SELECT COALESCE(jsonb_agg(row_to_json(c) ORDER BY c.total DESC), '[]'::jsonb)
  INTO by_category
  FROM (
    SELECT
      type,
      category,
      COALESCE(SUM(amount), 0) AS total
    FROM public.treasury_transactions
    GROUP BY type, category
  ) c;

  RETURN jsonb_build_object(
    'visible', true,
    'total_income', total_income,
    'total_expense', total_expense,
    'balance', total_income - total_expense,
    'monthly', monthly,
    'by_category', by_category
  );
END;
$$;

GRANT EXECUTE ON FUNCTION public.get_public_budget_summary() TO anon, authenticated;

-- ------------------------------------------------------------------------------
-- 6. Row Level Security (RLS)
-- ------------------------------------------------------------------------------
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.team_members ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.events ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.event_photos ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.event_videos ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.event_prizes ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.treasury_transactions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.certificates ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.recruitment_applications ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.feedback ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.site_settings ENABLE ROW LEVEL SECURITY;

-- 6.1 profiles
CREATE POLICY "Users can read own profile"
  ON public.profiles FOR SELECT
  USING (auth.uid() = id);

CREATE POLICY "Super admins can read all profiles"
  ON public.profiles FOR SELECT
  USING (public.has_any_role(ARRAY['super_admin']::public.user_role[]));

CREATE POLICY "Super admins can manage profiles"
  ON public.profiles FOR ALL
  USING (public.has_any_role(ARRAY['super_admin']::public.user_role[]))
  WITH CHECK (public.has_any_role(ARRAY['super_admin']::public.user_role[]));

-- 6.2 team_members (Public read, super_admin write)
CREATE POLICY "Public read team members"
  ON public.team_members FOR SELECT
  USING (true);

CREATE POLICY "Super admins manage team members"
  ON public.team_members FOR ALL
  USING (public.has_any_role(ARRAY['super_admin']::public.user_role[]))
  WITH CHECK (public.has_any_role(ARRAY['super_admin']::public.user_role[]));

-- 6.3 events (Public read, all office bearer roles write)
CREATE POLICY "Public read events"
  ON public.events FOR SELECT
  USING (true);

CREATE POLICY "Admins manage events"
  ON public.events FOR ALL
  USING (public.has_any_role(ARRAY['super_admin', 'treasurer', 'pr_secretary']::public.user_role[]))
  WITH CHECK (public.has_any_role(ARRAY['super_admin', 'treasurer', 'pr_secretary']::public.user_role[]));

-- 6.4 event_photos
CREATE POLICY "Public read event photos"
  ON public.event_photos FOR SELECT
  USING (true);

CREATE POLICY "Admins manage event photos"
  ON public.event_photos FOR ALL
  USING (public.has_any_role(ARRAY['super_admin', 'treasurer', 'pr_secretary']::public.user_role[]))
  WITH CHECK (public.has_any_role(ARRAY['super_admin', 'treasurer', 'pr_secretary']::public.user_role[]));

-- 6.5 event_videos
CREATE POLICY "Public read event videos"
  ON public.event_videos FOR SELECT
  USING (true);

CREATE POLICY "Admins manage event videos"
  ON public.event_videos FOR ALL
  USING (public.has_any_role(ARRAY['super_admin', 'treasurer', 'pr_secretary']::public.user_role[]))
  WITH CHECK (public.has_any_role(ARRAY['super_admin', 'treasurer', 'pr_secretary']::public.user_role[]));

-- 6.6 event_prizes
CREATE POLICY "Public read event prizes"
  ON public.event_prizes FOR SELECT
  USING (true);

CREATE POLICY "Admins manage event prizes"
  ON public.event_prizes FOR ALL
  USING (public.has_any_role(ARRAY['super_admin', 'treasurer', 'pr_secretary']::public.user_role[]))
  WITH CHECK (public.has_any_role(ARRAY['super_admin', 'treasurer', 'pr_secretary']::public.user_role[]));

-- 6.7 treasury_transactions (ONLY super_admin and treasurer)
CREATE POLICY "Super admins and treasurers read treasury"
  ON public.treasury_transactions FOR SELECT
  USING (public.has_any_role(ARRAY['super_admin', 'treasurer']::public.user_role[]));

CREATE POLICY "Super admins and treasurers manage treasury"
  ON public.treasury_transactions FOR ALL
  USING (public.has_any_role(ARRAY['super_admin', 'treasurer']::public.user_role[]))
  WITH CHECK (public.has_any_role(ARRAY['super_admin', 'treasurer']::public.user_role[]));

-- 6.8 certificates (Public read for verification, super_admin & pr_secretary manage)
CREATE POLICY "Public read certificates"
  ON public.certificates FOR SELECT
  USING (true);

CREATE POLICY "Super admins and PR manage certificates"
  ON public.certificates FOR ALL
  USING (public.has_any_role(ARRAY['super_admin', 'pr_secretary']::public.user_role[]))
  WITH CHECK (public.has_any_role(ARRAY['super_admin', 'pr_secretary']::public.user_role[]));

-- 6.9 recruitment_applications (Public insert only; super_admin & pr_secretary read/manage)
CREATE POLICY "Public submit recruitment applications"
  ON public.recruitment_applications FOR INSERT
  WITH CHECK (true);

CREATE POLICY "Super admins and PR read applications"
  ON public.recruitment_applications FOR SELECT
  USING (public.has_any_role(ARRAY['super_admin', 'pr_secretary']::public.user_role[]));

CREATE POLICY "Super admins and PR update applications"
  ON public.recruitment_applications FOR UPDATE
  USING (public.has_any_role(ARRAY['super_admin', 'pr_secretary']::public.user_role[]))
  WITH CHECK (public.has_any_role(ARRAY['super_admin', 'pr_secretary']::public.user_role[]));

CREATE POLICY "Super admins delete applications"
  ON public.recruitment_applications FOR DELETE
  USING (public.has_any_role(ARRAY['super_admin']::public.user_role[]));

-- 6.10 feedback (Public insert only; super_admin & pr_secretary read/update)
CREATE POLICY "Public submit feedback"
  ON public.feedback FOR INSERT
  WITH CHECK (true);

CREATE POLICY "Super admins and PR read feedback"
  ON public.feedback FOR SELECT
  USING (public.has_any_role(ARRAY['super_admin', 'pr_secretary']::public.user_role[]));

CREATE POLICY "Super admins and PR update feedback"
  ON public.feedback FOR UPDATE
  USING (public.has_any_role(ARRAY['super_admin', 'pr_secretary']::public.user_role[]))
  WITH CHECK (public.has_any_role(ARRAY['super_admin', 'pr_secretary']::public.user_role[]));

CREATE POLICY "Super admins delete feedback"
  ON public.feedback FOR DELETE
  USING (public.has_any_role(ARRAY['super_admin']::public.user_role[]));

-- 6.11 site_settings (Public read, super_admin manage; treasurer can update public_budget key only)
CREATE POLICY "Public read site settings"
  ON public.site_settings FOR SELECT
  USING (true);

CREATE POLICY "Super admins manage site settings"
  ON public.site_settings FOR ALL
  USING (public.has_any_role(ARRAY['super_admin']::public.user_role[]))
  WITH CHECK (public.has_any_role(ARRAY['super_admin']::public.user_role[]));

CREATE POLICY "Treasurer updates public budget setting"
  ON public.site_settings FOR UPDATE
  USING (
    key = 'public_budget'
    AND public.has_any_role(ARRAY['treasurer']::public.user_role[])
  )
  WITH CHECK (
    key = 'public_budget'
    AND public.has_any_role(ARRAY['treasurer']::public.user_role[])
  );

-- ------------------------------------------------------------------------------
-- 7. Storage Buckets & Storage Policies
-- ------------------------------------------------------------------------------
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES
  ('event-media', 'event-media', true, 10485760, ARRAY['image/jpeg', 'image/png', 'image/webp', 'image/gif']),
  ('brochures', 'brochures', true, 20971520, ARRAY['application/pdf']),
  ('team-photos', 'team-photos', true, 5242880, ARRAY['image/jpeg', 'image/png', 'image/webp']),
  ('treasury-receipts', 'treasury-receipts', false, 10485760, ARRAY['image/jpeg', 'image/png', 'image/webp', 'application/pdf']),
  ('certificates', 'certificates', true, 10485760, ARRAY['application/pdf'])
ON CONFLICT (id) DO NOTHING;

-- Public read for public buckets
CREATE POLICY "Public read event-media"
  ON storage.objects FOR SELECT
  USING (bucket_id = 'event-media');

CREATE POLICY "Public read brochures"
  ON storage.objects FOR SELECT
  USING (bucket_id = 'brochures');

CREATE POLICY "Public read team-photos"
  ON storage.objects FOR SELECT
  USING (bucket_id = 'team-photos');

CREATE POLICY "Public read certificates bucket"
  ON storage.objects FOR SELECT
  USING (bucket_id = 'certificates');

-- Role-based write for event-media & brochures
CREATE POLICY "Admins manage event-media"
  ON storage.objects FOR ALL
  USING (
    bucket_id = 'event-media'
    AND public.has_any_role(ARRAY['super_admin', 'treasurer', 'pr_secretary']::public.user_role[])
  )
  WITH CHECK (
    bucket_id = 'event-media'
    AND public.has_any_role(ARRAY['super_admin', 'treasurer', 'pr_secretary']::public.user_role[])
  );

CREATE POLICY "Admins manage brochures"
  ON storage.objects FOR ALL
  USING (
    bucket_id = 'brochures'
    AND public.has_any_role(ARRAY['super_admin', 'treasurer', 'pr_secretary']::public.user_role[])
  )
  WITH CHECK (
    bucket_id = 'brochures'
    AND public.has_any_role(ARRAY['super_admin', 'treasurer', 'pr_secretary']::public.user_role[])
  );

-- Super admin write for team-photos
CREATE POLICY "Super admins manage team-photos"
  ON storage.objects FOR ALL
  USING (
    bucket_id = 'team-photos'
    AND public.has_any_role(ARRAY['super_admin']::public.user_role[])
  )
  WITH CHECK (
    bucket_id = 'team-photos'
    AND public.has_any_role(ARRAY['super_admin']::public.user_role[])
  );

-- Restricted access for treasury-receipts (super_admin & treasurer only)
CREATE POLICY "Treasury roles manage receipts"
  ON storage.objects FOR ALL
  USING (
    bucket_id = 'treasury-receipts'
    AND public.has_any_role(ARRAY['super_admin', 'treasurer']::public.user_role[])
  )
  WITH CHECK (
    bucket_id = 'treasury-receipts'
    AND public.has_any_role(ARRAY['super_admin', 'treasurer']::public.user_role[])
  );

-- Super admin & PR manage certificates PDFs
CREATE POLICY "Super admins and PR manage certificates bucket"
  ON storage.objects FOR ALL
  USING (
    bucket_id = 'certificates'
    AND public.has_any_role(ARRAY['super_admin', 'pr_secretary']::public.user_role[])
  )
  WITH CHECK (
    bucket_id = 'certificates'
    AND public.has_any_role(ARRAY['super_admin', 'pr_secretary']::public.user_role[])
  );

