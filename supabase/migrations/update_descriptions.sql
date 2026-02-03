-- update_product_descriptions.sql

-- 1. Fried Chicken
UPDATE public.menu_items SET description = 'Crackly crunch outside, juicy madness inside' WHERE id = 'wings';
UPDATE public.menu_items SET description = 'Grab-and-bite chicken joy stick' WHERE id = 'lollipop';
UPDATE public.menu_items SET description = 'Thick, crunchy, tear-apart goodness' WHERE id = 'strips';
UPDATE public.menu_items SET description = 'Pop. Crunch. Repeat.' WHERE id = 'popcorn';

-- 2. Fries
UPDATE public.menu_items SET description = 'Golden sticks of happiness' WHERE id = 'french_fries';
UPDATE public.menu_items SET description = 'Spicy dusted fire fries' WHERE id = 'peri_peri_fries';
UPDATE public.menu_items SET description = 'Desi spice bomb fries' WHERE id = 'magic_masala_fries';
UPDATE public.menu_items SET description = 'Melted cheese, zero regrets' WHERE id = 'cheesy_fries';

-- 3. Burgers
UPDATE public.menu_items SET description = 'Small bun, savage flavour' WHERE id = 'mini_burgers';
UPDATE public.menu_items SET description = 'OG crunch king' WHERE id = 'classic_zinger';
UPDATE public.menu_items SET description = 'Juicy chicken + cheesy drip' WHERE id = 'chicken_cheese_burger';
UPDATE public.menu_items SET description = 'Smoky desi heat between buns' WHERE id = 'tandoori_burger';
UPDATE public.menu_items SET description = 'Sweet smoke sauce slap' WHERE id = 'bbq_burger';

-- 4. Loaded Fries
UPDATE public.menu_items SET description = 'Veggies gone wild' WHERE id = 'veg_loaded';
UPDATE public.menu_items SET description = 'Veggie crunch meets cheese melt' WHERE id = 'veg_cheese_loaded';
UPDATE public.menu_items SET description = 'Chicken rain over crispy fries' WHERE id = 'chicken_loaded';
UPDATE public.menu_items SET description = 'Loaded, flooded, addicted' WHERE id = 'chicken_cheese_loaded';

-- 5. Snacks (Lays/Nachos)
UPDATE public.menu_items SET description = 'Chips with chicken attitude' WHERE id = 'lays_chicken';
UPDATE public.menu_items SET description = 'Crunchy chips, cheesy chicken chaos' WHERE id = 'lays_cheese_chicken';
UPDATE public.menu_items SET description = 'Crunch meets spicy chicken punch' WHERE id = 'nachos_chicken';
UPDATE public.menu_items SET description = 'Nacho mountain, cheese lava' WHERE id = 'nachos_cheese_chicken';
UPDATE public.menu_items SET description = 'Desi crunch with chicken twist' WHERE id = 'kurkure_chicken';

-- 6. Bread Omelette
UPDATE public.menu_items SET description = 'Street-corner comfort king' WHERE id = 'classic_bread_omelette';
UPDATE public.menu_items SET description = 'Eggy fold stuffed with chicken' WHERE id = 'chicken_bread_omelette';
UPDATE public.menu_items SET description = 'Cheesy street-style indulgence' WHERE id = 'chicken_cheese_bread_omelette';

-- 7. Maggie
UPDATE public.menu_items SET description = 'Simple slurpy comfort' WHERE id = 'veg_maggie';
UPDATE public.menu_items SET description = 'Eggy, messy, satisfying' WHERE id = 'egg_maggie';
UPDATE public.menu_items SET description = 'Noodles with a spice kick' WHERE id = 'peri_peri_maggie';
UPDATE public.menu_items SET description = 'Chicken-loaded noodle madness' WHERE id = 'chicken_maggie';
UPDATE public.menu_items SET description = 'Cheesy noodles gone rogue' WHERE id = 'chicken_cheese_maggie';

-- 8. Korean / Special Noodles
UPDATE public.menu_items SET description = 'Fiery veg noodle toss' WHERE id = 'spicy_veg_noodles';
UPDATE public.menu_items SET description = 'Tangy, spicy Korean soul food' WHERE id = 'kimchi_noodles';
UPDATE public.menu_items SET description = 'Creamy noodle hug' WHERE id = 'cheese_noodles';
UPDATE public.menu_items SET description = 'Deep flavour, serious heat' WHERE id = 'umami_chicken_noodles';

