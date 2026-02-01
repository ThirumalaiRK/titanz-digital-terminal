
-- NUCLEAR OPTION V2: Handle constraints manually
-- This script avoids "ON CONFLICT" errors by checking for existence first.

CREATE EXTENSION IF NOT EXISTS pgcrypto;

DO $$
DECLARE
  v_user_id uuid;
BEGIN
  -- 1. Check if user exists
  SELECT id INTO v_user_id FROM auth.users WHERE email = 'admin_titanzan@gmail.com';

  -- 2. If user exists, update password
  IF v_user_id IS NOT NULL THEN
    UPDATE auth.users
    SET encrypted_password = crypt('titanz123', gen_salt('bf')),
        email_confirmed_at = now()
    WHERE id = v_user_id;
    
  -- 3. If user does NOT exist, insert them
  ELSE
    v_user_id := gen_random_uuid();
    INSERT INTO auth.users (
      instance_id, id, aud, role, email, encrypted_password, email_confirmed_at,
      raw_app_meta_data, raw_user_meta_data, created_at, updated_at
    )
    VALUES (
      '00000000-0000-0000-0000-000000000000',
      v_user_id,
      'authenticated',
      'authenticated',
      'admin_titanzan@gmail.com',
      crypt('titanz123', gen_salt('bf')),
      now(),
      '{"provider":"email","providers":["email"]}',
      '{"full_name": "Admin Titanz"}',
      now(),
      now()
    );
  END IF;

  -- 4. Ensure Profile exists and is Admin
  INSERT INTO public.profiles (id, role, full_name, email)
  VALUES (v_user_id, 'admin', 'Admin Titanz', 'admin_titanzan@gmail.com')
  ON CONFLICT (id) DO UPDATE SET role = 'admin';

END $$;
