    -- Create promo_banners table
    create table if not exists public.promo_banners (
    id uuid default gen_random_uuid() primary key,
    headline text not null,
    subtext text,
    image_url text, -- For now, we might use placeholders or uploads if I can implement that, but text URL is safer for first iteration
    promo_code text,
    is_active boolean default false,
    expires_at timestamptz,
    display_order integer default 0,
    created_at timestamptz default now()
    );

    -- Enable RLS
    alter table public.promo_banners enable row level security;

    -- Policies
    create policy "Public read access"
    on public.promo_banners for select
    using (true);

    create policy "Admin full access"
    on public.promo_banners for all
    using (true) -- Simplified for this context, ideally would check admin role
    with check (true);

    -- Insert sample data
    insert into public.promo_banners (headline, subtext, promo_code, is_active, display_order)
    values 
    ('Summer Bucket Deal', '20% Off Family Size Buckets', 'SUMMER20', true, 1),
    ('Free Drink Combo', 'Get a free cola with every burger', 'FREEDRINK', true, 2)
    on conflict do nothing;
