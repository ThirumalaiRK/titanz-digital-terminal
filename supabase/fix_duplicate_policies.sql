-- Fix Duplicate Public Policies
-- The linter reports that we have duplicate overlapping policies for the same action (SELECT).
-- specifically: "Public read order_items" AND "Public view order_items".
-- and: "Public read orders" AND "Public view orders".
-- We should keep only one of them to improve performance.

-- 1. Order Items: Drop "Public read order_items", keep "Public view order_items"
DROP POLICY IF EXISTS "Public read order_items" ON public.order_items;
-- Ensure "Public view order_items" exists (re-create to be safe and use optimized syntax)
DROP POLICY IF EXISTS "Public view order_items" ON public.order_items;
CREATE POLICY "Public view order_items" ON public.order_items FOR SELECT USING (true);


-- 2. Orders: Drop "Public read orders", keep "Public view orders"
DROP POLICY IF EXISTS "Public read orders" ON public.orders;
-- Ensure "Public view orders" exists
DROP POLICY IF EXISTS "Public view orders" ON public.orders;
CREATE POLICY "Public view orders" ON public.orders FOR SELECT USING (true);

-- 3. Just in case there are other redundancies mentioned earlier that weren't fully cleared:
-- Ensure "Public read access" on promo_banners is the only public one (previous admin overlap was fixed, but let's confirm public side is clean).
-- (No specific duplicate public warnings were shown for promo_banners, only Admin vs Public).

-- Double check other tables for "Public read" vs "Public view" naming conflicts if any.
-- Based on logs, it's just orders and order_items.
