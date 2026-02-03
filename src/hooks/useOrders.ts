
import { useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase';
import { Order, OrderStatus, PaymentStatus } from '@/data/vendorData';
import { toast } from 'sonner';

export const useOrders = () => {
    const [orders, setOrders] = useState<Order[]>([]);
    const [loading, setLoading] = useState(true);

    const fetchOrders = async () => {
        try {
            setLoading(true);
            // Fetch orders and their items
            const { data: ordersData, error: ordersError } = await supabase
                .from('orders')
                .select(`
                  *,
                  order_items (
                    *,
                    menu_items (
                        base_prep_time,
                        batch_settings
                    )
                  )
                `)
                .order('created_at', { ascending: false });

            if (ordersError) throw ordersError;

            const formattedOrders: Order[] = (ordersData || []).map(o => ({
                id: o.id,
                orderNumber: o.order_number,
                customerName: o.customer_name,
                status: o.status as OrderStatus,
                paymentStatus: o.payment_status as any,
                paymentMethod: o.payment_method,
                total: Number(o.total_amount),
                note: o.note,
                createdAt: new Date(o.created_at),
                estimatedPrepTime: o.estimated_prep_time,
                acceptedAt: o.accepted_at ? new Date(o.accepted_at) : undefined,
                orderType: o.order_type,
                items: o.order_items.map((oi: any) => ({
                    id: oi.id,
                    name: oi.item_name,
                    quantity: oi.quantity,
                    price: Number(oi.unit_price),
                    notes: oi.notes,
                    basePrepTime: oi.menu_items?.base_prep_time,
                    batchSettings: oi.menu_items?.batch_settings
                }))
            }));

            setOrders(formattedOrders);
            // Cache for offline use
            localStorage.setItem('titanz_offline_orders', JSON.stringify(formattedOrders));

        } catch (err) {
            console.error('Error fetching orders:', err);

            // Offline Fallback
            const cached = localStorage.getItem('titanz_offline_orders');
            if (cached) {
                setOrders(JSON.parse(cached));
                toast.warning('Offline Mode Active', { description: 'Loaded from local cache.' });
            } else {
                toast.error('Failed to load orders & no cache available');
            }
        } finally {
            setLoading(false);
        }
    };

    // Online Sync Mechanism
    useEffect(() => {
        const handleOnline = async () => {
            const queue = JSON.parse(localStorage.getItem('titanz_offline_queue') || '[]');
            if (queue.length > 0) {
                toast.loading(`Syncing ${queue.length} offline actions...`, { id: 'sync-process' });

                for (const action of queue) {
                    await updateOrderStatus(action.id, action.status, action.prepTime, true);
                }

                localStorage.removeItem('titanz_offline_queue');
                toast.success("Sync Complete", { id: 'sync-process' });
                fetchOrders();
            }
        };

        window.addEventListener('online', handleOnline);
        return () => window.removeEventListener('online', handleOnline);
    }, []);

    useEffect(() => {
        fetchOrders();

        // Subscribe to real-time changes with granular handlers
        const channel = supabase
            .channel('orders-live-sync')
            .on(
                'postgres_changes',
                { event: 'INSERT', schema: 'public', table: 'orders' },
                (payload) => {
                    console.log('Real-time INSERT:', payload);
                    fetchOrders(); // Fetches full relational data (items, customer)
                    toast.success(`New Order #${payload.new.order_number}`, {
                        id: `order-new-${payload.new.id}`,
                        duration: 2000 // Shortened duration
                    });
                }
            )
            .on(
                'postgres_changes',
                { event: 'UPDATE', schema: 'public', table: 'orders' },
                (payload) => {
                    console.log('Real-time UPDATE:', payload);
                    setOrders(prev => {
                        const existingOrder = prev.find(o => o.id === payload.new.id);

                        // If the status changed and it wasn't triggered locally
                        if (existingOrder && existingOrder.status !== payload.new.status) {
                            toast.info(`Order #${payload.new.order_number} status updated`, {
                                description: "Reflected from another device",
                                id: `order-sync-${payload.new.id}`,
                            });
                        }

                        return prev.map(o =>
                            o.id === payload.new.id
                                ? {
                                    ...o,
                                    status: payload.new.status as OrderStatus,
                                    paymentStatus: payload.new.payment_status,
                                    estimatedPrepTime: payload.new.estimated_prep_time,
                                    acceptedAt: payload.new.accepted_at ? new Date(payload.new.accepted_at) : undefined
                                }
                                : o
                        );
                    });
                }
            )
            .on(
                'postgres_changes',
                { event: 'DELETE', schema: 'public', table: 'orders' },
                (payload) => {
                    console.log('Real-time DELETE:', payload);
                    setOrders(prev => prev.filter(o => o.id !== payload.old.id));
                }
            )
            .subscribe((status) => {
                console.log('Supabase Realtime Status:', status);
                if (status === 'CHANNEL_ERROR') {
                    console.error('Failed to connect to real-time. Make sure Realtime is enabled in Supabase Dashboard.');
                }
            });

        return () => {
            supabase.removeChannel(channel);
        };
    }, []);

    const updateOrderStatus = async (orderId: string, status: OrderStatus, prepTime?: number, isSyncing = false) => {
        // Optimistic update
        const acceptedAt = status === 'preparing' ? new Date() : undefined;

        setOrders(prev => prev.map(o =>
            o.id === orderId
                ? { ...o, status, estimatedPrepTime: prepTime ?? o.estimatedPrepTime, acceptedAt: acceptedAt ?? o.acceptedAt }
                : o
        ));

        const updateData: any = { status };
        if (status === 'preparing') {
            updateData.accepted_at = new Date().toISOString();
            if (prepTime) updateData.estimated_prep_time = prepTime;
        }

        const { error } = await supabase.from('orders').update(updateData).eq('id', orderId);

        if (error) {
            if (!navigator.onLine && !isSyncing) {
                // Queue for offline sync
                const queue = JSON.parse(localStorage.getItem('titanz_offline_queue') || '[]');
                queue.push({ id: orderId, status, prepTime });
                localStorage.setItem('titanz_offline_queue', JSON.stringify(queue));
                toast.warning("Action Queued (Offline)", { description: "Will sync when online." });
                return;
            }

            toast.error('Failed to update status');
            fetchOrders(); // Revert
        } else if (status === 'preparing' && !isSyncing) {
            toast.success(`Order Accepted for ${prepTime} Minutes`);
        }
    };

    const updatePaymentStatus = async (orderId: string, status: PaymentStatus) => {
        setOrders(prev => prev.map(o =>
            o.id === orderId ? { ...o, paymentStatus: status } : o
        ));

        const { error } = await supabase.from('orders').update({ payment_status: status }).eq('id', orderId);

        if (error) {
            toast.error('Failed to update payment status');
            fetchOrders();
        } else {
            toast.success(`Payment marked as ${status}`);
        }
    };

    const deleteOrder = async (orderId: string) => {
        try {
            const { error } = await supabase
                .from('orders')
                .delete()
                .eq('id', orderId);

            if (error) {
                console.error('Database deletion failed:', error);
                toast.error(`Delete failed: ${error.message}`);
                return;
            }

            toast.success('Order deleted successfully');
            setOrders(prev => prev.filter(o => o.id !== orderId));
        } catch (err: any) {
            console.error('Error deleting order:', err);
            toast.error(err.message || 'Failed to delete order');
        }
    };

    return { orders, loading, updateOrderStatus, deleteOrder, updatePaymentStatus, refetch: fetchOrders };
};
