-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- 
-- 1. ENUMS & TYPES
-- 
CREATE TYPE user_role AS ENUM ('admin', 'customer', 'staff');
CREATE TYPE order_status AS ENUM ('new', 'preparing', 'ready', 'completed', 'cancelled');

--
-- 2. USERS & PROFILES (Auth Related)
--
CREATE TABLE public.profiles (
  id UUID REFERENCES auth.users ON DELETE CASCADE NOT NULL PRIMARY KEY,
  email TEXT,
  full_name TEXT,
  role TEXT DEFAULT 'customer' CHECK (role IN ('admin', 'customer', 'staff')),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Public profiles are viewable by everyone." ON public.profiles FOR SELECT USING (true);
CREATE POLICY "Users can insert their own profile." ON public.profiles FOR INSERT WITH CHECK (auth.uid() = id);
CREATE POLICY "Users can update own profile." ON public.profiles FOR UPDATE USING (auth.uid() = id);

--
-- 3. CUSTOMERS (Loyalty & Order History)
--
CREATE TABLE public.customers (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    full_name TEXT NOT NULL,
    phone_number TEXT,
    email TEXT,
    titanz_id TEXT UNIQUE,
    points_balance INTEGER DEFAULT 0,
    status TEXT DEFAULT 'Active' CHECK (status IN ('Active', 'Blocked', 'Pending')),
    total_orders INTEGER DEFAULT 0,
    last_order TIMESTAMP WITH TIME ZONE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

ALTER TABLE public.customers ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Enable read access for all users" ON public.customers FOR SELECT USING (true);
CREATE POLICY "Enable insert for all users" ON public.customers FOR INSERT WITH CHECK (true);
CREATE POLICY "Enable update for all users" ON public.customers FOR UPDATE USING (true);

--
-- 4. CATEGORIES
--
CREATE TABLE public.categories (
    id TEXT PRIMARY KEY, -- e.g., 'burgers', 'wings'
    name TEXT NOT NULL,
    icon TEXT,
    is_active BOOLEAN DEFAULT true,
    display_order INTEGER DEFAULT 0,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now())
);

ALTER TABLE public.categories ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Public read categories" ON public.categories FOR SELECT USING (true);
CREATE POLICY "Admin full access categories" ON public.categories USING (auth.role() = 'service_role');

--
-- 5. MENU ITEMS
--
CREATE TABLE public.menu_items (
    id TEXT PRIMARY KEY, -- using TEXT ID to support slugs like 'spicy-zinger'
    name TEXT NOT NULL,
    description TEXT,
    price NUMERIC(10,2) NOT NULL,
    image_url TEXT, -- Mapped to 'image' in frontend
    category_id TEXT REFERENCES public.categories(id),
    badge TEXT, -- 'hot', 'new', 'best-seller'
    heat_level INTEGER DEFAULT 0,
    is_available BOOLEAN DEFAULT true,
    prep_time INTEGER DEFAULT 15, -- Mapped to 'basePrepTime'
    batch_settings JSONB, -- { threshold: number, buffer: number }
    variants JSONB, -- JSON array of variants: [{ name: 'Spicy', price: 12.00 }]
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now())
);

ALTER TABLE public.menu_items ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Public read menu_items" ON public.menu_items FOR SELECT USING (true);
CREATE POLICY "Admin full access menu_items" ON public.menu_items USING (auth.role() = 'service_role');

--
-- 6. ITEM CUSTOMIZATIONS
--
CREATE TABLE public.item_customizations (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    menu_item_id TEXT REFERENCES public.menu_items(id) ON DELETE CASCADE,
    name TEXT NOT NULL,
    price NUMERIC(10,2) DEFAULT 0,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now())
);

ALTER TABLE public.item_customizations ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Public read customizations" ON public.item_customizations FOR SELECT USING (true);

--
-- 7. ORDERS
--
CREATE TABLE public.orders (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    customer_id UUID REFERENCES public.customers(id) ON DELETE CASCADE, -- Explicit cascade from migration
    total_amount NUMERIC(10,2) NOT NULL,
    status TEXT DEFAULT 'new', -- 'new', 'preparing', 'ready', 'completed', 'cancelled'
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
    accepted_at TIMESTAMP WITH TIME ZONE,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()),
    estimated_prep_time INTEGER, -- minutes
    order_sequence_number SERIAL
);

ALTER TABLE public.orders ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Enable read for all" ON public.orders FOR SELECT USING (true);
CREATE POLICY "Enable insert for all" ON public.orders FOR INSERT WITH CHECK (true);
CREATE POLICY "Enable update for all" ON public.orders FOR UPDATE USING (true);

