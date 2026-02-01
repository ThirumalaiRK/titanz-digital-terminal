import { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import {
    History, Flame, Clock, ChevronRight, Receipt,
    Search, Loader2, ArrowLeft, Zap, Smartphone, CheckCircle2, Trash2, ShieldAlert
} from 'lucide-react';
import { supabase } from '@/lib/supabase';
import { useLoyalty } from '@/hooks/useLoyalty';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { toast } from 'sonner';
import { secureStorage } from '@/lib/encryption';
import CustomerHeader from '@/components/CustomerHeader';

const Orders = () => {
    const { customer, loading: loyaltyLoading } = useLoyalty();
    const [orders, setOrders] = useState<any[]>([]);
    const [hiddenOrders, setHiddenOrders] = useState<string[]>([]);
    const [loading, setLoading] = useState(true);
    const [isClearing, setIsClearing] = useState(false);
    const [isGuestView, setIsGuestView] = useState(false);
    const navigate = useNavigate();

    // Load manually hidden orders from local storage
    useEffect(() => {
        const stored = secureStorage.getItem('titanz_hidden_orders');
        if (stored) {
            try {
                setHiddenOrders(JSON.parse(stored));
            } catch (e) {
                console.error('Failed to load hidden orders');
            }
        }
    }, []);

    const handleHideOrder = (e: React.MouseEvent, orderId: string) => {
        e.stopPropagation();
        const updated = [...hiddenOrders, orderId];
        setHiddenOrders(updated);
        secureStorage.setItem('titanz_hidden_orders', JSON.stringify(updated));
        setOrders(prev => prev.filter(o => o.id !== orderId));
        toast.success("Order removed from your view", {
            description: "Data kept for shop analytics."
        });
    };

    const handleClearHistory = () => {
        setIsClearing(true);
        if (isGuestView) {
            // For guest view, we clear the guest tracking list
            secureStorage.removeItem('titanz_guest_orders');
            setOrders([]);
            toast.success("Guest History Cleared", { description: "Local tracking removed." });
        } else {
            // For auth users, we use the hidden list
            const allIds = orders.map(o => o.id);
            const updated = [...hiddenOrders, ...allIds];
            setHiddenOrders(updated);
            secureStorage.setItem('titanz_hidden_orders', JSON.stringify(updated));
            setOrders([]);
            toast.success("History Cleared", {
                description: "Personal view purged for privacy."
            });
        }
        setIsClearing(false);
    };

    const activeCount = orders.filter(o => ['new', 'preparing', 'ready'].includes(o.status)).length;
    const completedCount = orders.filter(o => o.status === 'completed').length;

    useEffect(() => {
        const init = async () => {
            if (loyaltyLoading) return;

            setLoading(true);

            if (customer) {
                setIsGuestView(false);
                await fetchUserOrders();
            } else {
                // Check for guest orders in local storage
                const guestIds = JSON.parse(secureStorage.getItem('titanz_guest_orders') || '[]');
                if (guestIds.length > 0) {
                    setIsGuestView(true);
                    await fetchGuestOrders(guestIds);
                } else {
                    setLoading(false); // No customer, no guest orders
                }
            }
        };

        init();

        // Real-time subscriptions
        if (customer) {
            const channel = supabase
                .channel(`customer-orders-${customer.id}`)
                .on('postgres_changes', {
                    event: '*', schema: 'public', table: 'orders', filter: `customer_id=eq.${customer.id}`
                }, handleRealtimeUpdate)
                .subscribe();
            return () => { supabase.removeChannel(channel); };
        }

    }, [customer, loyaltyLoading]);

    const handleRealtimeUpdate = (payload: any) => {
        // Logic to update state on realtime event
        // (Simplified for brevity, re-fetching is safer usually)
        if (payload.eventType === 'INSERT') fetchUserOrders();
        else if (payload.eventType === 'UPDATE') {
            setOrders(prev => prev.map(o => o.id === payload.new.id ? { ...o, ...payload.new } : o));
        }
    };

    const fetchUserOrders = async () => {
        try {
            // Calculate the cutoff timestamp (24 hours ago)
            const twentyFourHoursAgo = new Date();
            twentyFourHoursAgo.setHours(twentyFourHoursAgo.getHours() - 24);

            const { data, error } = await supabase
                .from('orders')
                .select(`*, order_items (*)`)
                .eq('customer_id', customer?.id)
                .gte('created_at', twentyFourHoursAgo.toISOString())
                .order('created_at', { ascending: false });

            if (error) throw error;
            const visibleOrders = (data || []).filter(o => !hiddenOrders.includes(o.id));
            setOrders(visibleOrders);
        } catch (err) {
            console.error('Error fetching user orders:', err);
        } finally {
            setLoading(false);
        }
    };

    const fetchGuestOrders = async (ids: string[]) => {
        try {
            // Fetch specific IDs saved in local storage
            // We don't filter by time here as much, or maybe keep 24h limit consistency? 
            // Let's show all saved ones since LocalStorage is naturally limited by the save logic (10 items).
            const { data, error } = await supabase
                .from('orders')
                .select(`*, order_items (*)`)
                .in('id', ids)
                .order('created_at', { ascending: false });

            if (error) throw error;
            setOrders(data || []);
        } catch (err) {
            console.error('Error fetching guest orders:', err);
        } finally {
            setLoading(false);
        }
    };

    const getStatusColor = (status: string) => {
        switch (status) {
            case 'new': return 'bg-[#ff4444]';
            case 'preparing': return 'bg-[#ff9500]';
            case 'ready': return 'bg-green-500';
            case 'completed': return 'bg-blue-500';
            default: return 'bg-gray-600';
        }
    };

    if (loading) {
        return (
            <div className="min-h-screen bg-[#0a0a0a] flex items-center justify-center">
                <Loader2 className="w-10 h-10 text-[#ff4444] animate-spin" />
            </div>
        );
    }

    // Identify Yourself Screen (Only if NOT customer AND NO guest orders)
    if (!customer && !isGuestView && orders.length === 0) {
        return (
            <div className="min-h-screen bg-[#0a0a0a] flex flex-col items-center justify-center p-8 text-center px-4">
                <div className="w-20 h-20 bg-[#1a1616] rounded-full flex items-center justify-center mb-6 border border-white/5 animate-pulse">
                    <History className="w-8 h-8 text-gray-700" />
                </div>
                <h2 className="text-2xl font-black text-white mb-2 italic uppercase">No History Found</h2>
                <p className="text-gray-500 mb-8 max-w-xs text-sm">
                    We couldn't find any recent orders on this device. Log in to sync your full account history.
                </p>
                <Link to="/loyalty" className="w-full max-w-xs">
                    <Button className="w-full bg-white text-black hover:bg-[#ff4444] hover:text-white h-16 rounded-2xl font-black italic uppercase tracking-widest transition-all">
                        Login / Join Now
                    </Button>
                </Link>
                <Link to="/menu" className="mt-4 block text-xs text-gray-600 font-bold uppercase tracking-widest hover:text-white">
                    Back to Menu
                </Link>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-[#0a0a0a] text-white pb-32">
            <CustomerHeader title="Order History" showBack />

            <main className="container mx-auto px-4 max-w-2xl pt-8">
                {/* Guest View Warning */}
                {isGuestView && (
                    <div className="mb-6 bg-blue-500/10 border border-blue-500/20 rounded-2xl p-4 flex items-start gap-3">
                        <ShieldAlert className="w-5 h-5 text-blue-400 shrink-0 mt-0.5" />
                        <div>
                            <h4 className="text-sm font-bold text-blue-400 uppercase tracking-wide mb-1">Device Local Storage</h4>
                            <p className="text-xs text-blue-200/60 leading-relaxed">
                                You are viewing orders saved locally on this device. To keep your history permanently and earn rewards, please <Link to="/loyalty" className="text-white underline decoration-blue-400/50 underline-offset-2">log in</Link>.
                            </p>
                        </div>
                    </div>
                )}

                {/* Stats Summary Tray */}
                <div className="grid grid-cols-2 gap-4 mb-8">
                    <div className="bg-[#141212] border border-white/5 rounded-3xl p-4 flex items-center justify-between">
                        <div>
                            <p className="text-[8px] font-black text-gray-600 uppercase tracking-widest mb-1">Active</p>
                            <h3 className="text-xl font-black italic text-[#ff4444] leading-none">{activeCount}</h3>
                        </div>
                        <div className="w-8 h-8 rounded-full bg-[#ff4444]/10 flex items-center justify-center">
                            <Flame className="w-4 h-4 text-[#ff4444] animate-pulse" />
                        </div>
                    </div>
                    <div className="bg-[#141212] border border-white/5 rounded-3xl p-4 flex items-center justify-between">
                        <div>
                            <p className="text-[8px] font-black text-gray-600 uppercase tracking-widest mb-1">Recent</p>
                            <h3 className="text-xl font-black italic text-gray-300 leading-none">{completedCount}</h3>
                        </div>
                        <div className="w-8 h-8 rounded-full bg-white/5 flex items-center justify-center">
                            <CheckCircle2 className="w-4 h-4 text-gray-500" />
                        </div>
                    </div>
                </div>

                <div className="flex items-center justify-between mb-6 px-2">
                    <div className="flex items-center gap-2">
                        <History className="w-4 h-4 text-gray-600" />
                        <span className="text-[10px] font-black uppercase tracking-widest text-gray-500 italic">
                            {isGuestView ? 'Recent Device Activity' : '24h Ephemeral History'}
                        </span>
                    </div>
                    {orders.length > 0 && (
                        <button
                            onClick={handleClearHistory}
                            className="text-[10px] font-black text-[#ff4444] uppercase tracking-widest hover:underline active:opacity-50 transition-all"
                        >
                            Purge View
                        </button>
                    )}
                </div>

                {orders.length === 0 ? (
                    <div className="text-center py-20">
                        <div className="w-16 h-16 bg-white/5 rounded-full flex items-center justify-center mx-auto mb-6">
                            <Search className="w-6 h-6 text-gray-700" />
                        </div>
                        <h3 className="text-xl font-bold mb-2">No Orders Found</h3>
                        <p className="text-gray-500 text-sm mb-8">You haven't placed any orders yet.</p>
                        <Link to="/menu">
                            <Button className="bg-[#ff4444] hover:bg-[#ff3333] px-8 rounded-xl font-bold">Start Feast</Button>
                        </Link>
                    </div>
                ) : (
                    <div className="space-y-4">
                        {orders.map((order) => (
                            <div
                                key={order.id}
                                onClick={() => navigate(`/order-tracking?id=${order.id}`)}
                                className="bg-[#141212] border border-white/5 rounded-[32px] p-6 hover:border-[#ff4444]/20 transition-all active:scale-[0.98] cursor-pointer group"
                            >
                                <div className="flex items-start justify-between mb-4">
                                    <div className="flex items-center gap-4">
                                        <div className={cn("w-12 h-12 rounded-2xl flex items-center justify-center shadow-lg transition-transform group-hover:scale-110 duration-300", getStatusColor(order.status))}>
                                            {order.status === 'completed' ? <CheckCircle2 className="w-6 h-6 text-white" /> : <Flame className="w-6 h-6 text-white animate-pulse" />}
                                        </div>
                                        <div>
                                            <div className="flex items-center gap-2">
                                                <h4 className="font-black text-lg italic uppercase">{order.order_number}</h4>
                                                {(order.status === 'new' || order.status === 'preparing' || order.status === 'ready') && (
                                                    <span className="text-[8px] font-black bg-[#ff4444]/20 text-[#ff4444] px-2 py-0.5 rounded-full border border-[#ff4444]/30 animate-pulse tracking-widest uppercase">Live Tracking</span>
                                                )}
                                            </div>
                                            <div className="flex items-center gap-2 text-gray-500 text-[10px] font-bold uppercase tracking-widest mt-1">
                                                <Clock className="w-3 h-3 text-[#ff4444]" />
                                                {new Date(order.created_at).toLocaleDateString()} at {new Date(order.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                            </div>
                                        </div>
                                    </div>
                                    <div className="text-right flex flex-col items-end gap-2">
                                        <div>
                                            <span className="block text-white font-black text-lg italic">₹{order.total_amount}</span>
                                            <span className="text-[9px] font-black text-gray-600 uppercase tracking-widest">{order.order_items?.length} items</span>
                                        </div>
                                        <button
                                            onClick={(e) => handleHideOrder(e, order.id)}
                                            className="p-1.5 bg-white/5 rounded-lg text-gray-600 hover:text-red-500 hover:bg-red-500/10 transition-all opacity-0 group-hover:opacity-100"
                                            title="Remove from my view"
                                        >
                                            <Trash2 className="w-3.5 h-3.5" />
                                        </button>
                                    </div>
                                </div>

                                <div className="flex items-center gap-2 overflow-hidden py-1">
                                    {order.order_items?.slice(0, 3).map((item: any, idx: number) => (
                                        <span key={idx} className="bg-white/5 border border-white/5 py-1.5 px-3 rounded-full text-[9px] font-bold text-gray-400 whitespace-nowrap">
                                            {item.item_name} x{item.quantity}
                                        </span>
                                    ))}
                                    {order.order_items?.length > 3 && (
                                        <span className="bg-[#ff4444]/10 text-[#ff4444] py-1.5 px-3 rounded-full text-[9px] font-bold">
                                            +{order.order_items.length - 3} more
                                        </span>
                                    )}
                                </div>

                                <div className="mt-4 flex items-center justify-between pt-4 border-t border-white/[0.03]">
                                    <div className="flex items-center gap-2">
                                        <div className={cn("w-1.5 h-1.5 rounded-full", getStatusColor(order.status))} />
                                        <span className="text-[10px] font-black uppercase tracking-[0.2em] text-gray-500">{order.status}</span>
                                    </div>
                                    <ChevronRight className="w-4 h-4 text-gray-700 group-hover:text-white group-hover:translate-x-1 transition-all" />
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </main>
        </div>
    );
};

export default Orders;
