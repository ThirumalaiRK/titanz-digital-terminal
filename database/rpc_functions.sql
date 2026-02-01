-- 
-- ANALYTICS & DASHBOARD FUNCTIONS
-- Run this script to enable the Admin Dashboard charts and Loyalty system
--

--
-- 1. Hourly Traffic Stats
-- Used in AdminAnalytics.tsx for the "Traffic Flow" bar chart
-- Returns order counts grouped by hour for the current day
--
CREATE OR REPLACE FUNCTION get_hourly_stats()
RETURNS TABLE (hour_label text, value numeric) AS $$
BEGIN
  RETURN QUERY
  SELECT
    to_char(created_at, 'HH12am') as hour_label,
    COUNT(*)::numeric as value
  FROM orders
  WHERE created_at >= CURRENT_DATE -- Filter for today only
  GROUP BY to_char(created_at, 'HH12am'), EXTRACT(HOUR FROM created_at)
  ORDER BY EXTRACT(HOUR FROM created_at);
END;
$$ LANGUAGE plpgsql;

--
-- 2. Category Sales Distribution
-- Used in AdminAnalytics.tsx for the "Category Mix" pie chart
-- Returns total revenue per category
--
CREATE OR REPLACE FUNCTION get_category_distribution()
RETURNS TABLE (name text, value numeric) AS $$
BEGIN
  RETURN QUERY
  SELECT
    c.name as name,
    SUM(oi.quantity * oi.unit_price) as value
  FROM order_items oi
  JOIN menu_items mi ON oi.menu_item_id = mi.id
  JOIN categories c ON mi.category_id = c.id
  GROUP BY c.name
  ORDER BY value DESC;
END;
$$ LANGUAGE plpgsql;

--
-- 3. Loyalty Admin Stats
-- Used in AdminLoyalty.tsx for the main stats cards and member list
-- Returns an aggregated JSON object to reduce round-trips
--
CREATE OR REPLACE FUNCTION get_admin_loyalty_stats()
RETURNS JSON AS $$
DECLARE
  result JSON;
BEGIN
  SELECT json_build_object(
    'total_members', (SELECT COUNT(*) FROM customers),
    'total_points', (SELECT COALESCE(SUM(points_balance), 0) FROM customers),
    'active_today', (SELECT COUNT(*) FROM customers WHERE last_order >= CURRENT_DATE),
    'members', (
        SELECT json_agg(t) 
        FROM (
            SELECT 
                id, 
                full_name, 
                phone_number, 
                email, 
                titanz_id, 
                points_balance, 
                status, 
                total_orders, 
                last_order 
            FROM customers 
            ORDER BY last_order DESC NULLS LAST 
            LIMIT 50
        ) t
    )
  ) INTO result;
  RETURN result;
END;
$$ LANGUAGE plpgsql;

--
-- 4. Helper: Active Load (Optional, used in some advanced analytics views)
--
CREATE OR REPLACE FUNCTION get_active_orders_count()
RETURNS INTEGER AS $$
BEGIN
  RETURN (SELECT COUNT(*) FROM orders WHERE status IN ('new', 'preparing'));
END;
$$ LANGUAGE plpgsql;

