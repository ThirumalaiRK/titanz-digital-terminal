
-- Set user as Admin
-- Run this in your Supabase SQL Editor

-- 1. Insert into profiles (if not exists) or update role
INSERT INTO public.profiles (id, role, full_name, email)
VALUES (
  '6419e622-3746-42b7-831d-6cfc34e1c3c0', 
  'admin', 
  'Admin Titanz', 
  'admin_titanzan@gmail.com'
)
ON CONFLICT (id) DO UPDATE
SET role = 'admin',
    email = 'admin_titanzan@gmail.com';  -- Update email just in case

-- 2. Verify settings (Optional, creates store settings if missing)
INSERT INTO public.store_settings (id, store_name, is_store_online)
VALUES (1, 'TITANZ CHICKEN', true)
ON CONFLICT (id) DO NOTHING;
