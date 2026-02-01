-- Fix RLS warnings: Enable RLS on tables where it is currently disabled
ALTER TABLE public.orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.order_items ENABLE ROW LEVEL SECURITY;

-- Fix Security Definer Views: Make them Security Invoker so they respect RLS policies of the invoker
-- This ensures that the views do not bypass RLS, fixing linting errors about security risks.
ALTER VIEW public.analytics_dashboard_view SET (security_invoker = true);
ALTER VIEW public.hourly_sales_view SET (security_invoker = true);
