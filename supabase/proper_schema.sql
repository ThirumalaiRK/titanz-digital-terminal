-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- ==========================================
-- 1. CATEGORIES
-- ==========================================
CREATE TABLE IF NOT EXISTS public.categories (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    sort_order INTEGER DEFAULT 0,
    icon TEXT DEFAULT '🍗',
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- ==========================================
-- 2. MENU ITEMS
-- ==========================================
CREATE TABLE IF NOT EXISTS public.menu_items (
    id TEXT PRIMARY KEY,
    category_id TEXT REFERENCES public.categories(id),
    name TEXT NOT NULL,
    description TEXT,
    price DECIMAL(10, 2) NOT NULL,
    image_url TEXT,
    badge TEXT,
    heat_level INTEGER DEFAULT 0,
    is_available BOOLEAN DEFAULT true,
    variants JSONB DEFAULT '[]'::jsonb, 
    batch_settings JSONB DEFAULT NULL, 
    base_prep_time INTEGER DEFAULT 10, 
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- ==========================================
-- 3. ITEM CUSTOMIZATIONS
-- ==========================================
CREATE TABLE IF NOT EXISTS public.item_customizations (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    menu_item_id TEXT REFERENCES public.menu_items(id) ON DELETE CASCADE,
    name TEXT NOT NULL,
    price DECIMAL(10, 2) DEFAULT 0.00,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- ==========================================
-- 4. ORDERS
-- ==========================================
CREATE TABLE IF NOT EXISTS public.orders (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    order_number TEXT NOT NULL, 
    customer_name TEXT NOT NULL,
    customer_id UUID, 
    phone_number TEXT,
    status TEXT NOT NULL DEFAULT 'new', 
    payment_status TEXT NOT NULL DEFAULT 'unpaid', 
    payment_method TEXT, 
    total_amount DECIMAL(10, 2) NOT NULL DEFAULT 0.00,
    note TEXT,
    order_type TEXT DEFAULT 'dine_in', 
    estimated_prep_time INTEGER,
    accepted_at TIMESTAMP WITH TIME ZONE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- ==========================================
-- 5. ORDER ITEMS
-- ==========================================
CREATE TABLE IF NOT EXISTS public.order_items (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    order_id UUID REFERENCES public.orders(id) ON DELETE CASCADE,
    menu_item_id TEXT REFERENCES public.menu_items(id),
    item_name TEXT NOT NULL,
    quantity INTEGER NOT NULL DEFAULT 1,
    unit_price DECIMAL(10, 2) NOT NULL,
    customizations JSONB DEFAULT '[]'::jsonb, 
    selected_variant JSONB, 
    notes TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- ==========================================
-- 6. STORE SETTINGS (The Brain)
-- ==========================================
CREATE TABLE IF NOT EXISTS public.store_settings (
    id INTEGER PRIMARY KEY DEFAULT 1,
    store_name TEXT DEFAULT 'TITANZ FRIED CHICKEN',
    upi_id TEXT DEFAULT '',
    address TEXT,
    phone TEXT,
    is_store_online BOOLEAN DEFAULT true,
    current_load_mode TEXT DEFAULT 'normal',
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
    CONSTRAINT single_row CHECK (id = 1)
);

-- CRITICAL FIX: Add missing columns if table already exists
DO $$
BEGIN
    -- Add order_sequence_seed if missing
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'store_settings' AND column_name = 'order_sequence_seed') THEN
        ALTER TABLE public.store_settings ADD COLUMN order_sequence_seed INTEGER DEFAULT 0;
    END IF;

    -- Add auto_throttle_enabled if missing
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'store_settings' AND column_name = 'auto_throttle_enabled') THEN
        ALTER TABLE public.store_settings ADD COLUMN auto_throttle_enabled BOOLEAN DEFAULT true;
    END IF;

    -- Add load_threshold if missing
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'store_settings' AND column_name = 'load_threshold') THEN
        ALTER TABLE public.store_settings ADD COLUMN load_threshold INTEGER DEFAULT 15;
    END IF;

    -- Add voice_settings if missing
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'store_settings' AND column_name = 'voice_settings') THEN
        ALTER TABLE public.store_settings ADD COLUMN voice_settings JSONB DEFAULT '{"enabled": true, "volume": 80}'::jsonb;
    END IF;
END $$;

-- ==========================================
-- 7. FUNCTIONS (RPC)
-- ==========================================

-- A. Get Next Order Number (Thread Safe)
CREATE OR REPLACE FUNCTION public.get_next_order_number()
RETURNS TEXT
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
    next_val INTEGER;
    formatted_id TEXT;
BEGIN
    -- Atomically increment the seed and return the new value
    UPDATE public.store_settings
    SET order_sequence_seed = COALESCE(order_sequence_seed, 0) + 1
    WHERE id = 1
    RETURNING order_sequence_seed INTO next_val;

    -- Fallback insertion if row doesn't exist (Self-healing)
    IF next_val IS NULL THEN
        INSERT INTO public.store_settings (id, order_sequence_seed) VALUES (1, 1);
        next_val := 1;
    END IF;

    -- Format as TNZ-XXX
    formatted_id := 'TNZ-' || LPAD(next_val::TEXT, 3, '0');
    
    RETURN formatted_id;
END;
$$;

-- B. Reset Order Sequence (For Admin Reset Button)
CREATE OR REPLACE FUNCTION public.reset_order_sequence(new_seed INTEGER DEFAULT 0)
RETURNS VOID
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
    UPDATE public.store_settings
    SET order_sequence_seed = new_seed
    WHERE id = 1;
END;
$$;

-- ==========================================
-- 8. INITIAL DATA SEEDING
-- ==========================================

-- Store Settings Init (Using ON CONFLICT to update seed if row exists)
INSERT INTO public.store_settings (id, is_store_online, order_sequence_seed) 
VALUES (1, true, 0)
ON CONFLICT (id) DO UPDATE 
SET order_sequence_seed = COALESCE(public.store_settings.order_sequence_seed, 0);

-- Categories Init (Preserved from your code)
INSERT INTO public.categories (id, name, icon, sort_order) VALUES
('fried_chicken', 'Fried Chicken', '🍗', 1),
('fries', 'Fries', '🍟', 2),
('burgers', 'Between The Buns', '🍔', 3),
('loaded_fries', 'Loaded Fries', '🍟', 4),
('snacks', 'Snacks (Lays/Nachos)', '🥨', 5),
('bread_omelette', 'Bread Omelette', '🍳', 6),
('maggie', 'Maggie', '🍜', 7),
('korean_noodles', 'Korean Noodles', '🍜', 8),
('wraps', 'Wraps (Twist n Roll)', '🌯', 9),
('momos', 'Momos (Fried)', '🥟', 10),
('sandwiches', 'Sandwiches', '🥪', 11),
('budget_bites', 'Budget Bites', '💰', 12),
('mojitos', 'Chill Seduction (Mojitos)', '🍹', 13),
('shakes', 'Thick Shakes', '🥤', 14),
('combos', 'Combos & Buckets', '🍱', 15),
('specials', 'Titanz Special', '🔥', 16),
('desserts', 'Desserts / Extras', '🍩', 17)
ON CONFLICT (id) DO UPDATE SET name = EXCLUDED.name, icon = EXCLUDED.icon, sort_order = EXCLUDED.sort_order;

-- (Keep your Menu Items inserts here, they looked correct)

-- ==========================================
-- 9. SECURITY (RLS)
-- ==========================================
ALTER TABLE public.categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.menu_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.order_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.store_settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.item_customizations ENABLE ROW LEVEL SECURITY;

-- Public READ Access
DROP POLICY IF EXISTS "Public read categories" ON public.categories;
CREATE POLICY "Public read categories" ON public.categories FOR SELECT USING (true);

DROP POLICY IF EXISTS "Public read menu" ON public.menu_items;
CREATE POLICY "Public read menu" ON public.menu_items FOR SELECT USING (true);

DROP POLICY IF EXISTS "Public read item_customizations" ON public.item_customizations;
CREATE POLICY "Public read item_customizations" ON public.item_customizations FOR SELECT USING (true);

DROP POLICY IF EXISTS "Public read store_settings" ON public.store_settings;
CREATE POLICY "Public read store_settings" ON public.store_settings FOR SELECT USING (true);

-- Public WRITE Access (Guest Checkout)
DROP POLICY IF EXISTS "Public insert orders" ON public.orders;
CREATE POLICY "Public insert orders" ON public.orders FOR INSERT WITH CHECK (true);

DROP POLICY IF EXISTS "Public insert order_items" ON public.order_items;
CREATE POLICY "Public insert order_items" ON public.order_items FOR INSERT WITH CHECK (true);

DROP POLICY IF EXISTS "Public read own order" ON public.orders;
CREATE POLICY "Public read own order" ON public.orders FOR SELECT USING (true); -- Simplified for tracking

-- Admin FULL Access (Assume Authenticated)
DROP POLICY IF EXISTS "Admin all categories" ON public.categories;
CREATE POLICY "Admin all categories" ON public.categories USING (auth.role() = 'authenticated');

DROP POLICY IF EXISTS "Admin all menu" ON public.menu_items;
CREATE POLICY "Admin all menu" ON public.menu_items USING (auth.role() = 'authenticated');

DROP POLICY IF EXISTS "Admin all orders" ON public.orders;
CREATE POLICY "Admin all orders" ON public.orders USING (auth.role() = 'authenticated');

DROP POLICY IF EXISTS "Admin all order_items" ON public.order_items;
CREATE POLICY "Admin all order_items" ON public.order_items USING (auth.role() = 'authenticated');

DROP POLICY IF EXISTS "Admin all customizations" ON public.item_customizations;
CREATE POLICY "Admin all customizations" ON public.item_customizations USING (auth.role() = 'authenticated');

DROP POLICY IF EXISTS "Admin all store_settings" ON public.store_settings;
CREATE POLICY "Admin all store_settings" ON public.store_settings USING (auth.role() = 'authenticated');
