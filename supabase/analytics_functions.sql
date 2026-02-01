-- Analytics RPC and Trigger Logic

-- 1. Function to get hourly traffic distribution with proper AM/PM formatting
CREATE OR REPLACE FUNCTION public.get_hourly_stats()
RETURNS TABLE (hour_label TEXT, value BIGINT) 
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
    RETURN QUERY
    SELECT 
        LOWER(to_char(cast(hour_series || ':00' as time), 'fmHH12am')) as hour_label,
        COALESCE(count(o.id), 0) as value
    FROM 
        generate_series(0, 23) AS hour_series
    LEFT JOIN 
        public.orders o ON EXTRACT(HOUR FROM o.created_at) = hour_series 
        AND o.created_at >= CURRENT_DATE
    GROUP BY 
        hour_series
    ORDER BY 
        hour_series;
END;
$$;

-- 2. Function to get real-time category distribution
CREATE OR REPLACE FUNCTION public.get_category_distribution()
RETURNS TABLE (name TEXT, value BIGINT)
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
    RETURN QUERY
    SELECT 
        c.name,
        COUNT(oi.id) as value
    FROM 
        public.order_items oi
    JOIN 
        public.menu_items mi ON oi.menu_item_id = mi.id
    JOIN 
        public.categories c ON mi.category_id = c.id
    GROUP BY 
        c.name
    ORDER BY 
        value DESC;
END;
$$;

-- 2. Trigger to update item analytics on new order
CREATE OR REPLACE FUNCTION public.update_item_analytics()
RETURNS TRIGGER 
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
    INSERT INTO public.item_analytics (menu_item_id, total_sold, revenue_generated, last_ordered_at)
    SELECT 
        NEW.menu_item_id, 
        NEW.quantity, 
        (NEW.unit_price * NEW.quantity),
        now()
    ON CONFLICT (menu_item_id) DO UPDATE SET
        total_sold = item_analytics.total_sold + EXCLUDED.total_sold,
        revenue_generated = item_analytics.revenue_generated + EXCLUDED.revenue_generated,
        last_ordered_at = now();
    RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS on_order_item_added ON public.order_items;
CREATE TRIGGER on_order_item_added
AFTER INSERT ON public.order_items
FOR EACH ROW
EXECUTE FUNCTION public.update_item_analytics();

-- 3. Daily Aggregation Logic (Can be called by Edge Function or Cron)
CREATE OR REPLACE FUNCTION public.aggregate_daily_stats()
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
    today_revenue DECIMAL(12,2);
    today_count INTEGER;
    top_item TEXT;
    p_hour INTEGER;
BEGIN
    -- Revenue and count
    SELECT COALESCE(SUM(total_amount), 0), COUNT(*)
    INTO today_revenue, today_count
    FROM public.orders
    WHERE created_at >= CURRENT_DATE;

    -- Top item
    SELECT item_name INTO top_item
    FROM public.order_items
    WHERE created_at >= CURRENT_DATE
    GROUP BY item_name
    ORDER BY SUM(quantity) DESC
    LIMIT 1;

    -- Peak hour
    SELECT EXTRACT(HOUR FROM created_at) INTO p_hour
    FROM public.orders
    WHERE created_at >= CURRENT_DATE
    GROUP BY p_hour
    ORDER BY COUNT(*) DESC
    LIMIT 1;

    INSERT INTO public.daily_analytics (date, total_revenue, total_orders, average_order_value, top_selling_item_id, peak_hour)
    VALUES (
        CURRENT_DATE, 
        today_revenue, 
        today_count, 
        CASE WHEN today_count > 0 THEN today_revenue / today_count ELSE 0 END,
        top_item,
        p_hour
    )
    ON CONFLICT (date) DO UPDATE SET
        total_revenue = EXCLUDED.total_revenue,
        total_orders = EXCLUDED.total_orders,
        average_order_value = EXCLUDED.average_order_value,
        top_selling_item_id = EXCLUDED.top_selling_item_id,
        peak_hour = EXCLUDED.peak_hour;
END;
$$;
