-- Analytics Schema Enhancement

-- 1. Daily Summary Table
CREATE TABLE IF NOT EXISTS public.daily_analytics (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    date DATE UNIQUE NOT NULL DEFAULT CURRENT_DATE,
    total_revenue DECIMAL(12, 2) DEFAULT 0.00,
    total_orders INTEGER DEFAULT 0,
    average_order_value DECIMAL(10, 2) DEFAULT 0.00,
    top_selling_item_id TEXT,
    peak_hour INTEGER,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- 2. Item Performance Table
CREATE TABLE IF NOT EXISTS public.item_analytics (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    menu_item_id TEXT REFERENCES public.menu_items(id) ON DELETE CASCADE,
    total_sold INTEGER DEFAULT 0,
    revenue_generated DECIMAL(12, 2) DEFAULT 0.00,
    last_ordered_at TIMESTAMP WITH TIME ZONE,
    UNIQUE(menu_item_id)
);

-- 3. Analytics Events (for tracking UI clicks/views)
CREATE TABLE IF NOT EXISTS public.analytics_events (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    event_type TEXT NOT NULL, -- 'view', 'click', 'search'
    page_path TEXT,
    metadata JSONB DEFAULT '{}'::jsonb,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Enable RLS
ALTER TABLE public.daily_analytics ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.item_analytics ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.analytics_events ENABLE ROW LEVEL SECURITY;

-- Policies
DROP POLICY IF EXISTS "Admin full access daily_analytics" ON public.daily_analytics;
CREATE POLICY "Admin full access daily_analytics" ON public.daily_analytics USING (auth.role() = 'authenticated');

DROP POLICY IF EXISTS "Admin full access item_analytics" ON public.item_analytics;
CREATE POLICY "Admin full access item_analytics" ON public.item_analytics USING (auth.role() = 'authenticated');

DROP POLICY IF EXISTS "Admin full access analytics_events" ON public.analytics_events;
CREATE POLICY "Admin full access analytics_events" ON public.analytics_events USING (auth.role() = 'authenticated');

DROP POLICY IF EXISTS "Public insert events" ON public.analytics_events;
CREATE POLICY "Public insert events" ON public.analytics_events FOR INSERT WITH CHECK (true);

-- 4. View for Real-time Dashboard
CREATE OR REPLACE VIEW public.analytics_dashboard_view WITH (security_invoker=true) AS
SELECT 
    (SELECT COALESCE(SUM(total_amount), 0) FROM public.orders WHERE created_at >= CURRENT_DATE) as today_revenue,
    (SELECT COUNT(*) FROM public.orders WHERE created_at >= CURRENT_DATE) as today_orders,
    (SELECT COUNT(*) FROM public.orders WHERE status = 'completed') as total_completed_orders,
    (SELECT COALESCE(SUM(total_amount), 0) FROM public.orders WHERE status = 'completed') as total_lifetime_revenue;

-- 5. Peak Hour View
CREATE OR REPLACE VIEW public.hourly_sales_view WITH (security_invoker=true) AS
SELECT 
    EXTRACT(HOUR FROM created_at) as hour,
    COUNT(*) as order_count,
    SUM(total_amount) as revenue
FROM public.orders
GROUP BY hour
ORDER BY hour;
