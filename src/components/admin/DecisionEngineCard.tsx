import { useState, useEffect } from 'react';
import { Clock, AlertCircle, AlertTriangle, CheckCircle2, MoreHorizontal, Zap, Timer, Package, Utensils } from 'lucide-react';
import { Order } from '@/data/vendorData';
import { cn, formatOrderNumber } from '@/lib/utils';
import { calculateDecisionEngineETA, CookingSettings, DEFAULT_COOKING_SETTINGS } from '@/lib/cookingEngine';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';

interface DecisionEngineCardProps {
    order: Order;
    activeOrdersCount: number;
    rushMode: boolean;
    settings?: CookingSettings;
    onStatusChange: (id: string, status: string) => void;
    onOpenActions: (order: Order) => void;
    isSpeaking?: boolean;
}

export const DecisionEngineCard = ({
    order,
    activeOrdersCount,
    rushMode,
    settings = DEFAULT_COOKING_SETTINGS,
    onStatusChange,
    onOpenActions,
    isSpeaking = false
}: DecisionEngineCardProps) => {
    const [eta, setEta] = useState(calculateDecisionEngineETA(order, activeOrdersCount, rushMode, settings));

    // Update ETA every minute or when context changes
    useEffect(() => {
        const update = () => {
            setEta(calculateDecisionEngineETA(order, activeOrdersCount, rushMode, settings));
        };

        update();
        const interval = setInterval(update, 30000); // Every 30s for precision
        return () => clearInterval(interval);
    }, [order, activeOrdersCount, rushMode, settings]);

    const elapsedMinutes = Math.floor((new Date().getTime() - new Date(order.createdAt).getTime()) / 60000);

    return (
        <div
            className={cn(
                "relative flex flex-col bg-[#181515] border rounded-[32px] overflow-hidden transition-all duration-500 hover:shadow-2xl group",
                eta.status === 'on-track' ? "border-green-500/20" :
                    eta.status === 'near-delay' ? "border-orange-500/30 shadow-orange-950/20" :
                        "border-red-500/40 shadow-red-950/30",
                rushMode && "border-opacity-60"
            )}
            onContextMenu={(e) => {
                e.preventDefault();
                onOpenActions(order);
            }}
        >
            {/* Status Glow Bar */}
            <div className={cn(
                "absolute left-0 top-0 bottom-0 w-2 transition-colors duration-500",
                eta.status === 'on-track' ? "bg-green-500/40" :
                    eta.status === 'near-delay' ? "bg-orange-500/60" :
                        "bg-red-500 animate-pulse"
            )} />

            {/* Header Area */}
            <div className="p-6 md:p-8 pl-8 md:pl-10 space-y-6">
                <div className="flex items-start justify-between">
                    <div>
                        <div className="flex flex-wrap items-center gap-x-3 gap-y-2 mb-1">
                            <h3 className={cn(
                                "font-black text-white italic tracking-tighter uppercase",
                                (order.orderNumber?.length || 0) > 6 ? "text-xl md:text-2xl" : "text-2xl md:text-3xl"
                            )}>
                                {formatOrderNumber(order.orderNumber)}
                            </h3>
                            {order.status === 'ready' && (
                                <Badge className="bg-green-500 text-black font-black italic rounded-lg">READY</Badge>
                            )}
                            {isSpeaking && (
                                <div className="flex items-center gap-1.5 bg-green-500/10 px-2.5 py-1 rounded-full border border-green-500/20 shadow-[0_0_10px_rgba(34,197,94,0.1)]">
                                    <div className="flex gap-0.5 items-end h-2.5 mb-0.5">
                                        <div className="w-0.5 bg-green-500 animate-[bounce_0.5s_infinite] h-[60%]" />
                                        <div className="w-0.5 bg-green-500 animate-[bounce_0.5s_infinite_0.1s] h-[100%]" />
                                        <div className="w-0.5 bg-green-500 animate-[bounce_0.5s_infinite_0.2s] h-[80%]" />
                                    </div>
                                    <span className="text-[9px] font-black italic text-green-500 tracking-widest leading-none">SPEAKING...</span>
                                </div>
                            )}
                        </div>
                        <div className="flex flex-wrap gap-3 mt-2">
                            <p className="text-[10px] font-black text-gray-500 uppercase tracking-widest flex items-center gap-2">
                                <Clock className="w-3 h-3" />
                                Placed {elapsedMinutes}m ago
                                {eta.status === 'delayed' && <span className="text-red-500 ml-1">• DELAYED</span>}
                            </p>

                            {/* Order Type Badge */}
                            {order.orderType && (
                                <div className={cn(
                                    "px-2 py-0.5 rounded-md border flex items-center gap-1.5",
                                    order.orderType === 'takeaway'
                                        ? "bg-orange-500/10 border-orange-500/20 text-orange-500"
                                        : "bg-white/5 border-white/10 text-gray-400"
                                )}>
                                    {order.orderType === 'takeaway' ? <Package className="w-3 h-3" /> : <Utensils className="w-3 h-3" />}
                                    <span className="text-[9px] font-black uppercase tracking-wider">
                                        {order.orderType === 'takeaway' ? 'Parcel' : 'Dine In'}
                                    </span>
                                </div>
                            )}

                            {/* Payment Status Warning */}
                            {order.paymentStatus !== 'paid' && (
                                <div className="px-2 py-0.5 rounded-md border border-red-500/20 bg-red-500/10 flex items-center gap-1.5 animate-pulse">
                                    <AlertTriangle className="w-3 h-3 text-red-500" />
                                    <span className="text-[9px] font-black uppercase tracking-wider text-red-500">
                                        {order.paymentStatus === 'pending' ? `Verify ${order.paymentMethod?.toUpperCase() || 'PAY'} • ₹${order.total}` : `Collect Cash • ₹${order.total}`}
                                    </span>
                                </div>
                            )}
                        </div>
                    </div>

                    <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => onOpenActions(order)}
                        className="text-gray-600 hover:text-white hover:bg-white/5 rounded-full"
                    >
                        <MoreHorizontal className="w-6 h-6" />
                    </Button>
                </div>

                {/* ETA Engine Reveal */}
                <div className={cn(
                    "p-6 rounded-[24px] border border-white/5 transition-all duration-500 relative overflow-hidden",
                    eta.status === 'on-track' ? "bg-white/[0.02]" :
                        eta.status === 'near-delay' ? "bg-orange-500/[0.03] border-orange-500/10" :
                            "bg-red-500/[0.05] border-red-500/20"
                )}>
                    {/* Background Icon */}
                    <Timer className={cn(
                        "absolute -right-4 -bottom-4 w-24 h-24 opacity-5 transition-transform group-hover:scale-110 duration-700",
                        eta.status === 'delayed' ? "text-red-500" : "text-white"
                    )} />

                    <div className="relative z-10 flex flex-col items-center justify-center text-center space-y-1">
                        <div className="flex items-center gap-2">
                            <span className={cn(
                                "text-4xl md:text-5xl font-black italic tracking-tighter",
                                eta.status === 'on-track' ? "text-white" :
                                    eta.status === 'near-delay' ? "text-orange-500" :
                                        "text-red-500"
                            )}>
                                ~{eta.min}–{eta.max}
                            </span>
                            <span className="text-lg font-bold text-gray-400 mt-2">min</span>
                        </div>
                        <p className="text-[10px] font-black text-gray-500 uppercase tracking-[0.2em] flex items-center gap-2">
                            {eta.status === 'on-track' ? <CheckCircle2 className="w-3 h-3 text-green-500" /> : <AlertCircle className="w-3 h-3 text-orange-500" />}
                            System Estimated {rushMode && "• BATCH ADJUSTED"}
                        </p>

                        {eta.bottleneckItem && eta.status !== 'on-track' && (
                            <div className="mt-4 px-3 py-1 bg-black/40 rounded-full border border-white/5 animate-in fade-in zoom-in duration-500">
                                <p className="text-[9px] font-black text-gray-400 uppercase tracking-[0.15em]">
                                    Bottleneck: <span className="text-white italic">{eta.bottleneckItem}</span>
                                </p>
                            </div>
                        )}
                    </div>
                </div>

                {/* Item Summary (Collapsed but informative) */}
                <div className="space-y-4">
                    <div className="flex flex-wrap gap-2">
                        {order.items.map((item, idx) => (
                            <div key={idx} className="bg-white/5 px-3 py-1.5 rounded-xl border border-white/5 flex items-center gap-2">
                                <span className="text-xs font-black text-[#ff4444]">{item.quantity}x</span>
                                <span className="text-xs font-bold text-gray-300 uppercase tracking-tight truncate max-w-[120px]">
                                    {item.name}
                                </span>
                            </div>
                        ))}
                    </div>

                    {order.note && (
                        <div className="bg-[#ff4444]/5 border border-[#ff4444]/10 p-3 rounded-xl">
                            <p className="text-[10px] text-[#ff4444] font-black uppercase tracking-widest mb-1">Kitchen Note:</p>
                            <p className="text-xs text-white/80 font-medium italic">{order.note}</p>
                        </div>
                    )}
                </div>

                {/* Main Action Call */}
                <div className="pt-2 flex gap-3">
                    {order.status === 'new' && (
                        <Button
                            onClick={() => onStatusChange(order.id, 'preparing')}
                            className={cn(
                                "flex-1 h-14 font-black italic uppercase italic tracking-widest rounded-2xl transition-all shadow-xl active:scale-[0.98]",
                                order.paymentStatus !== 'paid'
                                    ? "bg-amber-100 text-amber-900 hover:bg-amber-200 border-2 border-amber-500/20"
                                    : "bg-white text-black hover:bg-green-500 hover:text-white"
                            )}
                        >
                            {order.paymentStatus !== 'paid' ? "Start Prep (Unpaid)" : "Start Prep"}
                        </Button>
                    )}
                    {order.status === 'preparing' && (
                        <Button
                            onClick={() => onStatusChange(order.id, 'ready')}
                            className="flex-1 h-14 bg-green-500 text-black hover:bg-green-600 hover:text-white font-black italic uppercase italic tracking-widest rounded-2xl transition-all shadow-xl active:scale-[0.98] animate-in slide-in-from-bottom-2"
                        >
                            Mark Ready
                        </Button>
                    )}
                    {order.status === 'ready' && (
                        order.paymentStatus === 'paid' ? (
                            <Button
                                onClick={() => onStatusChange(order.id, 'completed')}
                                className="flex-1 h-12 bg-[#2a2a2a] text-white hover:bg-white hover:text-black font-black uppercase tracking-widest rounded-2xl transition-all"
                            >
                                Finalize Order
                            </Button>
                        ) : (
                            <Button
                                onClick={() => onOpenActions(order)}
                                className="flex-1 h-12 bg-red-600 text-white hover:bg-red-700 font-black uppercase tracking-widest rounded-2xl transition-all shadow-lg shadow-red-900/20 animate-pulse"
                            >
                                Collect Payment (₹{order.total})
                            </Button>
                        )
                    )}
                </div>
            </div>

            {/* Rush Mode Overlay (Subtle) */}
            {rushMode && (
                <div className="absolute top-4 right-4 bg-[#ff4444]/20 p-1.5 rounded-lg border border-[#ff4444]/30 pointer-events-none">
                    <Zap className="w-3 h-3 text-[#ff4444]" fill="currentColor" />
                </div>
            )}
        </div>
    );
};
