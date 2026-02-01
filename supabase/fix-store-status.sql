-- Fix Store Settings RLS Policies
-- Run this script in your Supabase SQL Editor to fix the store status persistence issue

-- Drop existing policies
DROP POLICY IF EXISTS "Admin full access store_settings" ON public.store_settings;
DROP POLICY IF EXISTS "Public read store_settings" ON public.store_settings;
DROP POLICY IF EXISTS "Public update store_settings" ON public.store_settings;

-- Create new policies that allow everyone to read and update
-- (In production, you should restrict UPDATE to authenticated users only)

-- Allow everyone to read store settings
CREATE POLICY "Public read store_settings" 
ON public.store_settings 
FOR SELECT 
USING (true);

-- Allow everyone to update store settings
-- NOTE: In production, change this to: USING (auth.role() = 'authenticated')
CREATE POLICY "Public update store_settings" 
ON public.store_settings 
FOR UPDATE 
USING (true) 
WITH CHECK (true);

-- Allow everyone full access (for development)
CREATE POLICY "Public all access store_settings" 
ON public.store_settings 
FOR ALL 
USING (true) 
WITH CHECK (true);

-- Verify the store_settings table has a row
-- If this returns no rows, the table is empty and needs initialization
SELECT * FROM public.store_settings;

-- If the above query returns no rows, run this:
INSERT INTO public.store_settings (id, is_store_online) 
VALUES (1, true)
ON CONFLICT (id) DO NOTHING;

-- Verify the insert worked
SELECT * FROM public.store_settings;

-- Test update (should work now)
UPDATE public.store_settings 
SET is_store_online = false 
WHERE id = 1;

-- Check the result
SELECT * FROM public.store_settings;

-- Set it back to online
UPDATE public.store_settings 
SET is_store_online = true 
WHERE id = 1;

-- Final verification
SELECT * FROM public.store_settings;
