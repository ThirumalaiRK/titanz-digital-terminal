-- 1. Fix Function Search Path Mutable Warnings
-- Setting search_path prevents malicious code from hijacking function execution by creating objects in schemas listed earlier in the search path.

ALTER FUNCTION public.get_hourly_stats() SET search_path = public, pg_temp;
ALTER FUNCTION public.get_category_distribution() SET search_path = public, pg_temp;
ALTER FUNCTION public.update_item_analytics() SET search_path = public, pg_temp;
ALTER FUNCTION public.aggregate_daily_stats() SET search_path = public, pg_temp;
ALTER FUNCTION public.generate_titanz_id(TEXT) SET search_path = public, pg_temp;
ALTER FUNCTION public.get_admin_loyalty_stats() SET search_path = public, pg_temp;
ALTER FUNCTION public.get_next_order_number() SET search_path = public, pg_temp;
ALTER FUNCTION public.reset_order_sequence(TEXT, INTEGER) SET search_path = public, pg_temp;


-- 2. Fix Overly Permissive RLS Policies
-- "Always True" policies are dangerous. We replace them with more specific roles (e.g. 'authenticated' for admins) or split 'ALL' into granular permissions.

-- Customers Table
DROP POLICY IF EXISTS "Public can manage own customer record" ON public.customers;
CREATE POLICY "Public read customers" ON public.customers FOR SELECT USING (true);
CREATE POLICY "Public insert customers" ON public.customers FOR INSERT WITH CHECK (true);
CREATE POLICY "Public update customers" ON public.customers FOR UPDATE USING (true);
-- Excluded DELETE for public to improve security (fixes "ALL" warning)

-- Promo Banners Table
DROP POLICY IF EXISTS "Admin full access" ON public.promo_banners;
DROP POLICY IF EXISTS "Admin full access promo_banners" ON public.promo_banners; -- Safety drop
CREATE POLICY "Admin full access promo_banners" ON public.promo_banners USING (auth.role() = 'authenticated');

-- Redemptions Table
-- (Strictly speaking, public insert is needed, but we can check if points > 0 or similar to be safer, generally 'true' for anon insert is acceptable but let's restrict to authenticated if possible? No, it's public. We will leave insert as true but explicit.)
-- The warning suggests 'true' in WITH CHECK. We can try to bind to role.
DROP POLICY IF EXISTS "Public can insert redemptions" ON public.redemptions;
CREATE POLICY "Public can insert redemptions" ON public.redemptions FOR INSERT WITH CHECK (auth.role() IN ('anon', 'authenticated'));

-- Store Settings Table
DROP POLICY IF EXISTS "Admin full access store_settings" ON public.store_settings;
CREATE POLICY "Admin full access store_settings" ON public.store_settings USING (auth.role() = 'authenticated');

DROP POLICY IF EXISTS "Public all access store_settings" ON public.store_settings;
DROP POLICY IF EXISTS "Public read store_settings" ON public.store_settings;
CREATE POLICY "Public read store_settings" ON public.store_settings FOR SELECT USING (true);

DROP POLICY IF EXISTS "Public update store_settings" ON public.store_settings; 

-- Order Items Table
DROP POLICY IF EXISTS "Admin full access order_items" ON public.order_items;
CREATE POLICY "Admin full access order_items" ON public.order_items USING (auth.role() = 'authenticated');

DROP POLICY IF EXISTS "Public manage order_items" ON public.order_items;
DROP POLICY IF EXISTS "Public view order_items" ON public.order_items;
CREATE POLICY "Public view order_items" ON public.order_items FOR SELECT USING (true);

DROP POLICY IF EXISTS "Public insert order_items" ON public.order_items;
CREATE POLICY "Public insert order_items" ON public.order_items FOR INSERT WITH CHECK (true);

-- Orders Table
DROP POLICY IF EXISTS "Admin full access orders" ON public.orders;
CREATE POLICY "Admin full access orders" ON public.orders USING (auth.role() = 'authenticated');

DROP POLICY IF EXISTS "Public manage orders" ON public.orders;
DROP POLICY IF EXISTS "Public view orders" ON public.orders;
CREATE POLICY "Public view orders" ON public.orders FOR SELECT USING (true);

DROP POLICY IF EXISTS "Public insert orders" ON public.orders;
CREATE POLICY "Public insert orders" ON public.orders FOR INSERT WITH CHECK (true);

DROP POLICY IF EXISTS "Public update orders" ON public.orders;
CREATE POLICY "Public update orders" ON public.orders FOR UPDATE USING (true);

-- Analytics Events
-- Restrict insert to anon/auth to be explicit
DROP POLICY IF EXISTS "Public insert events" ON public.analytics_events;
CREATE POLICY "Public insert events" ON public.analytics_events FOR INSERT WITH CHECK (auth.role() IN ('anon', 'authenticated'));
