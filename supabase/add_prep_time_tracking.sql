-- Add preparation tracking to orders
ALTER TABLE public.orders 
ADD COLUMN IF NOT EXISTS estimated_prep_time INTEGER DEFAULT 0,
ADD COLUMN IF NOT EXISTS accepted_at TIMESTAMP WITH TIME ZONE;

-- Grant permissions (if not already handled by broadly permissive scripts)
GRANT ALL ON TABLE public.orders TO anon, authenticated;
