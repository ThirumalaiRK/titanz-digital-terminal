-- Update Schema for Cooking Intelligence & Voice Announcements

-- 1. Update store_settings table
ALTER TABLE public.store_settings 
ADD COLUMN IF NOT EXISTS cooking_settings JSONB DEFAULT '{
    "basePrepTime": 8,
    "rushMultiplier": 1.4,
    "quantityThreshold": 3,
    "bufferPerItem": 1.5
}'::jsonb,
ADD COLUMN IF NOT EXISTS voice_settings JSONB DEFAULT '{
    "enabled": true,
    "volume": 75,
    "includeOrderNumber": true,
    "includeItemSummary": true,
    "readSpecialNotes": false
}'::jsonb;

-- 2. Update menu_items table
ALTER TABLE public.menu_items 
ADD COLUMN IF NOT EXISTS base_prep_time INTEGER DEFAULT 0;

-- 3. Update order_items table (Snapshot for history)
ALTER TABLE public.order_items 
ADD COLUMN IF NOT EXISTS base_prep_time INTEGER DEFAULT 0;

-- 4. Ensure RLS allows the new columns
-- (Usually select * handles this, but good to be sure)
DROP POLICY IF EXISTS "Public read store_settings" ON public.store_settings;
CREATE POLICY "Public read store_settings" ON public.store_settings FOR SELECT USING (true);

-- 5. Force update row 1 with defaults if columns were just added
UPDATE public.store_settings
SET 
  cooking_settings = COALESCE(cooking_settings, '{
    "basePrepTime": 8,
    "rushMultiplier": 1.4,
    "quantityThreshold": 3,
    "bufferPerItem": 1.5
  }'::jsonb),
  voice_settings = COALESCE(voice_settings, '{
    "enabled": true,
    "volume": 75,
    "includeOrderNumber": true,
    "includeItemSummary": true,
    "readSpecialNotes": false
  }'::jsonb)
WHERE id = 1;
