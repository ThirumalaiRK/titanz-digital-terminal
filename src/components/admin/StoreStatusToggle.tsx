import { useState } from 'react';
import { Power, Loader2 } from 'lucide-react';
import { Switch } from '@/components/ui/switch';
import { useStoreStatus } from '@/hooks/useStoreStatus';
import { toast } from 'sonner';
import { cn } from '@/lib/utils';

const StoreStatusToggle = () => {
    const { isOnline, loading, toggleStatus } = useStoreStatus();
    const [isUpdating, setIsUpdating] = useState(false);

    const handleToggle = async (checked: boolean) => {
        setIsUpdating(true);
        const success = await toggleStatus(checked);

        if (success) {
            toast.success(
                checked ? '🟢 Store is now ONLINE' : '🔴 Store is now OFFLINE',
                {
                    description: checked
                        ? 'Customers can now place orders'
                        : 'Customers will see a "closed" message',
                }
            );
        } else {
            toast.error('Failed to update store status', {
                description: 'Please try again',
            });
        }

        setIsUpdating(false);
    };

    if (loading) {
        return (
            <div className="flex items-center gap-2 md:gap-3 px-2 md:px-4 py-2 bg-[#181515] rounded-xl border border-[#2a2a2a] shrink-0">
                <Loader2 className="w-4 h-4 text-gray-400 animate-spin" />
            </div>
        );
    }

    return (
        <div className={cn(
            "flex items-center gap-1.5 md:gap-3 px-2 md:px-4 py-1.5 md:py-2.5 rounded-xl border transition-all shrink-0",
            isOnline
                ? "bg-green-500/10 border-green-500/30"
                : "bg-red-500/10 border-red-500/30"
        )}>
            <div className={cn(
                "w-1.5 h-1.5 md:w-2 md:h-2 rounded-full animate-pulse",
                isOnline ? "bg-green-500" : "bg-red-500"
            )} />

            <div className="flex items-center gap-2">
                <Power className={cn(
                    "w-3.5 h-3.5 md:w-4 md:h-4",
                    isOnline ? "text-green-500" : "text-red-500"
                )} />
                <span className={cn(
                    "hidden sm:inline text-[10px] md:text-sm font-black uppercase tracking-widest",
                    isOnline ? "text-green-500" : "text-red-500"
                )}>
                    {isOnline ? 'ONLINE' : 'OFFLINE'}
                </span>
            </div>

            <Switch
                checked={isOnline}
                onCheckedChange={handleToggle}
                disabled={isUpdating}
                className={cn(
                    "scale-75 md:scale-100 data-[state=checked]:bg-green-500 data-[state=unchecked]:bg-red-500",
                    isUpdating && "opacity-50 cursor-not-allowed"
                )}
            />
        </div>
    );
};

export default StoreStatusToggle;
