-- Fix Performance Warnings from Supabase Linter
-- 1. Auth RLS Initialization Plan: Replace auth.uid() or auth.role() with (select auth.uid()) or (select auth.role()) to prevent re-evaluation for every row.
-- 2. Multiple Permissive Policies: Consolidate overlapping policies where possible to avoid redundant checks.

-- 1. Fix Auth RLS Initialization Plan
-- We will update policies to use the cached subquery approach for better performance.

-- Customers
DROP POLICY IF EXISTS "Admin full access customers" ON public.customers;
CREATE POLICY "Admin full access customers" ON public.customers USING ((select auth.role()) = 'authenticated');

-- Loyalty Rewards
DROP POLICY IF EXISTS "Admin full access rewards" ON public.loyalty_rewards;
CREATE POLICY "Admin full access rewards" ON public.loyalty_rewards USING ((select auth.role()) = 'authenticated');

-- Daily Analytics
DROP POLICY IF EXISTS "Admin full access daily_analytics" ON public.daily_analytics;
CREATE POLICY "Admin full access daily_analytics" ON public.daily_analytics USING ((select auth.role()) = 'authenticated');

-- Menu Items
DROP POLICY IF EXISTS "Admin full access menu" ON public.menu_items;
CREATE POLICY "Admin full access menu" ON public.menu_items USING ((select auth.role()) = 'authenticated');

-- Item Customizations
DROP POLICY IF EXISTS "Admin full access item_customizations" ON public.item_customizations;
CREATE POLICY "Admin full access item_customizations" ON public.item_customizations USING ((select auth.role()) = 'authenticated');

-- Item Analytics
DROP POLICY IF EXISTS "Admin full access item_analytics" ON public.item_analytics;
CREATE POLICY "Admin full access item_analytics" ON public.item_analytics USING ((select auth.role()) = 'authenticated');

-- Analytics Events
DROP POLICY IF EXISTS "Admin full access analytics_events" ON public.analytics_events;
CREATE POLICY "Admin full access analytics_events" ON public.analytics_events USING ((select auth.role()) = 'authenticated');

-- Promo Banners
DROP POLICY IF EXISTS "Admin full access promo_banners" ON public.promo_banners;
CREATE POLICY "Admin full access promo_banners" ON public.promo_banners USING ((select auth.role()) = 'authenticated');

-- Store Settings
DROP POLICY IF EXISTS "Admin full access store_settings" ON public.store_settings;
CREATE POLICY "Admin full access store_settings" ON public.store_settings USING ((select auth.role()) = 'authenticated');

-- Order Items
DROP POLICY IF EXISTS "Admin full access order_items" ON public.order_items;
CREATE POLICY "Admin full access order_items" ON public.order_items USING ((select auth.role()) = 'authenticated');

-- Orders
DROP POLICY IF EXISTS "Admin full access orders" ON public.orders;
CREATE POLICY "Admin full access orders" ON public.orders USING ((select auth.role()) = 'authenticated');

-- Redemptions
DROP POLICY IF EXISTS "Public can insert redemptions" ON public.redemptions;
CREATE POLICY "Public can insert redemptions" ON public.redemptions FOR INSERT 
WITH CHECK ((select auth.role()) IN ('anon', 'authenticated'));

-- Also fix previously updated policies to use the optimized select syntax
DROP POLICY IF EXISTS "Public insert customers" ON public.customers;
CREATE POLICY "Public insert customers" ON public.customers FOR INSERT 
WITH CHECK ((select auth.role()) IN ('anon', 'authenticated'));

DROP POLICY IF EXISTS "Public update customers" ON public.customers;
CREATE POLICY "Public update customers" ON public.customers FOR UPDATE 
USING ((select auth.role()) IN ('anon', 'authenticated'));

DROP POLICY IF EXISTS "Public insert order_items" ON public.order_items;
CREATE POLICY "Public insert order_items" ON public.order_items FOR INSERT 
WITH CHECK ((select auth.role()) IN ('anon', 'authenticated'));

