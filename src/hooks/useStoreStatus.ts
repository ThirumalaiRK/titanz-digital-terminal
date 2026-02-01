import { useState, useEffect } from 'react';
import { supabase } from '@/lib/supabase';

interface StoreSettings {
    id: number;
    is_store_online: boolean;
    updated_at: string;
}

export const useStoreStatus = () => {
    const [isOnline, setIsOnline] = useState(true);
    const [currentLoadMode, setCurrentLoadMode] = useState('normal');
    const [loading, setLoading] = useState(true);

    const fetchStatus = async () => {
        try {
            console.log('[useStoreStatus] Fetching store status...');

            const { data, error } = await supabase
                .from('store_settings')
                .select('is_store_online, current_load_mode')
                .eq('id', 1)
                .single();

            if (error) {
                console.error('[useStoreStatus] Error fetching status:', error);
                throw error;
            }

            const status = data?.is_store_online ?? true;
            const loadMode = data?.current_load_mode ?? 'normal';
            console.log('[useStoreStatus] Fetched status:', status, 'loadMode:', loadMode);
            setIsOnline(status);
            setCurrentLoadMode(loadMode);
        } catch (error: any) {
            console.error('[useStoreStatus] Failed to fetch store status:', error.message);
            // Default to online on error to avoid blocking customers
            setIsOnline(true);
        } finally {
            setLoading(false);
        }
    };

    const toggleStatus = async (newStatus: boolean) => {
        try {
            console.log('[useStoreStatus] Toggling status to:', newStatus);

            const { data, error } = await supabase
                .from('store_settings')
                .update({
                    is_store_online: newStatus,
                    updated_at: new Date().toISOString()
                })
                .eq('id', 1)
                .select();

            if (error) {
                console.error('[useStoreStatus] Error updating status:', error);
                throw error;
            }

            console.log('[useStoreStatus] Status updated successfully:', data);
            setIsOnline(newStatus);
            return true;
        } catch (error: any) {
            console.error('[useStoreStatus] Failed to update store status:', error.message);
            return false;
        }
    };

    useEffect(() => {
        fetchStatus();

        // Subscribe to real-time changes
        console.log('[useStoreStatus] Setting up real-time subscription...');
        const channel = supabase
            .channel('store_settings_changes')
            .on(
                'postgres_changes',
                {
                    event: 'UPDATE',
                    schema: 'public',
                    table: 'store_settings',
                },
                (payload) => {
                    console.log('[useStoreStatus] Real-time update received:', payload.new);
                    setIsOnline(payload.new.is_store_online);
                    if (payload.new.current_load_mode) {
                        setCurrentLoadMode(payload.new.current_load_mode);
                    }
                }
            )
            .subscribe((status) => {
                console.log('[useStoreStatus] Subscription status:', status);
            });

        return () => {
            console.log('[useStoreStatus] Cleaning up subscription...');
            supabase.removeChannel(channel);
        };
    }, []);

    return { isOnline, currentLoadMode, loading, toggleStatus, refetch: fetchStatus };
};
