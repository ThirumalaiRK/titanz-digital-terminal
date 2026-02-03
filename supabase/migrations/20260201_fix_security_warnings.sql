-- SECURITY FIXES (2025-02-01)
-- Run this in your Supabase SQL Editor to resolve the security warnings.

-- 1. FIX: "Function Search Path Mutable"
-- These functions were missing a defined search_path, which can be a security risk.
-- We explicitly set them to 'public' to prevent search_path hijacking.

ALTER FUNCTION public.get_next_order_number() SET search_path = public;
ALTER FUNCTION public.reset_order_sequence(text, integer) SET search_path = public;
ALTER FUNCTION public.handle_new_user() SET search_path = public;

-- 2. NOTE ON RLS WARNINGS (rls_policy_always_true)
-- You have warnings for 'public.orders' and 'public.loyalty_redemptions' because they allow 
-- public (anonymous) access.
-- Since the current app design allows guests and non-authenticated users to create orders
-- and redeem points (managed via client-side ID logic), these permissive policies are 
-- TECHNICALLY required for the app to function as currently built.
--
-- To fix these warnings properly, you would need to implement Full Supabase Auth 
-- (signInWithOtp) so that RLS policies can check 'auth.uid()'.
-- For now, we are skipping them to prevent breaking your Order & Loyalty flow.
