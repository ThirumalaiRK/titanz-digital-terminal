-- Add prep_time to menu_items
ALTER TABLE public.menu_items ADD COLUMN IF NOT EXISTS prep_time INTEGER DEFAULT 10;

-- Set some items as complex for demonstration
UPDATE public.menu_items
SET prep_time = 20
WHERE category_id IN ('combos', 'buckets', 'burgers', 'wraps');
