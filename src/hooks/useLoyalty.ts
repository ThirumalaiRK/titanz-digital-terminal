import { useState, useEffect } from 'react';
import { supabase } from '@/lib/supabase';
import { toast } from 'sonner';
import { secureStorage } from '@/lib/encryption';

export interface LoyaltyCustomer {
    id: string;
    phone_number: string;
    titanz_id: string;
    full_name: string | null;
    points_balance: number;
    whatsapp_opt_in: boolean;
}

export const useLoyalty = () => {
    const [customer, setCustomer] = useState<LoyaltyCustomer | null>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        // Check secure storage for phone number or identity
        const savedPhone = secureStorage.getItem('titanz_customer_phone');
        const savedId = secureStorage.getItem('titanz_customer_id');

        if (savedPhone) {
            fetchCustomer(savedPhone);
        } else if (savedId) {
            loginWithId(savedId);
        } else {
            setLoading(false);
        }
    }, []);

    const fetchCustomer = async (phone: string) => {
        try {
            setLoading(true);
            const { data, error } = await supabase
                .from('customers')
                .select('*')
                .eq('phone_number', phone)
                .single();

            if (data) {
                setCustomer(data);
                secureStorage.setItem('titanz_customer_phone', phone);
            }
        } catch (err) {
            console.error('Error fetching loyalty customer:', err);
        } finally {
            setLoading(false);
        }
    };

    const loginWithId = async (input: string) => {
        try {
            setLoading(true);
            // Search by Phone or Titanz ID
            const isPhone = /^\d+$/.test(input) && input.length >= 10;

            const query = supabase.from('customers').select('*');

            if (isPhone) {
                query.eq('phone_number', input);
            } else {
                query.eq('titanz_id', input.toUpperCase());
            }

            const { data, error } = await query.single();

            if (data) {
                setCustomer(data);
                if (isPhone) {
                    secureStorage.setItem('titanz_customer_phone', input);
                    secureStorage.removeItem('titanz_customer_id');
                } else {
                    secureStorage.setItem('titanz_customer_id', input.toUpperCase());
                    secureStorage.removeItem('titanz_customer_phone');
                }
                toast.success(`Welcome back, ${data.full_name || 'Titanz Member'}!`);
                return data;
            } else {
                toast.error('Identity not found. Try your phone number.');
                return null;
            }
        } catch (err) {
            console.error('Error logging in:', err);
            return null;
        } finally {
            setLoading(false);
        }
    };

    const registerCustomer = async (phone: string, name: string, optIn: boolean) => {
        try {
            setLoading(true);

            // Check if exists first
            const { data: existing } = await supabase
                .from('customers')
                .select('*')
                .eq('phone_number', phone)
                .single();

            if (existing) {
                setCustomer(existing);
                secureStorage.setItem('titanz_customer_phone', phone);
                toast.success(`Welcome back, ${existing.full_name}!`);
                return existing;
            }

            // Generate Titanz ID 
            const prefix = "TNZ";
            const random = Math.random().toString(36).substring(2, 6).toUpperCase();
            const newId = `${prefix}-${phone.slice(-4)}-${random}`;

            const { data, error } = await supabase
                .from('customers')
                .insert({
                    phone_number: phone,
                    full_name: name,
                    whatsapp_opt_in: optIn,
                    titanz_id: newId,
                    points_balance: 10 // Starting bonus
                })
                .select()
                .single();

            if (error) throw error;

            setCustomer(data);
            secureStorage.setItem('titanz_customer_phone', phone);
            toast.success('Registration successful! Use your Phone or Titanz ID to login.');
            return data;
        } catch (err) {
            console.error('Error registering customer:', err);
            throw err;
        } finally {
            setLoading(false);
        }
    };

    const addPoints = async (points: number) => {
        if (!customer) return;
        try {
            const { data, error } = await supabase
                .from('customers')
                .update({ points_balance: customer.points_balance + points })
                .eq('id', customer.id)
                .select()
                .single();

            if (data) setCustomer(data);
        } catch (err) {
            console.error('Error adding points:', err);
        }
    };

    const redeemReward = async (reward: any) => {
        if (!customer) return { success: false };
        if (customer.points_balance < reward.points_cost) {
            toast.error("Insufficient points balance.");
            return { success: false };
        }

        try {
            // 1. Deduct points
            const { error: updateError } = await supabase
                .from('customers')
                .update({ points_balance: customer.points_balance - reward.points_cost })
                .eq('id', customer.id);

            if (updateError) throw updateError;

            // 2. Create Redemption Record
            const { data: redemption, error: insertError } = await supabase
                .from('loyalty_redemptions')
                .insert({
                    customer_id: customer.id,
                    reward_id: reward.id,
                    reward_name: reward.name,
                    points_cost: reward.points_cost,
                    status: 'pending'
                })
                .select()
                .single();

            if (insertError) throw insertError;

            // Update local state
            setCustomer(prev => prev ? ({ ...prev, points_balance: prev.points_balance - reward.points_cost }) : null);

            return { success: true, redemptionId: redemption.id };

        } catch (err) {
            console.error('Error redeeming reward:', err);
            toast.error("Redemption failed. Please try again.");
            // Ideally rollback points here if insert fails, but keeping simple for now
            return { success: false };
        }
    };

    const logoutLoyalty = () => {
        secureStorage.removeItem('titanz_customer_phone');
        secureStorage.removeItem('titanz_customer_id');
        setCustomer(null);
        toast.info('Logged out from Titanz Identity');
    };

    useEffect(() => {
        if (!customer?.id) return;

        console.log('Subscribing to real-time updates for customer:', customer.id);
        const channel = supabase
            .channel(`customer-realtime-${customer.id}`)
            .on('postgres_changes', {
                event: 'UPDATE',
                schema: 'public',
                table: 'customers',
                filter: `id=eq.${customer.id}`
            }, (payload) => {
                console.log('Real-time update received:', payload.new);
                setCustomer(payload.new as LoyaltyCustomer);

                // Optional: Show toast on significant point changes
                if (payload.new.points_balance > (payload.old as LoyaltyCustomer)?.points_balance) {
                    const added = payload.new.points_balance - (payload.old as LoyaltyCustomer).points_balance;
                    toast.success(`You received ${added} new points!`);
                }
            })
            .subscribe();

        return () => {
            supabase.removeChannel(channel);
        };
    }, [customer?.id]);

    return {
        customer,
        loading,
        fetchCustomer,
        loginWithId,
        registerCustomer,
        addPoints,
        logoutLoyalty,
        redeemReward
    };
};
