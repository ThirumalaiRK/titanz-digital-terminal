
-- Fix RLS Policies for Categories
-- Allow authenticated users (Admins) to manage categories
DROP POLICY IF EXISTS "Admin full access categories" ON public.categories;
CREATE POLICY "Admin full access categories" ON public.categories 
FOR ALL 
TO authenticated 
USING (true) 
WITH CHECK (true);

-- Ensure public can still read
DROP POLICY IF EXISTS "Public read categories" ON public.categories;
CREATE POLICY "Public read categories" ON public.categories 
FOR SELECT 
TO public 
USING (true);
