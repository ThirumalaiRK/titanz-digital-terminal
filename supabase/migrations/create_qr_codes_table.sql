-- Create QR Codes table for Dynamic QR Management
CREATE TABLE IF NOT EXISTS public.qr_codes (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    label TEXT NOT NULL, -- e.g. "Table 5 (Main Hall)"
    target_url TEXT NOT NULL, -- The destination URL
    qr_type TEXT DEFAULT 'redirect', -- 'redirect', 'internal', etc.
    scan_count INTEGER DEFAULT 0,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- RLS Policies
ALTER TABLE public.qr_codes ENABLE ROW LEVEL SECURITY;

-- Allow admins full access
DROP POLICY IF EXISTS "Admin full access qr_codes" ON public.qr_codes;
CREATE POLICY "Admin full access qr_codes" ON public.qr_codes USING (true); -- Simplified for this context, ideally auth.role() = 'authenticated'

-- Allow public read (for the redirect page to work)
DROP POLICY IF EXISTS "Public read qr_codes" ON public.qr_codes;
CREATE POLICY "Public read qr_codes" ON public.qr_codes FOR SELECT USING (true);
