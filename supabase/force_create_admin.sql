
-- NUCLEAR OPTION: MANUALLY CREATE USER via SQL
-- Only run this if you cannot sign up via the UI.
-- This requires the pgcrypto extension.

CREATE EXTENSION IF NOT EXISTS pgcrypto;

INSERT INTO auth.users (
  instance_id,
  id,
  aud,
  role,
  email,
  encrypted_password,
  email_confirmed_at,
  recovery_sent_at,
  last_sign_in_at,
  raw_app_meta_data,
  raw_user_meta_data,
  created_at,
  updated_at
)
VALUES (
  '00000000-0000-0000-0000-000000000000',
  gen_random_uuid(),
  'authenticated',
  'authenticated',
  'admin_titanzan@gmail.com',
  crypt('titanz123', gen_salt('bf')), -- Password is 'titanz123'
  now(),
  now(),
  now(),
  '{"provider":"email","providers":["email"]}',
  '{"full_name": "Admin Titanz"}',
  now(),
  now()
)
ON CONFLICT (email) DO UPDATE
SET encrypted_password = crypt('titanz123', gen_salt('bf')),
    email_confirmed_at = now();

-- Ensure profile exists
INSERT INTO public.profiles (id, role, full_name, email)
SELECT id, 'admin', 'Admin Titanz', 'admin_titanzan@gmail.com'
FROM auth.users WHERE email = 'admin_titanzan@gmail.com'
ON CONFLICT (id) DO UPDATE SET role = 'admin';
