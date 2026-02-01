-- "Proper" Backend Logic for Loyalty Data (V2 - Robust)
-- This function handles the "customer_id" linking for orders.
-- Make sure to run update_orders_loyalty.sql FIRST.

CREATE OR REPLACE FUNCTION public.get_admin_loyalty_stats()
RETURNS JSONB AS $$
DECLARE
    total_members BIGINT;
    total_points BIGINT;
    active_today BIGINT;
    members_list JSONB;
BEGIN
    -- Aggregate high-level stats
    SELECT count(*) INTO total_members FROM public.customers;
    SELECT coalesce(sum(points_balance), 0) INTO total_points FROM public.customers;
    
    -- Count distinct members who ordered within the last 24 hours
    SELECT count(DISTINCT customer_id) INTO active_today 
    FROM public.orders 
    WHERE created_at >= NOW() - INTERVAL '24 hours'
    AND customer_id IS NOT NULL;

    -- Generate a detailed member list with aggregates
    SELECT jsonb_agg(d) INTO members_list
    FROM (
        SELECT 
            c.id,
            c.full_name,
            c.phone_number,
            c.titanz_id,
            c.points_balance,
            coalesce(c.status, 'Active') as status,
            c.email,
            (SELECT count(*)::int FROM public.orders o WHERE o.customer_id = c.id) as total_orders,
            (SELECT max(created_at) FROM public.orders o WHERE o.customer_id = c.id) as last_order
        FROM 
            public.customers c
        ORDER BY 
            c.points_balance DESC
    ) d;

    RETURN jsonb_build_object(
        'total_members', coalesce(total_members, 0),
        'total_points', coalesce(total_points, 0),
        'active_today', coalesce(active_today, 0),
        'members', coalesce(members_list, '[]'::jsonb)
    );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;
