        -- Enhancement for Customers table
        ALTER TABLE public.customers ADD COLUMN IF NOT EXISTS email TEXT;
        ALTER TABLE public.customers ADD COLUMN IF NOT EXISTS status TEXT DEFAULT 'Active';
        ALTER TABLE public.customers ADD COLUMN IF NOT EXISTS avatar_url TEXT;

        -- Update RLS for new columns
        -- (Assuming RLS is already active, these columns will follow existing policies)
