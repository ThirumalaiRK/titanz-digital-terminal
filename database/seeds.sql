-- 
-- SEED DATA
-- Run this script OPTIONALLY to populate the database with initial Categories and Menu Items
--

-- 1. Categories
INSERT INTO public.categories (id, name, icon, display_order) VALUES
('combos', 'Combos', '🍱', 1),
('buckets', 'Buckets', '🍗', 2),
('wings', 'Wings', '🍗', 3),
('burgers', 'Burgers', '🍔', 4),
('fries', 'Fries', '🍟', 5),
('sides', 'Sides', '🥗', 6),
('drinks', 'Drinks', '🥤', 7)
ON CONFLICT (id) DO NOTHING;

-- 2. Menu Items
INSERT INTO public.menu_items (id, name, description, price, category_id, image_url, badge, heat_level, is_available, prep_time) VALUES
('titan-spicy-bucket', 'Titan Spicy Bucket', '6 pcs spicy chicken, large cajun fries, 2 biscuits, hot sauce.', 24.99, 'buckets', 'https://images.unsplash.com/photo-1626645738196-c2a7c87a8f58?auto=format&fit=crop&q=80', 'hot', 3, true, 20),
('spicy-zinger', 'Spicy Zinger', 'Crispy fillet, pickles, titan sauce on brioche bun.', 8.50, 'burgers', 'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?auto=format&fit=crop&q=80', 'best-seller', 2, true, 12),
('6pc-wings', '6pc Wings', 'Soy garlic or spicy buffalo glaze.', 12.00, 'wings', 'https://images.unsplash.com/photo-1527477396000-e27163b481c0?auto=format&fit=crop&q=80', NULL, 2, true, 15),
('cajun-fries', 'Cajun Fries', 'Hand-cut, tossed in house spice.', 4.50, 'fries', 'https://images.unsplash.com/photo-1630384060421-cb20d0e0649d?auto=format&fit=crop&q=80', NULL, 1, true, 5),
('inferno-wings', 'Inferno Wings (8pc)', '8pc jumbo wings tossed in our signature red dust and ghost pepper glaze.', 15.99, 'wings', 'https://images.unsplash.com/photo-1569691105751-88df003de7a4?auto=format&fit=crop&q=80', 'hot', 4, true, 15)
ON CONFLICT (id) DO NOTHING;

-- 3. Customizations (Linked to Items)
-- Titan Bucket Customizations
INSERT INTO public.item_customizations (menu_item_id, name, price) VALUES
('titan-spicy-bucket', 'Extra Cheese', 1.00),
('titan-spicy-bucket', 'Extra Spice', 0.00),
('titan-spicy-bucket', 'Garlic Mayo Dip', 0.50);

-- Zinger Customizations
INSERT INTO public.item_customizations (menu_item_id, name, price) VALUES
('spicy-zinger', 'Extra Cheese', 1.00),
('spicy-zinger', 'Bacon', 1.50);

-- 4. Initial Specials
INSERT INTO public.specials (menu_item_id, headline, description, original_price, promo_price, discount_tag, push_to_homepage, status, expires_at) VALUES
('titan-spicy-bucket', 'Weekend Feast', 'Get the bucket at a steal!', 24.99, 19.99, '20% OFF', true, 'active', NOW() + INTERVAL '2 days'),
('spicy-zinger', 'Zinger Hour', 'Lunch special', 8.50, 5.00, 'SAVE $3', false, 'active', NOW() + INTERVAL '5 hours');

-- 5. Create a Default Admin Profile (Optional, matching migration hint)
-- This assumes the Auth User with this specific UUID exists. 
-- In a real scenario, you insert this AFTER signing up the user.
-- INSERT INTO public.profiles (id, email, full_name, role) VALUES ('6419e622-3746-42b7-831d-6cfc34e1c3c0', 'admin@titanz.com', 'Admin User', 'admin') ON CONFLICT DO NOTHING;
