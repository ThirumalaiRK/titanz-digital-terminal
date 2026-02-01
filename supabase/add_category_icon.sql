
-- Add icon column to categories table for visual menu navigation
ALTER TABLE public.categories ADD COLUMN IF NOT EXISTS icon TEXT DEFAULT '🍗';

-- Update existing categories with relevant icons
UPDATE public.categories SET icon = '🍗' WHERE id = 'fried_chicken';
UPDATE public.categories SET icon = '🍟' WHERE id = 'fries';
UPDATE public.categories SET icon = '🍔' WHERE id = 'burgers';
UPDATE public.categories SET icon = '🍟' WHERE id = 'loaded_fries';
UPDATE public.categories SET icon = '🥨' WHERE id = 'snacks';
UPDATE public.categories SET icon = '🍳' WHERE id = 'bread_omelette';
UPDATE public.categories SET icon = '🍜' WHERE id = 'maggie';
UPDATE public.categories SET icon = '🍜' WHERE id = 'korean_noodles';
UPDATE public.categories SET icon = '🌯' WHERE id = 'wraps';
UPDATE public.categories SET icon = '🥟' WHERE id = 'momos';
UPDATE public.categories SET icon = '🥪' WHERE id = 'sandwiches';
UPDATE public.categories SET icon = '💰' WHERE id = 'budget_bites';
UPDATE public.categories SET icon = '🍹' WHERE id = 'mojitos';
UPDATE public.categories SET icon = '🥤' WHERE id = 'shakes';
UPDATE public.categories SET icon = '🍱' WHERE id = 'combos';
UPDATE public.categories SET icon = '🔥' WHERE id = 'specials';
UPDATE public.categories SET icon = '🍩' WHERE id = 'desserts';

-- Notify PostgREST to reload schema cache
NOTIFY pgrst, 'reload schema';
