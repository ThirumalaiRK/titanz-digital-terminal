import { useState } from 'react';
import { supabase } from '@/lib/supabase';
import { toast } from 'sonner';

export interface LoyaltyCustomer {
    id: string;
    phone_number: string;
    titanz_id: string;
    full_name: string | null;
    points_balance: number;
    whatsapp_opt_in: boolean;
}

export const useAdminLoyalty = () => {
    const [scannedCustomer, setScannedCustomer] = useState<LoyaltyCustomer | null>(null);
    const [loading, setLoading] = useState(false);

    const findCustomerById = async (titanzId: string) => {
        try {
            setLoading(true);
            const { data, error } = await supabase
                .from('customers')
                .select('*')
                .eq('titanz_id', titanzId.toUpperCase())
                .maybeSingle();

            if (data) {
                setScannedCustomer(data);
                toast.success(`Found Member: ${data.full_name || 'Anonymous'}`);
                return data;
            } else {
                toast.error('Titan ID not found');
                return null;
            }
        } catch (err) {
            console.error('Error finding customer:', err);
            return null;
        } finally {
            setLoading(false);
        }
    };

    const awardPoints = async (customerId: string, points: number) => {
        try {
            setLoading(true);
            const { data, error } = await supabase.rpc('award_points', {
                target_customer_id: customerId,
                points_to_add: points
            });

            if (error) {
                // Fallback to manual update if RPC doesn't exist
                const { data: customer } = await supabase.from('customers').select('points_balance').eq('id', customerId).single();
                const { error: updateError } = await supabase
                    .from('customers')
                    .update({ points_balance: (customer?.points_balance || 0) + points })
                    .eq('id', customerId);

                if (updateError) throw updateError;
            }

            // Refresh local state
            const { data: updated } = await supabase.from('customers').select('*').eq('id', customerId).single();
            if (updated) setScannedCustomer(updated);

            toast.success(`Awarded ${points} Points!`);
            return true;
        } catch (err) {
            console.error('Error awarding points:', err);
            toast.error('Failed to award points');
            return false;
        } finally {
            setLoading(false);
        }
    };

    const redeemReward = async (customerId: string, pointsCost: number, rewardName: string) => {
        if (!scannedCustomer || scannedCustomer.points_balance < pointsCost) {
            toast.error('Insufficient points balance');
            return false;
        }

        try {
            setLoading(true);
            const { error } = await supabase
                .from('customers')
                .update({ points_balance: scannedCustomer.points_balance - pointsCost })
                .eq('id', customerId);

            if (error) throw error;

            // Refresh local state
            const { data: updated } = await supabase.from('customers').select('*').eq('id', customerId).single();
            if (updated) setScannedCustomer(updated);

            // toast.success(`Redeemed: ${rewardName}`); 
            // SUCCESS HANDLED BY UI MODAL NOW
            return true;
        } catch (err) {
            console.error('Error redeeming reward:', err);
            toast.error('Failed to redeem reward');
            return false;
        } finally {
            setLoading(false);
        }
    };

    return {
        scannedCustomer,
        setScannedCustomer,
        loading,
        findCustomerById,
        awardPoints,
        redeemReward
    };
};
