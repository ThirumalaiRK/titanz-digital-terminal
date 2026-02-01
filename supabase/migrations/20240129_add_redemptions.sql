-- Drop table to reset schema if it exists with wrong types (Development only - remove DROP for production updates if preserving data)
DROP TABLE IF EXISTS public.loyalty_redemptions;

-- Create Loyalty Redemptions Table
CREATE TABLE IF NOT EXISTS public.loyalty_redemptions (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    customer_id UUID REFERENCES public.customers(id),
    reward_id UUID REFERENCES public.loyalty_rewards(id),
    reward_name TEXT,
    points_cost INTEGER NOT NULL,
    status TEXT DEFAULT 'pending', -- 'pending', 'claimed'
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
    claimed_at TIMESTAMP WITH TIME ZONE
);

-- Enable RLS
ALTER TABLE public.loyalty_redemptions ENABLE ROW LEVEL SECURITY;

-- Policies
DROP POLICY IF EXISTS "Public insert redemptions" ON public.loyalty_redemptions;
CREATE POLICY "Public insert redemptions" ON public.loyalty_redemptions FOR INSERT WITH CHECK (true);

DROP POLICY IF EXISTS "Public read redemptions" ON public.loyalty_redemptions;
CREATE POLICY "Public read redemptions" ON public.loyalty_redemptions FOR SELECT USING (true);

DROP POLICY IF EXISTS "Public update redemptions" ON public.loyalty_redemptions;
CREATE POLICY "Public update redemptions" ON public.loyalty_redemptions FOR UPDATE USING (true);

-- CRITICAL: Enable Realtime for this table
-- This is often required for 'postgres_changes' to fire on the client
alter publication supabase_realtime add table loyalty_redemptions;
