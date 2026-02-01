import { Order, OrderStatus } from '@/data/vendorData';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { Check, Clock, AlertTriangle, Utensils, Coffee, Pizza, Sandwich, Info, Lock } from 'lucide-react';
import { useState, useMemo, useEffect } from 'react';

interface RushOrderRowProps {
    order: Order;
    onStatusChange: (orderId: string, status: OrderStatus, prepTime?: number) => void;
}

export const RushOrderRow = ({ order, onStatusChange }: RushOrderRowProps) => {
    const [elapsedMinutes, setElapsedMinutes] = useState(0);

    useEffect(() => {
        const updateTimer = () => {
            const start = new Date(order.createdAt).getTime();
            const now = new Date().getTime();
            setElapsedMinutes(Math.floor((start - now) / (1000 * 60)) * -1); // Positive minutes since creation
        };
        updateTimer();
        const interval = setInterval(updateTimer, 60000);
        return () => clearInterval(interval);
    }, [order.createdAt]);

    const isCritical = elapsedMinutes > 15;
    const isWarning = elapsedMinutes > 10 && !isCritical;

    // Helper to map items to icons
    const ItemIcons = useMemo(() => {
        return order.items.slice(0, 5).map((item, idx) => {
            const name = item.name.toLowerCase();
            let Icon = Utensils;
            if (name.includes('burger') || name.includes('sandwich')) Icon = Sandwich;
            else if (name.includes('pizza')) Icon = Pizza;
            else if (name.includes('coffee') || name.includes('tea') || name.includes('drink') || name.includes('shake')) Icon = Coffee;

            return (
                <div key={idx} className="flex relative" title={item.name}>
                    <Icon className="w-5 h-5 text-gray-300" />
                    {item.quantity > 1 && (
                        <span className="absolute -top-2 -right-2 bg-gray-700 text-white text-[9px] w-4 h-4 flex items-center justify-center rounded-full border border-gray-600">
                            {item.quantity}
                        </span>
                    )}
                </div>
            );
        });
    }, [order.items]);

    const handleQuickAction = () => {
        if (order.status === 'new') onStatusChange(order.id, 'preparing', 20); // Default rush prep time
        else if (order.status === 'preparing') onStatusChange(order.id, 'ready');
        else if (order.status === 'ready') onStatusChange(order.id, 'completed');
    };

    const statusColor = isCritical ? 'border-[#ff4444] bg-[#ff4444]/5' : (isWarning ? 'border-[#eab308] bg-[#eab308]/5' : 'border-[#2a2a2a] bg-[#1a1a1a]');
    const textColor = isCritical ? 'text-[#ff4444]' : (isWarning ? 'text-[#eab308]' : 'text-white');

    return (
        <div className={cn(
            "flex items-center justify-between p-4 rounded-xl border mb-3 transition-all",
            statusColor
        )}>
            {/* Left: Info */}
            <div className="flex items-center gap-6">
                <div className="flex flex-col">
                    <div className="flex items-center gap-2">
                        <span className={cn("text-[10px] font-black uppercase tracking-widest", textColor)}>
                            {isCritical ? 'CRITICAL' : (isWarning ? 'WARNING' : 'NEXT')}
                        </span>
                        <span className="text-gray-600 text-[10px]">•</span>
                        <span className="font-display font-bold text-xl text-white">#{order.orderNumber}</span>
                    </div>
                    <div className="flex gap-3 mt-1.5 opacity-80">
                        {ItemIcons}
                        {order.items.length > 5 && <span className="text-xs text-gray-500 self-center">+{order.items.length - 5}</span>}
                    </div>
                </div>
            </div>

            {/* Center: Wait Time */}
            <div className="flex flex-col items-end mr-8">
                <span className="font-display font-black text-2xl text-white tracking-tight">
                    {String(Math.floor(elapsedMinutes / 60)).padStart(2, '0')}:{String(elapsedMinutes % 60).padStart(2, '0')}
                </span>
                <span className={cn("text-[10px] font-bold uppercase tracking-wide", textColor)}>
                    {isCritical ? 'SLA BREACHED' : 'WAITING TIME'}
                </span>
            </div>

            {/* Right: Action */}
            <Button
                onClick={handleQuickAction}
                className={cn(
                    "w-14 h-14 rounded-full p-0 flex items-center justify-center shadow-lg hover:scale-105 active:scale-95 transition-all",
                    order.status === 'ready' ? "bg-[#22c55e] hover:bg-[#15803d]" : "bg-[#2a2a2a] hover:bg-[#3d3d3d] border border-white/10"
                )}
            >
                <Check className={cn("w-6 h-6", order.status === 'ready' ? "text-black" : "text-white")} />
            </Button>
        </div>
    );
}
