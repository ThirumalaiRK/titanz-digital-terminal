-- Add Batching Logic to Menu Items
ALTER TABLE public.menu_items 
ADD COLUMN IF NOT EXISTS batch_settings JSONB DEFAULT '{
    "threshold": 0,
    "buffer": 0
}'::jsonb;

-- Ensure base_prep_time is there from previous (just in case)
ALTER TABLE public.menu_items 
ADD COLUMN IF NOT EXISTS base_prep_time INTEGER DEFAULT 0;
