import { useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase';
import { toast } from 'sonner';

export interface PromoBanner {
    id: string;
    headline: string;
    subtext: string;
    image_url: string;
    promo_code: string;
    is_active: boolean;
    expires_at: string | null;
    display_order: number;
}

export const usePromoBanners = () => {
    const [banners, setBanners] = useState<PromoBanner[]>([]);
    const [loading, setLoading] = useState(true);

    const fetchBanners = async () => {
        try {
            setLoading(true);
            const { data, error } = await supabase
                .from('promo_banners')
                .select('*')
                .order('display_order', { ascending: true });

            if (error) {
                console.error('Error fetching banners:', error);
                // Don't toast on initial load error if table doesn't exist to avoid spamming, just log
            } else {
                setBanners(data || []);
            }
        } catch (err) {
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    const updateBanner = async (id: string, updates: Partial<PromoBanner>) => {
        try {
            const { error } = await supabase
                .from('promo_banners')
                .update(updates)
                .eq('id', id);

            if (error) throw error;
            toast.success('Banner updated');
            fetchBanners();
            return true;
        } catch (err) {
            console.error(err);
            toast.error('Failed to update banner');
            return false;
        }
    };

    const createBanner = async (banner: Omit<PromoBanner, 'id' | 'created_at'>) => {
        try {
            const { error } = await supabase
                .from('promo_banners')
                .insert([banner]);

            if (error) throw error;
            toast.success('Banner created');
            fetchBanners();
            return true;
        } catch (err) {
            console.error(err);
            toast.error('Failed to create banner');
            return false;
        }
    };

    const deleteBanner = async (id: string) => {
        try {
            const { error } = await supabase
                .from('promo_banners')
                .delete()
                .eq('id', id);

            if (error) throw error;
            toast.success('Banner deleted');
            fetchBanners();
            return true;
        } catch (err) {
            console.error(err);
            toast.error('Failed to delete banner');
            return false;
        }
    };

    useEffect(() => {
        fetchBanners();
    }, []);

    return {
        banners,
        loading,
        refetch: fetchBanners,
        updateBanner,
        createBanner,
        deleteBanner
    };
};
