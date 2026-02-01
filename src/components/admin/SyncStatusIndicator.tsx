import { useState, useEffect } from 'react';
import { Cloud, CloudOff, CheckCircle2, RefreshCw } from 'lucide-react';
import { cn } from '@/lib/utils';
import { supabase } from '@/lib/supabase';

const SyncStatusIndicator = () => {
    const [status, setStatus] = useState<'synced' | 'syncing' | 'offline'>('synced');

    useEffect(() => {
        // Listen for supabase connection changes
        const checkConnection = async () => {
            const { error } = await supabase.from('store_settings').select('id').limit(1);
            if (error) {
                setStatus('offline');
            } else {
                setStatus('synced');
            }
        };

        // Simulate some sync activity when changes happen
        const channel = supabase
            .channel('global-sync-monitor')
            .on('postgres_changes', { event: '*', schema: 'public' }, () => {
                setStatus('syncing');
                setTimeout(() => {
                    setStatus('synced');
                }, 1500);
            })
            .subscribe();

        // Check connection periodically
        const interval = setInterval(checkConnection, 10000);

        return () => {
            supabase.removeChannel(channel);
            clearInterval(interval);
        };
    }, []);

    return (
        <div className="flex items-center gap-1.5 md:gap-2 px-2 md:px-3 py-1.5 rounded-full bg-[#1a1a1a] border border-[#2a2a2a] group transition-all hover:border-[#3a3a3a]">
            {status === 'synced' && (
                <>
                    <div className="relative">
                        <CheckCircle2 className="w-3.5 h-3.5 text-green-500" />
                        <div className="absolute inset-0 bg-green-500/20 blur-sm rounded-full animate-pulse" />
                    </div>
                    <span className="hidden sm:inline text-[10px] font-black uppercase tracking-widest text-gray-500 group-hover:text-green-500/80 transition-colors">
                        Synced
                    </span>
                </>
            )}

            {status === 'syncing' && (
                <>
                    <RefreshCw className="w-3.5 h-3.5 text-blue-500 animate-spin" />
                    <span className="hidden sm:inline text-[10px] font-black uppercase tracking-widest text-blue-500">
                        Updating
                    </span>
                </>
            )}

            {status === 'offline' && (
                <>
                    <CloudOff className="w-3.5 h-3.5 text-orange-500" />
                    <span className="hidden sm:inline text-[10px] font-black uppercase tracking-widest text-orange-500">
                        Offline
                    </span>
                </>
            )}
        </div>
    );
};

export default SyncStatusIndicator;
