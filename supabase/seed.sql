-- ==============================================================================
-- Engineers Without Borders (EWB) India — MKCE Chapter
-- Seed Data: 6 Official Office Bearers, Sample Events, Videos, Prizes, Settings,
-- Certificates, and Initial Treasury Ledger
-- Run AFTER supabase/schema.sql
-- ==============================================================================

-- 1. Site Settings
INSERT INTO public.site_settings (key, value)
VALUES
  (
    'impact_stats',
    jsonb_build_object(
      'students_impacted', 1240,
      'events_conducted', 28,
      'community_projects', 14,
      'villages_reached', 9
    )
  ),
  (
    'announcement',
    jsonb_build_object(
      'enabled', true,
      'badge', 'NEW',
      'text', 'Registrations are now open for EcoHack 2027 — Sustainable Water & Energy Hackathon at MKCE Main Auditorium.',
      'link_label', 'Register Now',
      'link_url', '/events'
    )
  ),
  (
    'public_budget',
    jsonb_build_object(
      'visible', true,
      'note', 'Aggregated chapter funds published for student transparency. Bill receipts remain restricted to the Treasurer & Faculty Coordinator.'
    )
  )
ON CONFLICT (key) DO UPDATE SET value = EXCLUDED.value;

-- 2. Official MKCE EWB Office Bearers (6 Members)
DELETE FROM public.team_members;

INSERT INTO public.team_members (name, role, bio, photo_url, display_order, email, linkedin)
VALUES
  (
    'Dr. G.R. Gopinath',
    'Faculty Coordinator',
    'Mentoring student engineers at MKCE to translate classroom fundamentals into high-impact, sustainable rural development initiatives.',
    '/team/dr-g-r-gopinath.jpg',
    1,
    'gopinath.gr@mkce.ac.in',
    'https://www.linkedin.com/'
  ),
  (
    'Giridharan S',
    'President',
    'Leading chapter strategy, industry partnerships, and cross-departmental engineering teams delivering measurable community impact in Karur.',
    '/team/giridharan-s.jpg',
    2,
    'president.ewb@mkce.ac.in',
    'https://www.linkedin.com/'
  ),
  (
    'Kaviyapudhalvan V.S',
    'Vice President',
    'Overseeing project execution, technical mentorship, and collaborative workshops spanning renewable energy, sanitation, and smart agriculture.',
    '/team/kaviyapudhalvan-v-s.jpg',
    3,
    'vp.ewb@mkce.ac.in',
    'https://www.linkedin.com/'
  ),
  (
    'Manish N.S',
    'Secretary',
    'Coordinating chapter operations, event documentation, official reporting, and member recruitment across engineering disciplines.',
    '/team/manish-n-s.jpg',
    4,
    'secretary.ewb@mkce.ac.in',
    'https://www.linkedin.com/'
  ),
  (
    'Kavin Prabhu M',
    'PR Coordinator',
    'Driving outreach, digital storytelling, sponsorship communications, and alumni engagement for EWB India — MKCE Chapter.',
    '/team/kavin-prabhu-m.jpg',
    5,
    'pr.ewb@mkce.ac.in',
    'https://www.linkedin.com/'
  ),
  (
    'Yogesh S',
    'Treasurer',
    'Managing chapter budgeting, grant allocations, transparent expense tracking, and financial audits for all student-led projects.',
    '/team/yogesh-s.jpg',
    6,
    'treasurer.ewb@mkce.ac.in',
    'https://www.linkedin.com/'
  );

-- 3. Sample Events (2 core events + related media, videos & prizes)
WITH inserted_events AS (
  INSERT INTO public.events (
    id, title, category, event_date, venue, status, description, registration_url, poster_url, brochure_url
  )
  VALUES
    (
      '11111111-1111-4111-8111-111111111101',
      'EcoHack 2027: Sustainable Rural Infrastructure',
      'Hackathon',
      (now() + interval '18 days'),
      'MKCE Main Auditorium, Karur',
      'upcoming',
      'A 24-hour flagship engineering hackathon bringing together interdisciplinary student teams to prototype affordable water filtration, solar micro-grid, and smart waste-management solutions tailored for villages around Karur district. Mentored by EWB India alumni and sustainability engineers, top teams receive seed grants to pilot their prototypes.',
      'https://unstop.com/',
      'https://images.unsplash.com/photo-1509391366360-2e959784a276?auto=format&fit=crop&w=1200&q=80',
      NULL
    ),
    (
      '11111111-1111-4111-8111-111111111102',
      'Clean Water & Bio-Sand Filtration Field Drive',
      'Community Service',
      (now() - interval '35 days'),
      'Thalapatti Panchayat & MKCE Civil Lab',
      'completed',
      'Hands-on community deployment where 60+ MKCE student engineers collaborated with local panchayat leaders to install low-cost bio-sand water filters, run TDS/pH water quality audits, and conduct safe-drinking-water awareness sessions for over 220 rural households.',
      NULL,
      'https://images.unsplash.com/photo-1541888946425-d81bb19240f5?auto=format&fit=crop&w=1200&q=80',
      NULL
    )
  ON CONFLICT (id) DO NOTHING
  RETURNING id
)
SELECT count(*) FROM inserted_events;

