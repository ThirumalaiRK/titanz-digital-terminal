-- Order Sequence Management System
-- This script enables professional order numbering (e.g., TNZ-001) and administrative reset controls.

-- 1. Add columns to store_settings
ALTER TABLE public.store_settings 
ADD COLUMN IF NOT EXISTS order_prefix TEXT DEFAULT 'TNZ',
ADD COLUMN IF NOT EXISTS next_order_number INTEGER DEFAULT 1;

-- 2. Atomic function to generate and increment order numbers
-- This uses FOR UPDATE to prevent race conditions during high-volume ordering.
CREATE OR REPLACE FUNCTION public.get_next_order_number()
RETURNS TEXT AS $$
DECLARE
    prefix TEXT;
    num INTEGER;
    formatted_id TEXT;
BEGIN
    -- Select with lock
    SELECT order_prefix, next_order_number INTO prefix, num 
    FROM public.store_settings 
    WHERE id = 1 
    FOR UPDATE;
    
    -- Format: PREFIX-001
    formatted_id := prefix || '-' || LPAD(num::text, 3, '0');
    
    -- Increment for next use
    UPDATE public.store_settings 
    SET next_order_number = next_order_number + 1 
    WHERE id = 1;
    
    RETURN formatted_id;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- 3. Administrative function to reset the counter
CREATE OR REPLACE FUNCTION public.reset_order_sequence(new_prefix TEXT, new_start INTEGER)
RETURNS VOID AS $$
BEGIN
    UPDATE public.store_settings 
    SET order_prefix = COALESCE(new_prefix, order_prefix), 
        next_order_number = COALESCE(new_start, 1) 
    WHERE id = 1;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- 4. Grant access to the functions
GRANT EXECUTE ON FUNCTION public.get_next_order_number() TO anon, authenticated;
GRANT EXECUTE ON FUNCTION public.reset_order_sequence(TEXT, INTEGER) TO authenticated;
