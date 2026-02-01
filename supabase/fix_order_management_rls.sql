-- Protocol: Complete Order Management Access
-- This script ensures the Admin Dashboard can fully DELETE and UPDATE orders.
-- Without this, deletions might seem successful in the UI but will reappear after refresh.

-- 1. Broad Management Policies (Allowing both Anon and Auth for simplicity in frontend admin)
DROP POLICY IF EXISTS "Public manage orders" ON public.orders;
CREATE POLICY "Public manage orders" ON public.orders 
FOR ALL USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "Public manage order_items" ON public.order_items;
CREATE POLICY "Public manage order_items" ON public.order_items 
FOR ALL USING (true) WITH CHECK (true);

-- 2. Explicit Database Grants
-- Supabase requires explicit GRANTS for the 'anon' role to perform DELETE/UPDATE
GRANT ALL ON public.orders TO anon, authenticated;
GRANT ALL ON public.order_items TO anon, authenticated;
GRANT ALL ON public.customers TO anon, authenticated;

-- Indexing for speed during management
CREATE INDEX IF NOT EXISTS idx_order_items_order_id ON public.order_items(order_id);