-- Event Videos
INSERT INTO public.event_videos (event_id, label, video_url)
VALUES
  (
    '11111111-1111-4111-8111-111111111101',
    'Official Teaser — EcoHack 2027',
    'https://www.youtube.com/watch?v=dQw4w9WgXcQ'
  ),
  (
    '11111111-1111-4111-8111-111111111101',
    'Problem Statement Briefing Pack',
    'https://drive.google.com/drive/folders/example-ecohack-briefing'
  ),
  (
    '11111111-1111-4111-8111-111111111102',
    'Field Drive Aftermovie (YouTube)',
    'https://www.youtube.com/watch?v=aqz-KE-bpKQ'
  ),
  (
    '11111111-1111-4111-8111-111111111102',
    'Volunteer Highlights Reel (Instagram)',
    'https://www.instagram.com/reels/example-ewb-mkce/'
  );

-- Event Photos
INSERT INTO public.event_photos (event_id, image_url, caption)
VALUES
  (
    '11111111-1111-4111-8111-111111111102',
    'https://images.unsplash.com/photo-1531206715517-5c0ba140b2b8?auto=format&fit=crop&w=1200&q=80',
    'Student volunteers briefing community members during the field drive'
  ),
  (
    '11111111-1111-4111-8111-111111111102',
    'https://images.unsplash.com/photo-1581092160607-ee22621dd758?auto=format&fit=crop&w=1200&q=80',
    'Water quality testing bench setup at the MKCE Environmental Lab'
  );

-- Event Prizes
INSERT INTO public.event_prizes (event_id, position, winner_name, department)
VALUES
  ('11111111-1111-4111-8111-111111111102', '1st Place — Best Field Prototype', 'Arun Kumar P & Team HydroPure', 'Civil Engineering'),
  ('11111111-1111-4111-8111-111111111102', '2nd Place — Best Sensor Integration', 'Harini S & Team AquaSense', 'ECE'),
  ('11111111-1111-4111-8111-111111111102', 'Best Community Outreach Volunteer', 'Karthikeyan R', 'Mechanical Engineering');

-- 4. Sample Certificates
INSERT INTO public.certificates (cert_id, student_name, department, event_name, issue_date, achievement, pdf_url)
VALUES
  (
    'EWB-MKCE-2026-042',
    'Arun Kumar P',
    'Civil Engineering',
    'Clean Water & Bio-Sand Filtration Field Drive',
    CURRENT_DATE - 20,
    '1st Place — Best Field Prototype',
    NULL
  ),
  (
    'EWB-MKCE-2026-043',
    'Harini S',
    'Electronics & Communication Engineering',
    'Clean Water & Bio-Sand Filtration Field Drive',
    CURRENT_DATE - 20,
    '2nd Place — Best Sensor Integration',
    NULL
  ),
  (
    'EWB-MKCE-2026-044',
    'Divya Dharshini M',
    'Computer Science & Engineering',
    'EcoHack 2027 Pre-Workshop: IoT for Sustainability',
    CURRENT_DATE - 10,
    'Certificate of Excellence',
    NULL
  )
ON CONFLICT (cert_id) DO NOTHING;

-- 5. Sample Treasury Transactions
INSERT INTO public.treasury_transactions (type, title, category, amount, transaction_date, event_id, notes)
VALUES
  ('income', 'Annual Chapter Seed Grant', 'Club Fund', 45000.00, CURRENT_DATE - 90, NULL, 'MKCE Student Affairs annual allocation'),
  ('income', 'GreenGrid Energy Sponsorship', 'Sponsorships', 25000.00, CURRENT_DATE - 55, '11111111-1111-4111-8111-111111111101', 'Gold sponsor contribution for EcoHack 2027'),
  ('income', 'Field Drive Workshop Registration Fees', 'Registration Fees', 12400.00, CURRENT_DATE - 40, '11111111-1111-4111-8111-111111111102', '62 participants x INR 200'),
  ('expense', 'Bio-Sand Filter Drums & Gravel Materials', 'Venue', 18500.00, CURRENT_DATE - 37, '11111111-1111-4111-8111-111111111102', 'Hardware procurement from Karur local suppliers'),
  ('expense', 'Field Drive Refreshments & Water', 'Refreshments', 6200.00, CURRENT_DATE - 35, '11111111-1111-4111-8111-111111111102', 'Lunch packs for 65 volunteers'),
  ('expense', 'Certificates, Banners & Standees', 'Printing', 4800.00, CURRENT_DATE - 32, '11111111-1111-4111-8111-111111111102', 'High-GSM certificates and event flex printing'),
  ('expense', 'Winner Cash Awards & Mementos', 'Prizes', 9500.00, CURRENT_DATE - 30, '11111111-1111-4111-8111-111111111102', 'Trophies and seed grants for top teams');