DROP POLICY IF EXISTS "Public insert orders" ON public.orders;
CREATE POLICY "Public insert orders" ON public.orders FOR INSERT 
WITH CHECK ((select auth.role()) IN ('anon', 'authenticated'));

DROP POLICY IF EXISTS "Public update orders" ON public.orders;
CREATE POLICY "Public update orders" ON public.orders FOR UPDATE 
USING ((select auth.role()) IN ('anon', 'authenticated'));

DROP POLICY IF EXISTS "Public insert events" ON public.analytics_events;
CREATE POLICY "Public insert events" ON public.analytics_events FOR INSERT 
WITH CHECK ((select auth.role()) IN ('anon', 'authenticated'));


-- 2. Consolidate Multiple Permissive Policies
-- The warning indicates that "Admin full access" often overlaps with "Public read/insert".
-- Since "authenticated" (Admins) are also covered by public policies (often just "true" or "anon/authenticated"), we can simplify.
-- STRATEGY: For tables where "Public" access is already broader than or equal to "Admin" access, we can rely on the Public policy (or a unified one) and Drop the distinct Admin policy for those specific actions to reduce evaluation overhead.

-- HOWEVER, "Admin full access" usually includes DELETE/UPDATE/manage privileges that Public policies don't.
-- The overlap is often on SELECT or INSERT.

-- Option A: Refined Permissions
-- "Admin full access" typically uses `USING (auth.role() = 'authenticated')`.
-- If we have `CREATE POLICY "Public read" ... USING (true)`, this covers admins too.
-- So, for SELECT, we don't strictly need a separate "Admin full access" policy if "Public read" exists and is `USING (true)`.
-- But we DO need Admin access for Insert/Update/Delete which usually isn't public.

-- To fix "Multiple Permissive Policies" on SELECT:
-- We should Modify "Admin full access" to EXCLUDE SELECT if a Public Read policy exists. 
-- OR better: Modify "Admin full access" to be FOR ALL operations EXCEPT SELECT.

-- Analytics Events (Insert Overlap)
-- Public insert events allows (anon, authenticated).
-- Admin full access allows authenticated.
-- Fix: Drop "Admin full access" for INSERT/SELECT if covered by Public. Restrict Admin policy to UPDATE/DELETE.
DROP POLICY IF EXISTS "Admin full access analytics_events" ON public.analytics_events;
-- Re-create as specific policy for management, letting Public policy handle Insert/Select (if public can see everything? No, usually public insert only).
-- Public insert: (anon, auth) -> Covers admin inserting.
-- Public select: None defined here? Assuming only admin reads.
-- If Admin reads: CREATE POLICY "Admin read analytics" ...
-- The warning says: Policies include {"Admin full access analytics_events","Public insert events"}.
-- "Public insert events" is FOR INSERT. "Admin full access" is ALL.
-- Overlap is on INSERT.
-- Fix: Define "Admin full access" for SELECT, UPDATE, DELETE only.
CREATE POLICY "Admin manage analytics_events" ON public.analytics_events FOR SELECT USING ((select auth.role()) = 'authenticated');
CREATE POLICY "Admin modify analytics_events" ON public.analytics_events FOR UPDATE USING ((select auth.role()) = 'authenticated');
CREATE POLICY "Admin delete analytics_events" ON public.analytics_events FOR DELETE USING ((select auth.role()) = 'authenticated');
-- No INSERT policy for Admin needed because "Public insert events" covers (anon, authenticated).

-- Customers Table (Insert/Select/Update Overlap)
-- Public read/insert/update policies exist.
-- Fix: Drop "Admin full access customers", creates separate DELETE policy for admins (the only thing missing from public).
DROP POLICY IF EXISTS "Admin full access customers" ON public.customers;
CREATE POLICY "Admin delete customers" ON public.customers FOR DELETE USING ((select auth.role()) = 'authenticated');
-- Admins can read/insert/update via the Public policies which use `(auth.role() IN ('anon', 'authenticated'))` or `true`.

