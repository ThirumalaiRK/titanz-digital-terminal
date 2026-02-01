
-- create storage bucket for promo banners
INSERT INTO storage.buckets (id, name, public)
VALUES ('promos', 'promos', true)
ON CONFLICT (id) DO NOTHING;

-- Policies
CREATE POLICY "Public Read Promos" ON storage.objects FOR SELECT USING (bucket_id = 'promos');

CREATE POLICY "Admin Upload Promos" ON storage.objects FOR INSERT 
WITH CHECK (bucket_id = 'promos' AND auth.role() = 'authenticated');

CREATE POLICY "Admin Update Promos" ON storage.objects FOR UPDATE 
USING (bucket_id = 'promos' AND auth.role() = 'authenticated');

CREATE POLICY "Admin Delete Promos" ON storage.objects FOR DELETE 
USING (bucket_id = 'promos' AND auth.role() = 'authenticated');
