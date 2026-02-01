-- Update Store Settings Table with Payment and Profile Info
ALTER TABLE public.store_settings 
ADD COLUMN IF NOT EXISTS store_name TEXT DEFAULT 'Fried Chicken Co.',
ADD COLUMN IF NOT EXISTS owner_name TEXT DEFAULT 'Admin',
ADD COLUMN IF NOT EXISTS upi_id TEXT DEFAULT '',
ADD COLUMN IF NOT EXISTS store_contact TEXT DEFAULT '',
ADD COLUMN IF NOT EXISTS store_address TEXT DEFAULT '',
ADD COLUMN IF NOT EXISTS is_payment_enabled BOOLEAN DEFAULT true;

-- Update the default row if it exists
UPDATE public.store_settings 
SET 
    store_name = 'TITANZ CHICKEN',
    owner_name = 'Titanz Admin',
    upi_id = 'titanz@upi',
    store_contact = '+91 9876543210'
WHERE id = 1;

-- Add a column for QR Code URL if needed, or just use the UPI ID to generate it in frontend
ALTER TABLE public.store_settings
ADD COLUMN IF NOT EXISTS upi_qr_code_url TEXT DEFAULT '';
