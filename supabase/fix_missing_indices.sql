-- Fix Unindexed Foreign Keys
-- Adding indices to foreign keys improves join performance and prevents locking issues.

-- 1. item_customizations: menu_item_id
CREATE INDEX IF NOT EXISTS idx_item_customizations_menu_item_id ON public.item_customizations(menu_item_id);

-- 2. menu_items: category_id
CREATE INDEX IF NOT EXISTS idx_menu_items_category_id ON public.menu_items(category_id);

-- 3. order_items: menu_item_id
CREATE INDEX IF NOT EXISTS idx_order_items_menu_item_id ON public.order_items(menu_item_id);

-- 4. redemptions: customer_id
CREATE INDEX IF NOT EXISTS idx_redemptions_customer_id ON public.redemptions(customer_id);

-- 5. redemptions: reward_id
CREATE INDEX IF NOT EXISTS idx_redemptions_reward_id ON public.redemptions(reward_id);

-- NOTE on "Unused Indices":
-- The linter reports `idx_orders_phone_number` and `idx_order_items_order_id` as unused.
-- 1. `idx_order_items_order_id`: This IS a foreign key index. It is critical for "ON DELETE CASCADE" operations and joining order_items to orders.
--    Even if it hasn't been "scanned" yet in this session/stats window, REMOVING it would be a mistake for integrity and join performance later.
--    Recommendation: KEEP IT.
-- 2. `idx_orders_phone_number`: This depends on whether you search by phone number often.
--    If you query orders by phone (e.g., admin customer history lookup), keep it.
--    Since this is a young app/session, "unused" statistics can be misleading.
--    Action: We will NOT drop these indices automatically as they provide structural value.
--    Performance guidelines suggest only dropping confirmed useless indices on mature production DBs after long monitoring.

-- We assume the user wants to FIX the warnings about MISSING indices, which are clear wins.
