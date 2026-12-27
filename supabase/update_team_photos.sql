-- Quick update to attach the 6 official portrait photos stored in /public/team/
-- Run this in Supabase SQL Editor if you already ran supabase/seed.sql earlier.

UPDATE public.team_members SET photo_url = '/team/dr-g-r-gopinath.jpg' WHERE name = 'Dr. G.R. Gopinath';
UPDATE public.team_members SET photo_url = '/team/giridharan-s.jpg' WHERE name = 'Giridharan S';
UPDATE public.team_members SET photo_url = '/team/kaviyapudhalvan-v-s.jpg' WHERE name = 'Kaviyapudhalvan V.S';
UPDATE public.team_members SET photo_url = '/team/manish-n-s.jpg' WHERE name = 'Manish N.S';
UPDATE public.team_members SET photo_url = '/team/kavin-prabhu-m.jpg' WHERE name = 'Kavin Prabhu M';
UPDATE public.team_members SET photo_url = '/team/yogesh-s.jpg' WHERE name = 'Yogesh S';

-- Make a single shared office bearer Login ID able to access all admin modules simultaneously.
-- First create the user in Supabase Dashboard -> Authentication -> Users -> Add user
-- (e.g. ewb.admin@mkce.ac.in), then run the UPDATE below replacing the email:
-- UPDATE public.profiles
-- SET role = 'super_admin', full_name = 'EWB MKCE Office Bearers (Shared Login)'
-- WHERE email = 'ewb.admin@mkce.ac.in';

