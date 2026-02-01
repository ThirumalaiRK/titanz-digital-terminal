-- Fix RLS Policies for Guest Checkout
-- This ensures that customers can place orders and track them without authentication.

-- 1. Enable RLS on Orders and Items (Safety Check)
ALTER TABLE public.orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.order_items ENABLE ROW LEVEL SECURITY;

-- 2. Allow Public to INSERT Orders (Guest Checkout)
DROP POLICY IF EXISTS "Public insert orders" ON public.orders;
CREATE POLICY "Public insert orders" ON public.orders 
FOR INSERT WITH CHECK (true);

DROP POLICY IF EXISTS "Public insert order_items" ON public.order_items;
CREATE POLICY "Public insert order_items" ON public.order_items 
FOR INSERT WITH CHECK (true);

-- 3. Allow Public to SELECT Orders (Crucial for Tracking)
-- This allows anyone to view an order if they have the ID (frictionless tracking)
DROP POLICY IF EXISTS "Public read orders" ON public.orders;
CREATE POLICY "Public read orders" ON public.orders 
FOR SELECT USING (true);

DROP POLICY IF EXISTS "Public read order_items" ON public.order_items;
CREATE POLICY "Public read order_items" ON public.order_items 
FOR SELECT USING (true);

-- 4. Allow Admins (Authenticated) full access for management
DROP POLICY IF EXISTS "Admin full access orders" ON public.orders;
CREATE POLICY "Admin full access orders" ON public.orders 
FOR ALL TO authenticated USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "Admin full access order_items" ON public.order_items;
CREATE POLICY "Admin full access order_items" ON public.order_items 
FOR ALL TO authenticated USING (true) WITH CHECK (true);

-- 5. Explicitly Grant access to anon and authenticated roles
-- This is often key for POST requests from the client
GRANT INSERT, SELECT ON public.orders TO anon, authenticated;
GRANT INSERT, SELECT ON public.order_items TO anon, authenticated;
GRANT SELECT ON public.customers TO anon, authenticated;

