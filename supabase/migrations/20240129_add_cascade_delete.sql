-- Add CASCADE delete to orders and loyalty_redemptions
-- This ensures that when a customer is deleted, their orders and redemptions are also deleted.

-- Drop existing constraints if they exist (to be safe and replace them)
ALTER TABLE public.orders
DROP CONSTRAINT IF EXISTS orders_customer_id_fkey;

ALTER TABLE public.orders
ADD CONSTRAINT orders_customer_id_fkey
FOREIGN KEY (customer_id)
REFERENCES public.customers(id)
ON DELETE CASCADE;

ALTER TABLE public.loyalty_redemptions
DROP CONSTRAINT IF EXISTS loyalty_redemptions_customer_id_fkey;

ALTER TABLE public.loyalty_redemptions
ADD CONSTRAINT loyalty_redemptions_customer_id_fkey
FOREIGN KEY (customer_id)
REFERENCES public.customers(id)
ON DELETE CASCADE;
