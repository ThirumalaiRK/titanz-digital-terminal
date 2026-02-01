
-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- 1. Categories Table
CREATE TABLE IF NOT EXISTS public.categories (
    id TEXT PRIMARY KEY, -- e.g. 'combos', 'buckets'
    name TEXT NOT NULL,
    sort_order INTEGER DEFAULT 0,
    icon TEXT DEFAULT '🍗',
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- 2. Menu Items Table
CREATE TABLE IF NOT EXISTS public.menu_items (
    id TEXT PRIMARY KEY, -- using string IDs from data e.g. 'titan-spicy-bucket'
    category_id TEXT REFERENCES public.categories(id),
    name TEXT NOT NULL,
    description TEXT,
    price DECIMAL(10, 2) NOT NULL,
    image_url TEXT,
    badge TEXT, -- 'hot', 'best-seller', 'new', 'spicy'
    heat_level INTEGER DEFAULT 0,
    is_available BOOLEAN DEFAULT true,
    variants JSONB DEFAULT '[]'::jsonb, 
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Ensure columns exist if table was already created
DO $$
BEGIN
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'menu_items' AND column_name = 'variants') THEN
        ALTER TABLE public.menu_items ADD COLUMN variants JSONB DEFAULT '[]'::jsonb;
    END IF;
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'menu_items' AND column_name = 'is_available') THEN
        ALTER TABLE public.menu_items ADD COLUMN is_available BOOLEAN DEFAULT true;
    END IF;
END $$;

