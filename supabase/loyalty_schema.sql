-- Titanz Loyalty System Schema

-- 1. Customers Table (Phone-linked Identity)
CREATE TABLE IF NOT EXISTS public.customers (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    phone_number TEXT UNIQUE NOT NULL,
    titanz_id TEXT UNIQUE NOT NULL,
    full_name TEXT,
    points_balance INTEGER DEFAULT 0,
    whatsapp_opt_in BOOLEAN DEFAULT false,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- 2. Loyalty Rewards Catalog
CREATE TABLE IF NOT EXISTS public.loyalty_rewards (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    name TEXT NOT NULL,
    description TEXT,
    points_cost INTEGER NOT NULL,
    image_url TEXT,
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- 3. Redemptions Log
CREATE TABLE IF NOT EXISTS public.redemptions (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    customer_id UUID REFERENCES public.customers(id) ON DELETE CASCADE,
    reward_id UUID REFERENCES public.loyalty_rewards(id),
    points_spent INTEGER NOT NULL,
    status TEXT DEFAULT 'pending', -- 'pending', 'completed'
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- 4. Enable RLS
ALTER TABLE public.customers ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.loyalty_rewards ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.redemptions ENABLE ROW LEVEL SECURITY;

-- 5. Policies
CREATE POLICY "Public can view active rewards" ON public.loyalty_rewards FOR SELECT USING (is_active = true);
CREATE POLICY "Public can manage own customer record" ON public.customers FOR ALL USING (true);
CREATE POLICY "Public can insert redemptions" ON public.redemptions FOR INSERT WITH CHECK (true);
CREATE POLICY "Admin full access customers" ON public.customers USING (auth.role() = 'authenticated');
CREATE POLICY "Admin full access rewards" ON public.loyalty_rewards USING (auth.role() = 'authenticated');

-- 6. Helper Function: Generate Titanz ID
-- Format: TITANZ-XXXX-YYYY (where X is masked phone parts, Y is random)
CREATE OR REPLACE FUNCTION generate_titanz_id(phone TEXT) 
RETURNS TEXT AS $$
DECLARE
    clean_phone TEXT;
    masked_phone TEXT;
    random_part TEXT;
BEGIN
    clean_phone := regexp_replace(phone, '\D', '', 'g');
    masked_phone := substring(clean_phone from length(clean_phone)-3 for 4);
    random_part := upper(substring(md5(random()::text) from 1 for 4));
    RETURN 'TITANZ-' || masked_phone || '-' || random_part;
END;
$$ LANGUAGE plpgsql;

-- 7. Update Store Settings for Loyalty Toggle
ALTER TABLE public.store_settings 
ADD COLUMN IF NOT EXISTS is_loyalty_enabled BOOLEAN DEFAULT true;

-- 8. Seed Initial Rewards
INSERT INTO public.loyalty_rewards (name, points_cost, description) VALUES
('Free Masala Fries', 50, 'Crispy fries with secret Titanz spice mix'),
('3pc Chicken Wings', 150, 'Our famous crispy wings'),
('Zinger Combo Meal', 300, 'The ultimate hunger crusher'),
('Full Family Bucket', 1000, 'Locked reward for our top MVPs')
ON CONFLICT DO NOTHING;
