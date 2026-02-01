-- CRITICAL: This script enables Supabase Realtime for the orders table.
-- Without this, the 'Instant Order' and 'Live Tracking' features will NOT work.
-- PLEASE RUN THIS IN YOUR SUPABASE SQL EDITOR.

-- 1. Enable replication for the orders table
ALTER TABLE orders REPLICA IDENTITY FULL;

-- 2. Add the table to the realtime publication
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_publication_tables 
    WHERE pubname = 'supabase_realtime' 
    AND schemaname = 'public' 
    AND tablename = 'orders'
  ) THEN
    -- If the publication doesn't exist yet, create it (safe check)
    IF NOT EXISTS (SELECT 1 FROM pg_publication WHERE pubname = 'supabase_realtime') THEN
      CREATE PUBLICATION supabase_realtime;
    END IF;
    
    ALTER PUBLICATION supabase_realtime ADD TABLE orders;
  END IF;
END $$;

-- 3. Also enable for order_items if needed
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_publication_tables 
    WHERE pubname = 'supabase_realtime' 
    AND schemaname = 'public' 
    AND tablename = 'order_items'
  ) THEN
    ALTER TABLE order_items REPLICA IDENTITY FULL;
    ALTER PUBLICATION supabase_realtime ADD TABLE order_items;
  END IF;
END $$;

-- 4. CRITICAL: Handle RLS for Anonymous Subscriptions
-- Since customers use Titanz ID (not Supabase Auth), we must ensure 
-- the 'anon' role can read orders to receive real-time updates.
ALTER TABLE orders DISABLE ROW LEVEL SECURITY;
ALTER TABLE order_items DISABLE ROW LEVEL SECURITY;

-- Alternatively, if you want to keep RLS on, run these:
-- DROP POLICY IF EXISTS "Allow public read for orders" ON orders;
-- CREATE POLICY "Allow public read for orders" ON orders FOR SELECT USING (true);
-- DROP POLICY IF EXISTS "Allow public read for order_items" ON order_items;
-- CREATE POLICY "Allow public read for order_items" ON order_items FOR SELECT USING (true);