--
-- 8. ORDER ITEMS
--
CREATE TABLE public.order_items (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    order_id UUID REFERENCES public.orders(id) ON DELETE CASCADE,
    menu_item_id TEXT REFERENCES public.menu_items(id) ON DELETE SET NULL,
    item_name TEXT NOT NULL, -- Snapshot of name
    quantity INTEGER NOT NULL DEFAULT 1,
    unit_price NUMERIC(10,2) NOT NULL,
    options JSONB, -- Store selected customizations
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now())
);

ALTER TABLE public.order_items ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Enable read for all" ON public.order_items FOR SELECT USING (true);
CREATE POLICY "Enable insert for all" ON public.order_items FOR INSERT WITH CHECK (true);

--
-- 9. LOYALTY REWARDS
--
CREATE TABLE public.loyalty_rewards (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    name TEXT NOT NULL,
    description TEXT,
    points_cost INTEGER NOT NULL,
    image_url TEXT,
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now())
);

ALTER TABLE public.loyalty_rewards ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Public read rewards" ON public.loyalty_rewards FOR SELECT USING (true);

--
-- 10. LOYALTY REDEMPTIONS
--
CREATE TABLE public.loyalty_redemptions (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    customer_id UUID REFERENCES public.customers(id) ON DELETE CASCADE,
    reward_id UUID REFERENCES public.loyalty_rewards(id),
    reward_name TEXT,
    points_cost INTEGER NOT NULL,
    status TEXT DEFAULT 'pending', -- 'pending', 'claimed'
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
    claimed_at TIMESTAMP WITH TIME ZONE
);

ALTER TABLE public.loyalty_redemptions ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Public insert redemptions" ON public.loyalty_redemptions FOR INSERT WITH CHECK (true);
CREATE POLICY "Public read redemptions" ON public.loyalty_redemptions FOR SELECT USING (true);
CREATE POLICY "Public update redemptions" ON public.loyalty_redemptions FOR UPDATE USING (true);

--
-- 11. PROMO BANNERS
--
CREATE TABLE public.promo_banners (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    headline TEXT NOT NULL,
    subtext TEXT,
    image_url TEXT,
    promo_code TEXT,
    is_active BOOLEAN DEFAULT true,
    display_order INTEGER DEFAULT 0,
    expires_at TIMESTAMP WITH TIME ZONE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now())
);

ALTER TABLE public.promo_banners ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Public read promos" ON public.promo_banners FOR SELECT USING (true);

--
-- 12. STORE SETTINGS
--
CREATE TABLE public.store_settings (
    id INTEGER PRIMARY KEY CHECK (id = 1), -- Singleton table
    store_name TEXT DEFAULT 'TITANZ FRIED CHICKEN',
    upi_id TEXT,
    is_store_online BOOLEAN DEFAULT true,
    current_load_mode TEXT DEFAULT 'normal', -- 'normal', 'busy', 'limited'
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now())
);

ALTER TABLE public.store_settings ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Public read settings" ON public.store_settings FOR SELECT USING (true);
CREATE POLICY "Admin update settings" ON public.store_settings FOR UPDATE USING (true);

-- Seed Store Settings
INSERT INTO public.store_settings (id, store_name, is_store_online)
VALUES (1, 'TITANZ FRIED CHICKEN', true)
ON CONFLICT (id) DO NOTHING;

--
-- 13. DAILY SPECIALS
--
CREATE TABLE public.specials (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    menu_item_id TEXT REFERENCES public.menu_items(id) ON DELETE CASCADE,
    headline TEXT NOT NULL,
    description TEXT,
    original_price NUMERIC(10,2),
    promo_price NUMERIC(10,2),
    discount_tag TEXT,
    push_to_homepage BOOLEAN DEFAULT false,
    status TEXT DEFAULT 'active',
    image TEXT,
    expires_at TIMESTAMP WITH TIME ZONE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now())
);

ALTER TABLE public.specials ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Public read specials" ON public.specials FOR SELECT USING (true);

--
-- FUNCTIONS & TRIGGERS
--

-- Profile Auto-Creation Trigger
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.profiles (id, email, full_name, role)
  VALUES (
    new.id, 
    new.email, 
    new.raw_user_meta_data->>'full_name', 
    'customer'
  );
  RETURN new;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE PROCEDURE public.handle_new_user();

-- Realtime Publication
ALTER PUBLICATION supabase_realtime ADD TABLE 
    public.orders, 
    public.order_items, 
    public.customers, 
    public.loyalty_redemptions, 
    public.store_settings;
