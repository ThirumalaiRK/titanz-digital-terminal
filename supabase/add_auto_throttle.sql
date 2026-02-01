-- Add Auto-Throttle settings to store_settings
ALTER TABLE public.store_settings 
ADD COLUMN IF NOT EXISTS auto_throttle_enabled BOOLEAN DEFAULT true,
ADD COLUMN IF NOT EXISTS load_threshold INTEGER DEFAULT 15,
ADD COLUMN IF NOT EXISTS current_load_mode TEXT DEFAULT 'normal'; -- normal, busy, limited

-- Update existing row
UPDATE public.store_settings SET 
    auto_throttle_enabled = true,
    load_threshold = 15,
    current_load_mode = 'normal'
WHERE id = 1;
