-- POLICY OVERLAP FIXES (2025-02-01)
-- Run this in Supabase SQL Editor to resolve "Multiple Permissive Policies" warnings.
-- Strategy: Use "Public" policies for shared access types (Read/Insert) and "Admin" policies ONLY for exclusive actions (Delete/Update).
-- This removes redundant checks where 'authenticated' users are already covered by 'public' (true) policies.

-- ==============================================================================
-- 1. CATEGORIES
-- ==============================================================================
DROP POLICY IF EXISTS "Admin all categories" ON public.categories;
DROP POLICY IF EXISTS "Public read categories" ON public.categories;

-- Public: Read Only
CREATE POLICY "Public read categories" ON public.categories FOR SELECT USING (true);
-- Admin: Modify (Insert, Update, Delete)
CREATE POLICY "Admin manage categories" ON public.categories 
FOR ALL USING ((SELECT auth.role()) = 'authenticated') 
WITH CHECK ((SELECT auth.role()) = 'authenticated');
-- (Note: Overlap on SELECT is minor here if we use ALL, but to be strict for linter:)
-- Actually, let's splits Admin actions to avoid SELECT overlap
DROP POLICY IF EXISTS "Admin manage categories" ON public.categories;
CREATE POLICY "Admin insert categories" ON public.categories FOR INSERT WITH CHECK ((SELECT auth.role()) = 'authenticated');
CREATE POLICY "Admin update categories" ON public.categories FOR UPDATE USING ((SELECT auth.role()) = 'authenticated');
CREATE POLICY "Admin delete categories" ON public.categories FOR DELETE USING ((SELECT auth.role()) = 'authenticated');


-- ==============================================================================
-- 2. MENU ITEMS
-- ==============================================================================
-- Drop potential duplicates
DROP POLICY IF EXISTS "Admin all menu" ON public.menu_items;
DROP POLICY IF EXISTS "Admin delete menu" ON public.menu_items;
DROP POLICY IF EXISTS "Admin update menu" ON public.menu_items;
DROP POLICY IF EXISTS "Admin write menu" ON public.menu_items;
DROP POLICY IF EXISTS "Public read menu" ON public.menu_items;

-- Public: Read
CREATE POLICY "Public read menu" ON public.menu_items FOR SELECT USING (true);
-- Admin: Write
CREATE POLICY "Admin insert menu" ON public.menu_items FOR INSERT WITH CHECK ((SELECT auth.role()) = 'authenticated');
CREATE POLICY "Admin update menu" ON public.menu_items FOR UPDATE USING ((SELECT auth.role()) = 'authenticated');
CREATE POLICY "Admin delete menu" ON public.menu_items FOR DELETE USING ((SELECT auth.role()) = 'authenticated');


-- ==============================================================================
-- 3. ITEM CUSTOMIZATIONS
-- ==============================================================================
DROP POLICY IF EXISTS "Admin all customizations" ON public.item_customizations;
DROP POLICY IF EXISTS "Admin delete item_customizations" ON public.item_customizations;
DROP POLICY IF EXISTS "Admin update item_customizations" ON public.item_customizations;
DROP POLICY IF EXISTS "Admin write item_customizations" ON public.item_customizations;
DROP POLICY IF EXISTS "Public read item_customizations" ON public.item_customizations;

CREATE POLICY "Public read item_customizations" ON public.item_customizations FOR SELECT USING (true);
CREATE POLICY "Admin insert item_customizations" ON public.item_customizations FOR INSERT WITH CHECK ((SELECT auth.role()) = 'authenticated');
CREATE POLICY "Admin update item_customizations" ON public.item_customizations FOR UPDATE USING ((SELECT auth.role()) = 'authenticated');
CREATE POLICY "Admin delete item_customizations" ON public.item_customizations FOR DELETE USING ((SELECT auth.role()) = 'authenticated');


-- ==============================================================================
-- 4. STORE SETTINGS
-- ==============================================================================
DROP POLICY IF EXISTS "Admin all store_settings" ON public.store_settings;
DROP POLICY IF EXISTS "Admin delete store_settings" ON public.store_settings;
DROP POLICY IF EXISTS "Admin update store_settings" ON public.store_settings;
DROP POLICY IF EXISTS "Admin write store_settings" ON public.store_settings;
DROP POLICY IF EXISTS "Public read store_settings" ON public.store_settings;

CREATE POLICY "Public read store_settings" ON public.store_settings FOR SELECT USING (true);
CREATE POLICY "Admin insert store_settings" ON public.store_settings FOR INSERT WITH CHECK ((SELECT auth.role()) = 'authenticated');
CREATE POLICY "Admin update store_settings" ON public.store_settings FOR UPDATE USING ((SELECT auth.role()) = 'authenticated');
CREATE POLICY "Admin delete store_settings" ON public.store_settings FOR DELETE USING ((SELECT auth.role()) = 'authenticated');


-- ==============================================================================
-- 5. ORDERS (Guest Checkout Enabled)
-- ==============================================================================
-- Drop duplicates
DROP POLICY IF EXISTS "Admin all orders" ON public.orders;
DROP POLICY IF EXISTS "Admin delete orders" ON public.orders;
DROP POLICY IF EXISTS "Public insert orders" ON public.orders;
DROP POLICY IF EXISTS "Public read own order" ON public.orders;
DROP POLICY IF EXISTS "Public view orders" ON public.orders;
DROP POLICY IF EXISTS "Public update orders" ON public.orders;
DROP POLICY IF EXISTS "Enable read for all" ON public.orders;
DROP POLICY IF EXISTS "Enable insert for all" ON public.orders;
DROP POLICY IF EXISTS "Enable update for all" ON public.orders;

-- Public: Read, Insert, Update (Permissive for Guest Flow)
CREATE POLICY "Public read orders" ON public.orders FOR SELECT USING (true);
CREATE POLICY "Public insert orders" ON public.orders FOR INSERT WITH CHECK (true);
CREATE POLICY "Public update orders" ON public.orders FOR UPDATE USING (true);

-- Admin: Delete (Only Admin can delete)
CREATE POLICY "Admin delete orders" ON public.orders FOR DELETE USING ((SELECT auth.role()) = 'authenticated');
-- (Admin uses Public policies for Select/Insert/Update, no redundant policy needed)


-- ==============================================================================
-- 6. ORDER ITEMS
-- ==============================================================================
DROP POLICY IF EXISTS "Admin all order_items" ON public.order_items;
DROP POLICY IF EXISTS "Admin delete order_items" ON public.order_items;
DROP POLICY IF EXISTS "Admin update order_items" ON public.order_items;
DROP POLICY IF EXISTS "Public insert order_items" ON public.order_items;
DROP POLICY IF EXISTS "Public view order_items" ON public.order_items;
DROP POLICY IF EXISTS "Enable read for all" ON public.order_items;
DROP POLICY IF EXISTS "Enable insert for all" ON public.order_items;

-- Public: Read, Insert
CREATE POLICY "Public read order_items" ON public.order_items FOR SELECT USING (true);
CREATE POLICY "Public insert order_items" ON public.order_items FOR INSERT WITH CHECK (true);

-- Admin: Update, Delete (Guests shouldn't update items after placement? Or can they?)
-- Assuming basic flow: Public can't update items once placed (mostly). Admin might need to.
CREATE POLICY "Admin update order_items" ON public.order_items FOR UPDATE USING ((SELECT auth.role()) = 'authenticated');
CREATE POLICY "Admin delete order_items" ON public.order_items FOR DELETE USING ((SELECT auth.role()) = 'authenticated');