-- 9. Wraps
UPDATE public.menu_items SET description = 'Fresh crunch in every roll' WHERE id = 'mixed_veg_wrap';
UPDATE public.menu_items SET description = 'Juicy chicken roll-up' WHERE id = 'classic_chicken_wrap';
UPDATE public.menu_items SET description = 'Colourful spice explosion' WHERE id = 'mexican_chicken_wrap';
UPDATE public.menu_items SET description = 'Sweet tease, spicy slap' WHERE id = 'sweet_hot_wrap';
UPDATE public.menu_items SET description = 'Messy, spicy, full power' WHERE id = 'street_chicken_wrap';

-- 10. Momos
UPDATE public.menu_items SET description = 'Light crunch, veg punch' WHERE id = 'fried_veg_momos';
UPDATE public.menu_items SET description = 'Crispy outside, creamy inside' WHERE id = 'fried_paneer_momos';
UPDATE public.menu_items SET description = 'Juicy chicken wrapped in crunch' WHERE id = 'fried_chicken_momos';

-- 11. Sandwiches
UPDATE public.menu_items SET description = 'Fresh veggie stack attack' WHERE id = 'veg_garden_sandwich';
UPDATE public.menu_items SET description = 'Comfort grilled classic' WHERE id = 'veg_cheese_sandwich';
UPDATE public.menu_items SET description = 'Grilled paneer goodness' WHERE id = 'paneer_sandwich';
UPDATE public.menu_items SET description = 'Crispy mushroom surprise' WHERE id = 'mushroom_sandwich';
UPDATE public.menu_items SET description = 'Simple, juicy, timeless' WHERE id = 'classic_chicken_sandwich';
UPDATE public.menu_items SET description = 'Cheesy chicken overload' WHERE id = 'chicken_cheese_sandwich';
UPDATE public.menu_items SET description = 'Big bite, big mood' WHERE id = 'hungry_titanz_sandwich';

-- 12. Mojitos
UPDATE public.menu_items SET description = 'Cool, fresh, instant chill' WHERE id = 'mint_lime';
UPDATE public.menu_items SET description = 'Sweet-tangy refresh hit' WHERE id = 'green_apple';
UPDATE public.menu_items SET description = 'Cool vibes in a glass' WHERE id = 'blue_ocean';
UPDATE public.menu_items SET description = 'Sweet berry rush' WHERE id = 'strawberry_blast';
UPDATE public.menu_items SET description = 'Floral, smooth, refreshing' WHERE id = 'virgin_lychee';
UPDATE public.menu_items SET description = 'Tropical chill mode' WHERE id = 'pina_colada';
UPDATE public.menu_items SET description = 'Sweet heat shock' WHERE id = 'chilli_guava';

-- 13. Shakes
UPDATE public.menu_items SET description = 'Smooth caffeine kick' WHERE id = 'cold_coffee';
UPDATE public.menu_items SET description = 'Malty chocolate nostalgia' WHERE id = 'cold_milo';
UPDATE public.menu_items SET description = 'Energy on ice' WHERE id = 'cold_boost';
UPDATE public.menu_items SET description = 'Thick, dark, dangerous' WHERE id = 'choc_shake';
UPDATE public.menu_items SET description = 'Simple, creamy comfort' WHERE id = 'vanilla_shake';
UPDATE public.menu_items SET description = 'Sweet crunch delight' WHERE id = 'butterscotch_shake';

-- 14. Combos
UPDATE public.menu_items SET description = 'Crunch squad ready' WHERE id = 'bucket_6pc';
UPDATE public.menu_items SET description = 'Family feast beast' WHERE id = 'bucket_12pc';
UPDATE public.menu_items SET description = 'All-star chicken party' WHERE id = 'titanz_fest';
UPDATE public.menu_items SET description = 'Full power meal pack' WHERE id = 'titanz_meal';

-- 15. Specials
UPDATE public.menu_items SET description = 'Sticky heat between buns' WHERE id = 'spicy_korean_burger';
UPDATE public.menu_items SET description = 'Fire level unlocked' WHERE id = 'flaming_hot_burger';
UPDATE public.menu_items SET description = 'Glossy, sticky, spicy flex' WHERE id = 'spicy_korean_wings';
UPDATE public.menu_items SET description = 'Bite-size fireballs' WHERE id = 'spicy_korean_pop';
UPDATE public.menu_items SET description = 'Saucy crunch bombs' WHERE id = 'spicy_korean_balls';
UPDATE public.menu_items SET description = 'Garlic punch with heat' WHERE id = 'spicy_momos';

-- 16. Desserts
UPDATE public.menu_items SET description = 'No bun, pure indulgence' WHERE id = 'bun_less_bliss';
UPDATE public.menu_items SET description = 'Old-school sweet comfort' WHERE id = 'bun_butter_jam';
UPDATE public.menu_items SET description = 'Hot, melty, soul-satisfying' WHERE id = 'sizzler_brownie';
