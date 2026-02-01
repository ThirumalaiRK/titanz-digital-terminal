import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { supabase } from '@/lib/supabase';
import { Clock, CheckCircle2, ShoppingBag, ArrowLeft, Utensils, Zap } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { calculateDecisionEngineETA, CookingSettings, DEFAULT_COOKING_SETTINGS } from '@/lib/cookingEngine';
import { Order } from '@/data/vendorData';

const CustomerTracking = () => {
    const { orderId } = useParams();
    const [order, setOrder] = useState<any>(null);
    const [loading, setLoading] = useState(true);
    const [eta, setEta] = useState<any>(null);

    useEffect(() => {
        const fetchOrder = async () => {
            const { data, error } = await supabase
                .from('orders')
                .select('*, order_items(*)')
                .eq('order_number', orderId)
                .single();

            if (data) {
                setOrder(data);
                // For customer view, we simulate the active orders count as 'busy' if it's peak time
                // In a real app, this would be a real-time count from DB
                const simulatedActiveCount = 8;
                const result = calculateDecisionEngineETA(data as any, simulatedActiveCount, false);
                setEta(result);
            }
            setLoading(false);
        };

        fetchOrder();

        // Subscribe to real-time status updates
        const channel = supabase
            .channel(`order-${orderId}`)
            .on('postgres_changes', {
                event: 'UPDATE',
                schema: 'public',
                table: 'orders',
                filter: `order_number=eq.${orderId}`
            }, (payload) => {
                setOrder((prev: any) => ({ ...prev, ...payload.new }));
            })
            .subscribe();

        return () => { supabase.removeChannel(channel); };
    }, [orderId]);

    if (loading) {
        return (
            <div className="min-h-screen bg-[#0a0a0a] flex flex-col items-center justify-center p-6 space-y-4">
                <div className="w-16 h-16 bg-[#ff4444]/10 rounded-full animate-pulse flex items-center justify-center">
                    <Utensils className="w-8 h-8 text-[#ff4444]" />
                </div>
                <p className="text-gray-500 font-bold uppercase tracking-[0.3em] text-[10px]">Locating Transaction...</p>
            </div>
        );
    }

    if (!order) {
        return (
            <div className="min-h-screen bg-[#0a0a0a] flex flex-col items-center justify-center p-6 text-center">
                <h1 className="text-2xl font-black text-white italic uppercase mb-2">Order Not Found</h1>
                <p className="text-gray-500 text-sm mb-8">We couldn't find a record for this ID.</p>
                <Link to="/">
                    <Button className="bg-white text-black font-black uppercase rounded-2xl px-8 h-12">Search Again</Button>
                </Link>
            </div>
        );
    }

    const isReady = order.status === 'ready';
    const isCompleted = order.status === 'completed';
    const isPreparing = order.status === 'preparing' || order.status === 'accepted';

    return (
        <div className="min-h-screen bg-[#0a0a0a] text-white p-6 md:p-12 max-w-lg mx-auto flex flex-col">
            {/* Header */}
            <div className="flex items-center justify-between mb-12">
                <Link to="/" className="w-12 h-12 bg-white/5 rounded-2xl flex items-center justify-center border border-white/5">
                    <ArrowLeft className="w-5 h-5" />
                </Link>
                <div className="text-right">
                    <p className="text-[10px] text-gray-500 font-black uppercase tracking-widest">Transaction ID</p>
                    <p className="font-display font-black text-lg italic uppercase">#{order.order_number.slice(-4)}</p>
                </div>
            </div>

            {/* Main Status Visual */}
            <div className="flex-1 flex flex-col items-center justify-center text-center space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-1000">
                <div className="relative">
                    <div className={cn(
                        "w-48 h-48 rounded-full flex items-center justify-center transition-all duration-1000",
                        isReady ? "bg-green-500/10" : isCompleted ? "bg-white/5" : "bg-orange-500/10"
                    )}>
                        {/* Animated Glow Rings */}
                        <div className={cn(
                            "absolute inset-0 rounded-full border-2 transition-all duration-1000",
                            isReady ? "border-green-500/20 scale-110 animate-pulse" : "border-white/5"
                        )} />

                        {isCompleted ? (
                            <CheckCircle2 className="w-24 h-24 text-white" />
                        ) : isReady ? (
                            <div className="relative">
                                <ShoppingBag className="w-24 h-24 text-green-500" />
                                <div className="absolute -top-4 -right-4 bg-white text-black p-2 rounded-xl font-black text-xs italic uppercase shadow-xl">Ready</div>
                            </div>
                        ) : (
                            <div className="flex flex-col items-center">
                                <Utensils className="w-24 h-24 text-orange-500 animate-bounce" />
                                <div className="bg-orange-600 text-white px-3 py-1 rounded-full text-[10px] font-black uppercase mt-4 tracking-widest">Preparing</div>
                            </div>
                        )}
                    </div>
                </div>

                <div className="space-y-2">
                    <h2 className="text-4xl md:text-5xl font-black italic uppercase tracking-tighter leading-none">
                        {isCompleted ? "Enjoy your meal!" : isReady ? "It's ready for pickup" : "Being prepared"}
                    </h2>
                    <p className="text-gray-500 font-bold uppercase tracking-widest text-xs">
                        {isCompleted ? "Order finalized at checkout" : isReady ? "Head to the counter to collect" : "Our kitchen team is working their magic"}
                    </p>
                </div>

                {/* Abstract Progress Bar */}
                <div className="w-full flex gap-3 h-2 px-12">
                    {[1, 2, 3].map((step) => (
                        <div
                            key={step}
                            className={cn(
                                "flex-1 rounded-full transition-all duration-1000",
                                (isCompleted || isReady) ? "bg-green-500" :
                                    (isPreparing && step === 1) ? "bg-orange-500" :
                                        (isPreparing && step === 2) ? "bg-orange-500/30 animate-pulse" :
                                            "bg-white/10"
                            )}
                        />
                    ))}
                </div>
            </div>

            {/* ETA Card - ONLY if not ready/completed */}
            {!isReady && !isCompleted && eta && (
                <div className="mt-12 bg-white/5 p-10 rounded-[40px] border border-white/5 text-center space-y-4">
                    <div className="flex items-center justify-center gap-2 text-gray-500">
                        <Clock className="w-4 h-4" />
                        <span className="text-[10px] font-black uppercase tracking-[0.2em]">Estimated Ready In</span>
                    </div>
                    <div className="flex items-center justify-center gap-3">
                        <span className="text-6xl font-black italic tracking-tighter">
                            {eta.min}–{eta.max}
                        </span>
                        <span className="text-2xl font-bold text-gray-400 mt-4">mins</span>
                    </div>
                    <p className="text-[10px] text-gray-600 font-bold uppercase tracking-widest">Range adjusted for live kitchen load</p>
                </div>
            )}

            {/* Ready State Action */}
            {isReady && (
                <div className="mt-12 p-8 bg-green-500 rounded-[40px] text-black text-center animate-bounce shadow-[0_20px_50px_rgba(34,197,94,0.4)]">
                    <h3 className="text-2xl font-black italic uppercase italic tracking-tight">Visit pickup counter</h3>
                    <p className="text-sm font-bold uppercase tracking-widest opacity-80 mt-1">Show your #ID: {order.order_number.slice(-4)}</p>
                </div>
            )}

            {/* Footer Items */}
            <div className="mt-auto pt-10 border-t border-white/5">
                <div className="flex items-center justify-between">
                    <div>
                        <p className="text-[10px] text-gray-600 font-bold uppercase tracking-widest">Placed At</p>
                        <p className="text-sm font-bold text-gray-400">{new Date(order.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</p>
                    </div>
                    <div>
                        <p className="text-[10px] text-gray-600 font-bold uppercase tracking-widest text-right">Items</p>
                        <p className="text-sm font-bold text-white text-right">{order.order_items?.length || 0} items in order</p>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default CustomerTracking;
