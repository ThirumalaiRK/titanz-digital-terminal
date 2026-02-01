-- Update Orders table to support Loyalty System
-- This adds the necessary identity link for backend analytics and point tracking.

DO $$ 
BEGIN
    -- 1. Add customer_id to orders for loyalty linking
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'orders' AND column_name = 'customer_id') THEN
        ALTER TABLE public.orders ADD COLUMN customer_id UUID REFERENCES public.customers(id) ON DELETE SET NULL;
    END IF;

    -- 2. Add phone_number to orders for identity-light tracking
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'orders' AND column_name = 'phone_number') THEN
        ALTER TABLE public.orders ADD COLUMN phone_number TEXT;
    END IF;
END $$;

-- Create an index to speed up loyalty queries
CREATE INDEX IF NOT EXISTS idx_orders_customer_id ON public.orders(customer_id);
CREATE INDEX IF NOT EXISTS idx_orders_phone_number ON public.orders(phone_number);
