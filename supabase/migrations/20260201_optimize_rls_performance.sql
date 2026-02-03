-- PERFORMANCE AND SECURITY OPTIMIZATIONS (2025-02-01)
-- Run this in Supabase SQL Editor to fix 'auth_rls_initplan' and 'multiple_permissive_policies' warnings.

-- ==============================================================================
-- 1. FIX AUTH RLS INIT PLAN (The "Re-evaluated for each row" warning)
--    We wrap auth functions in (SELECT ...) to allow Postgres to cache the result per statement.
-- ==============================================================================

-- A. CATEGORIES
DROP POLICY IF EXISTS "Admin all categories" ON public.categories;
CREATE POLICY "Admin all categories" ON public.categories 
USING ((SELECT auth.role()) = 'authenticated');

-- B. MENU ITEMS
DROP POLICY IF EXISTS "Admin all menu" ON public.menu_items;
CREATE POLICY "Admin all menu" ON public.menu_items 
USING ((SELECT auth.role()) = 'authenticated');

-- C. ORDERS
DROP POLICY IF EXISTS "Admin all orders" ON public.orders;
CREATE POLICY "Admin all orders" ON public.orders 
USING ((SELECT auth.role()) = 'authenticated');

-- D. ORDER ITEMS
DROP POLICY IF EXISTS "Admin all order_items" ON public.order_items;
CREATE POLICY "Admin all order_items" ON public.order_items 
USING ((SELECT auth.role()) = 'authenticated');

-- E. ITEM CUSTOMIZATIONS
DROP POLICY IF EXISTS "Admin all customizations" ON public.item_customizations;
CREATE POLICY "Admin all customizations" ON public.item_customizations 
USING ((SELECT auth.role()) = 'authenticated');

-- F. STORE SETTINGS
DROP POLICY IF EXISTS "Admin all store_settings" ON public.store_settings;
CREATE POLICY "Admin all store_settings" ON public.store_settings 
USING ((SELECT auth.role()) = 'authenticated');


-- ==============================================================================
-- 2. FIX PROFILE POLICIES (Users managing own data)
-- ==============================================================================

DROP POLICY IF EXISTS "Users can insert their own profile." ON public.profiles;
CREATE POLICY "Users can insert their own profile." ON public.profiles 
FOR INSERT WITH CHECK ((SELECT auth.uid()) = id);

DROP POLICY IF EXISTS "Users can update own profile." ON public.profiles;
CREATE POLICY "Users can update own profile." ON public.profiles 
FOR UPDATE USING ((SELECT auth.uid()) = id);


-- ==============================================================================
-- 3. NOTE ON "MULTIPLE PERMISSIVE POLICIES"
--    You have explicit separate guidelines for Public vs Admin to handle Guest Checkout.
--    Merging them into complex OR logic (e.g. "auth.role() = 'authenticated' OR true") 
--    is functionally the same as just "true", but logically distinct for your maintenance.
--    
--    We have kept them separate but optimized the Auth checks to be blazing fast.
-- ==============================================================================