-- Store Settings (Select Overlap)
-- Public read exists.
-- Fix: Admin needs full access (Update/Insert/Delete). Admin READ is covered by Public Read.
DROP POLICY IF EXISTS "Admin full access store_settings" ON public.store_settings;
CREATE POLICY "Admin write store_settings" ON public.store_settings FOR INSERT WITH CHECK ((select auth.role()) = 'authenticated');
CREATE POLICY "Admin update store_settings" ON public.store_settings FOR UPDATE USING ((select auth.role()) = 'authenticated');
CREATE POLICY "Admin delete store_settings" ON public.store_settings FOR DELETE USING ((select auth.role()) = 'authenticated');

-- Menu Items (Select Overlap)
-- Public read exists.
DROP POLICY IF EXISTS "Admin full access menu" ON public.menu_items;
CREATE POLICY "Admin write menu" ON public.menu_items FOR INSERT WITH CHECK ((select auth.role()) = 'authenticated');
CREATE POLICY "Admin update menu" ON public.menu_items FOR UPDATE USING ((select auth.role()) = 'authenticated');
CREATE POLICY "Admin delete menu" ON public.menu_items FOR DELETE USING ((select auth.role()) = 'authenticated');

-- Order Items (Insert/Select Overlap)
-- Public view/insert exists.
DROP POLICY IF EXISTS "Admin full access order_items" ON public.order_items;
CREATE POLICY "Admin update order_items" ON public.order_items FOR UPDATE USING ((select auth.role()) = 'authenticated');
CREATE POLICY "Admin delete order_items" ON public.order_items FOR DELETE USING ((select auth.role()) = 'authenticated');
-- Admin insert/select covered by Public.

-- Orders (Insert/Select/Update Overlap)
-- Public view/insert/update exists.
-- Only DELETE is exclusive to Admin.
DROP POLICY IF EXISTS "Admin full access orders" ON public.orders;
CREATE POLICY "Admin delete orders" ON public.orders FOR DELETE USING ((select auth.role()) = 'authenticated');

-- Promo Banners (Select Overlap)
DROP POLICY IF EXISTS "Admin full access promo_banners" ON public.promo_banners;
CREATE POLICY "Admin write promo_banners" ON public.promo_banners FOR INSERT WITH CHECK ((select auth.role()) = 'authenticated');
CREATE POLICY "Admin update promo_banners" ON public.promo_banners FOR UPDATE USING ((select auth.role()) = 'authenticated');
CREATE POLICY "Admin delete promo_banners" ON public.promo_banners FOR DELETE USING ((select auth.role()) = 'authenticated');

-- Loyalty Rewards (Select Overlap)
DROP POLICY IF EXISTS "Admin full access rewards" ON public.loyalty_rewards;
CREATE POLICY "Admin write rewards" ON public.loyalty_rewards FOR INSERT WITH CHECK ((select auth.role()) = 'authenticated');
CREATE POLICY "Admin update rewards" ON public.loyalty_rewards FOR UPDATE USING ((select auth.role()) = 'authenticated');
CREATE POLICY "Admin delete rewards" ON public.loyalty_rewards FOR DELETE USING ((select auth.role()) = 'authenticated');

-- Item Customizations (Select Overlap)
DROP POLICY IF EXISTS "Admin full access item_customizations" ON public.item_customizations;
CREATE POLICY "Admin write item_customizations" ON public.item_customizations FOR INSERT WITH CHECK ((select auth.role()) = 'authenticated');
CREATE POLICY "Admin update item_customizations" ON public.item_customizations FOR UPDATE USING ((select auth.role()) = 'authenticated');
CREATE POLICY "Admin delete item_customizations" ON public.item_customizations FOR DELETE USING ((select auth.role()) = 'authenticated');