-- 3. Item Customizations (Add-ons like 'Extra Cheese')
CREATE TABLE IF NOT EXISTS public.item_customizations (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    menu_item_id TEXT REFERENCES public.menu_items(id) ON DELETE CASCADE,
    name TEXT NOT NULL,
    price DECIMAL(10, 2) DEFAULT 0.00,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- 4. Orders Table
CREATE TABLE IF NOT EXISTS public.orders (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    order_number TEXT NOT NULL, -- e.g. '#88'
    customer_name TEXT NOT NULL,
    status TEXT NOT NULL DEFAULT 'new', -- new, preparing, ready, completed, cancelled
    payment_status TEXT NOT NULL DEFAULT 'unpaid', -- paid, unpaid
    total_amount DECIMAL(10, 2) NOT NULL DEFAULT 0.00,
    note TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- 5. Order Items Table
CREATE TABLE IF NOT EXISTS public.order_items (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    order_id UUID REFERENCES public.orders(id) ON DELETE CASCADE,
    menu_item_id TEXT REFERENCES public.menu_items(id),
    item_name TEXT NOT NULL,
    quantity INTEGER NOT NULL DEFAULT 1,
    unit_price DECIMAL(10, 2) NOT NULL,
    customizations JSONB DEFAULT '[]'::jsonb, 
    selected_variant JSONB, -- Stores selected variant e.g. {"name": "3 pcs", "price": 70}
    notes TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- 6. Store Settings
CREATE TABLE IF NOT EXISTS public.store_settings (
    id INTEGER PRIMARY KEY DEFAULT 1,
    is_store_online BOOLEAN DEFAULT true,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
    CONSTRAINT single_row CHECK (id = 1)
);

-- Insert TITANZ Categories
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

-- Insert Store Settings
INSERT INTO public.store_settings (id, is_store_online) VALUES (1, true)
ON CONFLICT (id) DO NOTHING;

-- Insert TITANZ Menu Items
-- Fried Chicken
INSERT INTO public.menu_items (id, category_id, name, price, variants) VALUES
('wings', 'fried_chicken', 'Chicken Wings', 70, '[{"name": "3 pcs", "price": 70}, {"name": "5 pcs", "price": 120}]'::jsonb),
('lollipop', 'fried_chicken', 'Chicken Lollipop', 90, '[{"name": "2 pcs", "price": 90}, {"name": "4 pcs", "price": 150}]'::jsonb),
('strips', 'fried_chicken', 'Chicken Strips', 80, '[{"name": "3 pcs", "price": 80}, {"name": "6 pcs", "price": 160}]'::jsonb),
('popcorn', 'fried_chicken', 'Crispy Chicken Popcorn', 70, '[{"name": "Medium", "price": 70}, {"name": "Large", "price": 120}]'::jsonb)
ON CONFLICT (id) DO UPDATE SET price = EXCLUDED.price, variants = EXCLUDED.variants, name = EXCLUDED.name;

-- Fries
INSERT INTO public.menu_items (id, category_id, name, price) VALUES
('french_fries', 'fries', 'French Fries', 59),
('peri_peri_fries', 'fries', 'Peri Peri Fries', 69),
('magic_masala_fries', 'fries', 'Magic Masala Fries', 59),
('cheesy_fries', 'fries', 'Cheesy Fries', 79)
ON CONFLICT (id) DO UPDATE SET price = EXCLUDED.price, name = EXCLUDED.name;

-- Burgers
INSERT INTO public.menu_items (id, category_id, name, price) VALUES
('mini_burgers', 'burgers', 'Mini Burgers (4 pcs)', 119),
('classic_zinger', 'burgers', 'Classic Zinger Burger', 99),
('chicken_cheese_burger', 'burgers', 'Chicken Cheese Burger', 119),
('tandoori_burger', 'burgers', 'Tandoori Chicken Burger', 119),
('bbq_burger', 'burgers', 'BBQ Chicken Burger', 119)
ON CONFLICT (id) DO UPDATE SET price = EXCLUDED.price, name = EXCLUDED.name;

-- Loaded Fries
INSERT INTO public.menu_items (id, category_id, name, price) VALUES
('veg_loaded', 'loaded_fries', 'Veg Loaded Fries', 69),
('veg_cheese_loaded', 'loaded_fries', 'Veg Cheese Loaded Fries', 79),
('chicken_loaded', 'loaded_fries', 'Chicken Loaded Fries', 99),
('chicken_cheese_loaded', 'loaded_fries', 'Chicken Cheese Loaded Fries', 119)
ON CONFLICT (id) DO UPDATE SET price = EXCLUDED.price, name = EXCLUDED.name;

-- Snacks
INSERT INTO public.menu_items (id, category_id, name, price) VALUES
('lays_chicken', 'snacks', 'Lays Chicken', 79),
('lays_cheese_chicken', 'snacks', 'Lays Cheese Chicken', 89),
('nachos_chicken', 'snacks', 'Nachos Chicken', 89),
('nachos_cheese_chicken', 'snacks', 'Nachos Cheese Chicken', 99),
('kurkure_chicken', 'snacks', 'Kurkure Chicken', 89)
ON CONFLICT (id) DO UPDATE SET price = EXCLUDED.price, name = EXCLUDED.name;

-- Bread Omelette
INSERT INTO public.menu_items (id, category_id, name, price) VALUES
('classic_bread_omelette', 'bread_omelette', 'Classic Bread Omelette', 49),
('chicken_bread_omelette', 'bread_omelette', 'Chicken Bread Omelette', 69),
('chicken_cheese_bread_omelette', 'bread_omelette', 'Chicken Cheese Bread Omelette', 79)
ON CONFLICT (id) DO UPDATE SET price = EXCLUDED.price, name = EXCLUDED.name;

-- Maggie
INSERT INTO public.menu_items (id, category_id, name, price) VALUES
('veg_maggie', 'maggie', 'Veg Maggie', 50),
('egg_maggie', 'maggie', 'Egg Maggie', 60),
('cheese_maggie', 'maggie', 'Cheese Maggie', 70),
('peri_peri_maggie', 'maggie', 'Peri Peri Maggie', 60),
('chicken_maggie', 'maggie', 'Chicken Maggie', 80),
('chicken_cheese_maggie', 'maggie', 'Chicken Cheese Maggie', 100)
ON CONFLICT (id) DO UPDATE SET price = EXCLUDED.price, name = EXCLUDED.name;

-- Korean Noodles
INSERT INTO public.menu_items (id, category_id, name, price) VALUES
('spicy_veg_noodles', 'korean_noodles', 'Hot & Spicy Veg Noodles', 70),
('kimchi_noodles', 'korean_noodles', 'Kimchi Noodles', 70),
('cheese_noodles', 'korean_noodles', 'Cheese Noodles', 90),
('umami_chicken_noodles', 'korean_noodles', 'Umami Hot & Spicy Chicken Noodles', 109)
ON CONFLICT (id) DO UPDATE SET price = EXCLUDED.price, name = EXCLUDED.name;

-- Wraps
INSERT INTO public.menu_items (id, category_id, name, price) VALUES
('mixed_veg_wrap', 'wraps', 'Mixed Veg Wrap', 79),
('classic_chicken_wrap', 'wraps', 'Classic Chicken Wrap', 89),
('mexican_chicken_wrap', 'wraps', 'Mexican Chicken Wrap', 99),
('sweet_hot_wrap', 'wraps', 'Sweet & Hot Wrap', 109),
('street_chicken_wrap', 'wraps', 'Street Style Chicken Wrap', 99)
ON CONFLICT (id) DO UPDATE SET price = EXCLUDED.price, name = EXCLUDED.name;

-- Momos
INSERT INTO public.menu_items (id, category_id, name, price) VALUES
('fried_veg_momos', 'momos', 'Fried Veg Momos', 80),
('fried_paneer_momos', 'momos', 'Fried Paneer Momos', 90),
('fried_chicken_momos', 'momos', 'Fried Chicken Momos', 99)
ON CONFLICT (id) DO UPDATE SET price = EXCLUDED.price, name = EXCLUDED.name;

-- Sandwiches
INSERT INTO public.menu_items (id, category_id, name, price) VALUES
('veg_garden_sandwich', 'sandwiches', 'Veg Garden Sandwich', 69),
('veg_cheese_sandwich', 'sandwiches', 'Veg Cheese Sandwich', 79),
('paneer_sandwich', 'sandwiches', 'Paneer Sandwich', 79),
('mushroom_sandwich', 'sandwiches', 'Fried Mushroom Sandwich', 79),
('classic_chicken_sandwich', 'sandwiches', 'Classic Chicken Sandwich', 89),
('chicken_cheese_sandwich', 'sandwiches', 'Chicken Cheese Sandwich', 109),
('hungry_titanz_sandwich', 'sandwiches', 'Hungry Titanz Sandwich', 109)
ON CONFLICT (id) DO UPDATE SET price = EXCLUDED.price, name = EXCLUDED.name;

-- Budget Bites
INSERT INTO public.menu_items (id, category_id, name, price) VALUES
('combo_fries_mojito', 'budget_bites', 'French Fries + Mojito', 89),
('combo_mini_crisper', 'budget_bites', 'Mini Crisper + Fries + Mojito', 109),
('combo_popcorn', 'budget_bites', 'Crispy Chicken Popcorn + Fries + Mojito', 139)
ON CONFLICT (id) DO UPDATE SET price = EXCLUDED.price, name = EXCLUDED.name;

-- Mojitos
INSERT INTO public.menu_items (id, category_id, name, price) VALUES
('mint_lime', 'mojitos', 'Mint Lime', 59),
('green_apple', 'mojitos', 'Green Apple', 59),
('blue_ocean', 'mojitos', 'Blue Ocean', 59),
('strawberry_blast', 'mojitos', 'Strawberry Blast', 59),
('pina_colada', 'mojitos', 'Pina Colada', 59),
('chilli_guava', 'mojitos', 'Chilli Guava', 79),
('virgin_lychee', 'mojitos', 'Virgin Lychee', 79)
ON CONFLICT (id) DO UPDATE SET price = EXCLUDED.price, name = EXCLUDED.name;

-- Shakes
INSERT INTO public.menu_items (id, category_id, name, price) VALUES
('cold_coffee', 'shakes', 'Cold Coffee', 39),
('cold_milo', 'shakes', 'Cold Milo', 49),
('cold_boost', 'shakes', 'Cold Boost', 49),
('choc_shake', 'shakes', 'Chocolate Shake', 79),
('vanilla_shake', 'shakes', 'Vanilla Shake', 79),
('butterscotch_shake', 'shakes', 'Butterscotch Shake', 89)
ON CONFLICT (id) DO UPDATE SET price = EXCLUDED.price, name = EXCLUDED.name;

-- Combos
INSERT INTO public.menu_items (id, category_id, name, price) VALUES
('bucket_6pc', 'combos', 'Hot & Crispy Bucket Chicken (6 pcs)', 159),
('bucket_12pc', 'combos', 'Hot & Crispy Bucket Chicken (12 pcs)', 299),
('titanz_fest', 'combos', 'Titanz Fest Combo', 249),
('titanz_meal', 'combos', 'Titanz Meal Box', 209)
ON CONFLICT (id) DO UPDATE SET price = EXCLUDED.price, name = EXCLUDED.name;

-- Specials
INSERT INTO public.menu_items (id, category_id, name, price, badge) VALUES
('spicy_korean_burger', 'specials', 'Spicy Korean Burger', 149, 'spicy'),
('flaming_hot_burger', 'specials', 'Flaming Hot Burger', 149, 'hot'),
('spicy_korean_wings', 'specials', 'Spicy Korean Wings', 149, 'spicy'),
('spicy_korean_pop', 'specials', 'Spicy Korean Chicken Pop', 189, 'spicy'),
('spicy_korean_balls', 'specials', 'Spicy Korean Balls', 149, 'spicy'),
('spicy_momos', 'specials', 'Spicy Hot Garlic Momos', 149, 'hot')
ON CONFLICT (id) DO UPDATE SET price = EXCLUDED.price, name = EXCLUDED.name, badge = EXCLUDED.badge;

-- Desserts
INSERT INTO public.menu_items (id, category_id, name, price) VALUES
('bun_less_bliss', 'desserts', 'Bun Less Bliss', 159),
('bun_butter_jam', 'desserts', 'Bun Butter Jam', 45),
('sizzler_brownie', 'desserts', 'Sizzler Brownie', 135)
ON CONFLICT (id) DO UPDATE SET price = EXCLUDED.price, name = EXCLUDED.name;

-- RLS Policies (Row Level Security)
ALTER TABLE public.categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.menu_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.order_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.store_settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.item_customizations ENABLE ROW LEVEL SECURITY;

-- Create policies (Simplified for demo)
-- Allow public read access to menu
DROP POLICY IF EXISTS "Public read menu" ON public.menu_items;
CREATE POLICY "Public read menu" ON public.menu_items FOR SELECT USING (true);

DROP POLICY IF EXISTS "Public read categories" ON public.categories;
CREATE POLICY "Public read categories" ON public.categories FOR SELECT USING (true);

DROP POLICY IF EXISTS "Admin full access categories" ON public.categories;
CREATE POLICY "Admin full access categories" ON public.categories USING (auth.role() = 'authenticated');

-- Allow authenticated users (Admins) full access
DROP POLICY IF EXISTS "Admin full access menu" ON public.menu_items;
CREATE POLICY "Admin full access menu" ON public.menu_items USING (auth.role() = 'authenticated');

DROP POLICY IF EXISTS "Admin full access orders" ON public.orders;
CREATE POLICY "Admin full access orders" ON public.orders USING (auth.role() = 'authenticated');

DROP POLICY IF EXISTS "Admin full access order_items" ON public.order_items;
CREATE POLICY "Admin full access order_items" ON public.order_items USING (auth.role() = 'authenticated');

DROP POLICY IF EXISTS "Admin full access store_settings" ON public.store_settings;
CREATE POLICY "Admin full access store_settings" ON public.store_settings 
FOR ALL USING (true);

DROP POLICY IF EXISTS "Public read store_settings" ON public.store_settings;
CREATE POLICY "Public read store_settings" ON public.store_settings 
FOR SELECT USING (true);

DROP POLICY IF EXISTS "Public update store_settings" ON public.store_settings;
CREATE POLICY "Public update store_settings" ON public.store_settings 
FOR UPDATE USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "Admin full access item_customizations" ON public.item_customizations;
CREATE POLICY "Admin full access item_customizations" ON public.item_customizations USING (auth.role() = 'authenticated');

DROP POLICY IF EXISTS "Public read item_customizations" ON public.item_customizations;
CREATE POLICY "Public read item_customizations" ON public.item_customizations FOR SELECT USING (true);

-- Allow Public to Insert Orders (Guest Checkout)
DROP POLICY IF EXISTS "Public insert orders" ON public.orders;
CREATE POLICY "Public insert orders" ON public.orders FOR INSERT WITH CHECK (true);

DROP POLICY IF EXISTS "Public insert order_items" ON public.order_items;
CREATE POLICY "Public insert order_items" ON public.order_items FOR INSERT WITH CHECK (true);

-- EDGE FUNCTION TRIGGER SETUP (Instructional)
-- To trigger 'order-notification' function on new order:
-- 1. Go to Supabase Dashboard -> Database -> Webhooks
-- 2. Create a new webhook 'notify-new-order'
-- 3. Table: public.orders, Event: INSERT
-- 4. Type: HTTP Request -> POST -> URL: https://[YOUR_PROJECT_REF].supabase.co/functions/v1/order-notification
-- 5. Add Header: Authorization: Bearer [YOUR_ANON_KEY]
