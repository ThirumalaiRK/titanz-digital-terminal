import { useState, useEffect, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { supabase } from '@/lib/supabase';
import { toast } from 'sonner';
import {
    Flame,
    Plus,
    Search,
    Download,
    Users,
    Ticket,
    Activity,
    ChevronDown,
    MoreVertical,
    MoreHorizontal,
    Mail,
    Phone,
    Gift,
    Trash2,
    Edit3,
    Image as ImageIcon,
    CheckCircle2,
    AlertCircle,
    X,
    Filter,
    UserPlus,
    RefreshCcw,
    Zap,
    ArrowRight,
    QrCode,
    RotateCcw
} from 'lucide-react';
import AdminLayout from '@/components/admin/AdminLayout';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
    DialogFooter,
    DialogDescription
} from '@/components/ui/dialog';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { cn } from '@/lib/utils';

// --- Interfaces ---

interface Customer {
    id: string;
    full_name: string;
    phone_number: string;
    titanz_id: string;
    points_balance: number;
    status: 'Active' | 'Blocked' | 'Pending';
    total_orders: number;
    last_order: string;
    email?: string;
}

interface Reward {
    id: string;
    name: string;
    description: string;
    points_cost: number;
    image_url: string;
    is_active: boolean;
}

interface BackendStats {
    total_members: number;
    total_points: number;
    active_today: number;
}

const mockCustomers: Customer[] = [
    { id: '1', full_name: 'Alex Chen', phone_number: '+1 (555) 012-3456', email: 'alex.c@example.com', titanz_id: 'TZ-8821', points_balance: 1250, status: 'Active', total_orders: 42, last_order: 'Oct 24, 2023' },
    { id: '2', full_name: 'Sarah Johnson', phone_number: '+1 (555) 987-6543', email: 's.johnson@email.com', titanz_id: 'TZ-9932', points_balance: 3450, status: 'Active', total_orders: 128, last_order: 'Oct 22, 2023' },
    { id: '3', full_name: 'Michael Smith', phone_number: '+1 (555) 234-5678', email: 'mike.smith@test.com', titanz_id: 'TZ-1102', points_balance: 200, status: 'Blocked', total_orders: 5, last_order: 'Sep 15, 2023' },
];

const AdminLoyalty = () => {
    const [activeTab, setActiveTab] = useState<'customers' | 'rewards' | 'redemptions'>('customers');
    const [customers, setCustomers] = useState<Customer[]>([]);
    const [rewards, setRewards] = useState<Reward[]>([]);
    const [redemptions, setRedemptions] = useState<any[]>([]);
    const [stats, setStats] = useState<BackendStats>({ total_members: 0, total_points: 0, active_today: 0 });
    const [loading, setLoading] = useState(true);
    const [isRefreshing, setIsRefreshing] = useState(false);
    const [searchQuery, setSearchQuery] = useState('');
    const [statusFilter, setStatusFilter] = useState('all');

    // Selection/State for Rewards
    const [isRewardModalOpen, setIsRewardModalOpen] = useState(false);
    const [editingReward, setEditingReward] = useState<Reward | null>(null);
    const [rewardFormData, setRewardFormData] = useState({
        name: '',
        description: '',
        points_cost: 0,
        image_url: '',
        is_active: true
    });

    // Modals for Member Management
    const [isAddMemberModalOpen, setIsAddMemberModalOpen] = useState(false);
    const [memberFormData, setMemberFormData] = useState({
        full_name: '',
        phone_number: '',
        email: ''
    });

    useEffect(() => {
        syncBackend();

        // High-Sensitivity Real-time Engine
        const channel = supabase
            .channel('admin_loyalty_grid')
            .on('postgres_changes', { event: '*', schema: 'public', table: 'customers' }, (payload) => {
                console.log('Loyalty Update (Customers):', payload);
                syncBackend(true);
            })
            .on('postgres_changes', { event: '*', schema: 'public', table: 'orders' }, (payload) => {
                console.log('Loyalty Update (Orders):', payload);
                syncBackend(true);
            })
            .on('postgres_changes', { event: '*', schema: 'public', table: 'order_items' }, () => {
                // Secondary trigger for complex order stats
                syncBackend(true);
            })
            .on('postgres_changes', { event: '*', schema: 'public', table: 'loyalty_redemptions' }, () => {
                fetchRedemptions();
            })
            .subscribe();

        return () => {
            supabase.removeChannel(channel);
        };
    }, []);

    const syncBackend = async (silent = false) => {
        try {
            if (!silent) setLoading(true);
            else setIsRefreshing(true);

            // Fetch Redemptions
            await fetchRedemptions();

            // Call the "Proper Backend Logic" (RPC Service)
            const { data, error } = await supabase.rpc('get_admin_loyalty_stats');

            if (data) {
                setStats({
                    total_members: data.total_members || 0,
                    total_points: data.total_points || 0,
                    active_today: data.active_today || 0
                });

                // Mapping backend structure to UI interface
                const mappedMembers: Customer[] = (data.members || []).map((m: any) => ({
                    id: m.id,
                    full_name: m.full_name || 'Anonymous',
                    phone_number: m.phone_number,
                    titanz_id: m.titanz_id,
                    points_balance: m.points_balance || 0,
                    status: m.status || 'Active',
                    total_orders: m.total_orders || 0,
                    last_order: m.last_order ? new Date(m.last_order).toLocaleDateString() : 'N/A',
                    email: m.email
                }));

                setCustomers(mappedMembers);
            }

            // Also fetch rewards independently as they are less dynamic
            const { data: rewardsData } = await supabase.from('loyalty_rewards').select('*').order('points_cost');
            if (rewardsData) setRewards(rewardsData);

        } catch (error: any) {
            console.error('Backend sync failed:', error);
            if (!silent) toast.error('Sync failed', { description: 'Falling back to safe mode components.' });
        } finally {
            setLoading(false);
            setIsRefreshing(false);
        }
    };

    const fetchRedemptions = async () => {
        const { data } = await supabase
            .from('loyalty_redemptions')
            .select(`
                *,
                customers (full_name, titanz_id)
            `)
            .order('created_at', { ascending: false });

        if (data) setRedemptions(data);
    };

    const approveRedemption = async (id: string) => {
        const { error } = await supabase
            .from('loyalty_redemptions')
            .update({
                status: 'claimed',
                claimed_at: new Date().toISOString()
            })
            .eq('id', id);

        if (error) {
            toast.error("Failed to approve");
        } else {
            toast.success("Reward Claimed & Verified");
            fetchRedemptions();
        }
    };

    const deleteRedemption = async (id: string) => {
        if (!window.confirm("Delete this redemption record? This cannot be undone.")) return;

        const { error } = await supabase
            .from('loyalty_redemptions')
            .delete()
            .eq('id', id);

        if (error) {
            toast.error("Failed to delete");
        } else {
            toast.success("Record removed");
            setRedemptions(prev => prev.filter(r => r.id !== id));
        }
    };

    const handleAddMember = async (e: React.FormEvent) => {
        e.preventDefault();
        try {
            // Generate TZ-ID (Simple random for now)
            const tzId = `TZ-${Math.floor(1000 + Math.random() * 9000)}`;

            const { error } = await supabase.from('customers').insert([{
                ...memberFormData,
                titanz_id: tzId,
                points_balance: 0,
                status: 'Active'
            }]);

            if (error) throw error;

            toast.success('Member Registered', {
                description: `${memberFormData.full_name} has been issued ID: ${tzId}`
            });
            setIsAddMemberModalOpen(false);
            setMemberFormData({ full_name: '', phone_number: '', email: '' });
            syncBackend(true);
        } catch (error: any) {
            toast.error('Registration failed', { description: error.message });
        }
    };

    const handleResetMembership = async (id: string, name: string) => {
        if (!window.confirm(`Are you sure you want to reset points for ${name}?`)) return;

        const { error } = await supabase
            .from('customers')
            .update({
                points_balance: 0,
                status: 'Active'
            })
            .eq('id', id);

        if (error) {
            toast.error('Reset failed');
        } else {
            toast.success('Membership Reset', { description: `${name}'s points have been cleared and status active.` });
            syncBackend(true);
        }
    };

    const handleDeleteMember = async (id: string, name: string) => {
        if (!window.confirm(`PERMANENTLY DELETE member ${name}? This cannot be undone.`)) return;

        const { error, count } = await supabase
            .from('customers')
            .delete({ count: 'exact' })
            .eq('id', id);

        if (error) {
            console.error('Delete error:', error);
            toast.error('Delete failed', { description: error.message || 'Database error' });
        } else if (count === 0) {
            toast.error('Delete failed', { description: 'Record not found or permission denied.' });
        } else {
            toast.success('Member Deleted');
            setCustomers(prev => prev.filter(c => c.id !== id));
            setStats(prev => ({ ...prev, total_members: Math.max(0, prev.total_members - 1) }));
        }
    };

    const filteredCustomers = useMemo(() => {
        return customers.filter(c => {
            const matchesSearch = c.full_name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                c.phone_number.includes(searchQuery) ||
                c.titanz_id.toLowerCase().includes(searchQuery.toLowerCase());
            const matchesStatus = statusFilter === 'all' || c.status.toLowerCase() === statusFilter.toLowerCase();
            return matchesSearch && matchesStatus;
        });
    }, [customers, searchQuery, statusFilter]);

    const handleOpenRewardModal = (reward: Reward | null = null) => {
        if (reward) {
            setEditingReward(reward);
            setRewardFormData({
                name: reward.name,
                description: reward.description || '',
                points_cost: reward.points_cost,
                image_url: reward.image_url || '',
                is_active: reward.is_active
            });
        } else {
            setEditingReward(null);
            setRewardFormData({ name: '', description: '', points_cost: 0, image_url: '', is_active: true });
        }
        setIsRewardModalOpen(true);
    };

    const handleSaveReward = async (e: React.FormEvent) => {
        e.preventDefault();
        try {
            if (editingReward) {
                await supabase.from('loyalty_rewards').update(rewardFormData).eq('id', editingReward.id);
                toast.success('Reward updated');
            } else {
                await supabase.from('loyalty_rewards').insert([rewardFormData]);
                toast.success('Reward published');
            }
            setIsRewardModalOpen(false);
            syncBackend(true);
        } catch (error: any) {
            toast.error('Save failed');
        }
    };

    return (
        <AdminLayout title="Loyalty Management">
            <div className="space-y-6">

                {/* --- Header Row --- */}
                <div className="flex flex-col xl:flex-row xl:items-end justify-between gap-6 pb-2">
                    <div className="flex items-center gap-5">
                        <div className="w-16 h-16 bg-gradient-to-br from-[#ff4444]/20 to-[#ff4444]/5 rounded-3xl flex items-center justify-center border border-[#ff4444]/20 shadow-lg shadow-red-900/10">
                            <Zap className={cn("w-8 h-8 text-[#ff4444]", isRefreshing && "animate-pulse")} />
                        </div>
                        <div className="space-y-1">
                            <h1 className="text-4xl font-black text-white italic tracking-tighter uppercase leading-none font-display">Loyalty Engine</h1>
                            <div className="flex items-center gap-2">
                                <div className="flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-emerald-500/10 border border-emerald-500/20">
                                    <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse shadow-[0_0_8px_rgba(16,185,129,0.5)]" />
                                    <span className="text-[9px] font-black text-emerald-500 uppercase tracking-widest leading-none">System Live</span>
                                </div>
                            </div>
                        </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-3">
                        <Link to="/admin/loyalty/scanner">
                            <Button
                                className="bg-white text-black hover:bg-gray-200 rounded-2xl h-12 px-8 font-black shadow-xl shadow-white/5 transition-all gap-2.5 active:scale-95 font-display italic uppercase tracking-wide text-sm"
                            >
                                <QrCode className="w-4 h-4" />
                                Scan Member
                            </Button>
                        </Link>
                        <div className="h-8 w-[1px] bg-white/10 mx-1 hidden sm:block" />
                        <Button
                            variant="outline"
                            onClick={() => syncBackend(true)}
                            className="bg-[#1a1616] border-white/10 rounded-2xl h-12 px-6 font-black text-gray-400 hover:text-white hover:bg-white/5 transition-all gap-2 text-xs uppercase tracking-wider"
                        >
                            <RefreshCcw className={cn("w-3.5 h-3.5", isRefreshing && "animate-spin")} />
                            Sync
                        </Button>
                        <Button
                            onClick={() => setIsAddMemberModalOpen(true)}
                            className="bg-[#ff4444] hover:bg-[#d63a3a] text-white rounded-2xl h-12 px-6 font-black shadow-lg shadow-red-900/20 transition-all gap-2 active:scale-95 font-display italic uppercase tracking-wide text-xs"
                        >
                            <Plus className="w-4 h-4" />
                            New Member
                        </Button>
                    </div>
                </div>

                {/* --- Dynamic Stats Grid --- */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div className="bg-[#1a1616] border border-white/5 rounded-3xl p-6 relative overflow-hidden">
                        <div className="absolute top-0 right-0 w-32 h-32 bg-[#ff4444] blur-[80px] opacity-[0.03] -mr-16 -mt-16" />
                        <span className="text-[10px] font-black text-gray-600 uppercase tracking-widest">Total Community</span>
                        <p className="text-4xl font-black text-white italic tracking-tighter mt-1 font-display">{stats.total_members.toLocaleString()}</p>
                        <div className="flex items-center gap-1.5 text-emerald-500 mt-2 font-black text-[10px] uppercase">
                            <Activity className="w-3 h-3" />
                            Global Index
                        </div>
                    </div>
                    <div className="bg-[#1a1616] border border-white/5 rounded-3xl p-6 relative overflow-hidden">
                        <span className="text-[10px] font-black text-gray-600 uppercase tracking-widest">Points Liquidity</span>
                        <p className="text-4xl font-black text-white italic tracking-tighter mt-1 font-display">{stats.total_points.toLocaleString()}</p>
                        <div className="flex items-center gap-1.5 text-[#ff4444] mt-2 font-black text-[10px] uppercase tracking-widest">
                            Distributed Assets
                        </div>
                    </div>
                    <div className="bg-[#1a1616] border border-white/5 rounded-3xl p-6 relative overflow-hidden">
                        <span className="text-[10px] font-black text-gray-600 uppercase tracking-widest">Pending Claims</span>
                        <p className="text-4xl font-black text-white italic tracking-tighter mt-1 font-display">
                            {redemptions.filter(r => r.status === 'pending').length}
                        </p>
                        <div className="flex items-center gap-1.5 text-[#ff4444] mt-2 font-black text-[10px] uppercase">
                            <Ticket className="w-3 h-3" />
                            Action Needed
                        </div>
                    </div>
                </div>

                {/* --- Tab Control & Filtering --- */}
                <div className="flex flex-col gap-6">
                    <div className="flex flex-col md:flex-row gap-4 items-center justify-between">
                        {/* Scrollable Tab Bar for Mobile */}
                        <div className="w-full md:w-auto overflow-x-auto pb-2 md:pb-0 -mx-4 md:mx-0 px-4 md:px-0 no-scrollbar">
                            <div className="flex bg-[#1a1616] p-1.5 rounded-2xl border border-white/5 w-max md:w-fit">
                                <button
                                    onClick={() => setActiveTab('customers')}
                                    className={cn(
                                        "px-6 py-3 rounded-xl text-xs font-black uppercase tracking-widest transition-all font-display italic min-w-[100px]",
                                        activeTab === 'customers' ? "bg-[#ff4444] text-white shadow-lg" : "text-gray-500 hover:text-white"
                                    )}
                                >
                                    Directory
                                </button>
                                <button
                                    onClick={() => setActiveTab('redemptions')}
                                    className={cn(
                                        "px-6 py-3 rounded-xl text-xs font-black uppercase tracking-widest transition-all font-display italic min-w-[120px]",
                                        activeTab === 'redemptions' ? "bg-[#ff4444] text-white shadow-lg" : "text-gray-500 hover:text-white"
                                    )}
                                >
                                    Redemption Desk
                                </button>
                                <button
                                    onClick={() => setActiveTab('rewards')}
                                    className={cn(
                                        "px-6 py-3 rounded-xl text-xs font-black uppercase tracking-widest transition-all font-display italic min-w-[120px]",
                                        activeTab === 'rewards' ? "bg-[#ff4444] text-white shadow-lg" : "text-gray-500 hover:text-white"
                                    )}
                                >
                                    Marketplace
                                </button>
                            </div>
                        </div>

                        {/* Search Bar */}
                        <div className="w-full md:w-auto relative">
                            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-600" />
                            <Input
                                placeholder="Search DB..."
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                                className="w-full md:w-[350px] bg-[#1a1616] border-white/5 h-12 md:h-14 pl-12 rounded-2xl text-white placeholder-gray-600 focus:ring-2 focus:ring-[#ff4444]/20 transition-all text-sm font-bold"
                            />
                        </div>
                    </div>
                </div>

                {/* --- Main Data List --- */}
                {activeTab === 'customers' && (
                    <div className="space-y-4">
                        {loading ? (
                            <div className="flex flex-col items-center justify-center py-20 gap-4">
                                <div className="w-12 h-12 border-4 border-[#ff4444] border-t-transparent rounded-full animate-spin" />
                                <span className="text-[10px] font-black text-gray-500 uppercase tracking-[0.3em]">Connecting to Engine...</span>
                            </div>
                        ) : filteredCustomers.map((customer) => (
                            <div key={customer.id} className="bg-[#1a1616] border border-white/5 rounded-[40px] p-6 group hover:border-[#ff4444]/30 transition-all active:scale-[0.99] flex flex-col md:flex-row md:items-center justify-between gap-6 relative overflow-hidden">
                                <div className="absolute left-0 top-0 bottom-0 w-1.5 bg-[#ff4444] opacity-0 group-hover:opacity-100 transition-opacity" />

                                <div className="flex items-center gap-6">
                                    <div className="w-16 h-16 rounded-[24px] bg-gradient-to-br from-[#1a1616] to-[#0f0f0f] flex items-center justify-center text-white font-black text-2xl border-2 border-white/5 shadow-2xl uppercase italic group-hover:border-[#ff4444]/40 transition-all font-display">
                                        {customer.full_name?.split(' ').map((n: string) => n[0]).join('').slice(0, 2) || '??'}
                                    </div>
                                    <div>
                                        <div className="flex items-center gap-3 mb-1">
                                            <h3 className="text-xl font-black text-white italic uppercase tracking-tighter leading-tight font-display">{customer.full_name}</h3>
                                            <span className={cn(
                                                "text-[9px] font-black uppercase px-2 py-0.5 rounded-lg border",
                                                customer.status === 'Active' ? "bg-emerald-500/10 text-emerald-500 border-emerald-500/20" : "bg-red-500/10 text-red-500 border-red-500/20"
                                            )}>
                                                {customer.status}
                                            </span>
                                        </div>
                                        <div className="flex flex-wrap items-center gap-x-6 gap-y-2">
                                            <div className="flex items-center gap-2 text-gray-500">
                                                <Phone className="w-3.5 h-3.5" />
                                                <span className="text-xs font-bold">{customer.phone_number}</span>
                                            </div>
                                            <div className="flex items-center gap-2 text-gray-500">
                                                <Zap className="w-3.5 h-3.5 text-[#ff4444]" />
                                                <span className="text-xs font-black uppercase italic tracking-widest font-display">{customer.titanz_id}</span>
                                            </div>
                                        </div>
                                    </div>
                                </div>

                                <div className="flex items-center gap-10 md:gap-16 border-t md:border-t-0 md:border-l border-white/5 pt-6 md:pt-0 md:pl-16">
                                    <div className="space-y-1">
                                        <span className="text-[10px] font-black text-gray-600 uppercase tracking-widest">Identity Level</span>
                                        <div className="flex items-center gap-2">
                                            <p className="text-2xl font-black text-white italic tabular-nums font-display">{customer.points_balance.toLocaleString()}</p>
                                            <span className="text-[10px] font-black text-emerald-500 uppercase font-display">Pts</span>
                                        </div>
                                    </div>
                                    <div className="space-y-1">
                                        <span className="text-[10px] font-black text-gray-600 uppercase tracking-widest">Orders</span>
                                        <p className="text-2xl font-black text-white italic tabular-nums font-display">{customer.total_orders}</p>
                                    </div>

                                    <DropdownMenu>
                                        <DropdownMenuTrigger asChild>
                                            <button className="w-12 h-12 rounded-2xl bg-white/5 flex items-center justify-center text-gray-600 hover:text-[#ff4444] hover:bg-white/10 transition-all self-center ml-auto">
                                                <MoreVertical className="w-6 h-6" />
                                            </button>
                                        </DropdownMenuTrigger>
                                        <DropdownMenuContent align="end" className="bg-[#1a1616] border-white/10 text-white min-w-[180px]">
                                            <DropdownMenuItem
                                                onClick={() => handleResetMembership(customer.id, customer.full_name)}
                                                className="hover:bg-white/5 cursor-pointer text-yellow-500"
                                            >
                                                <RotateCcw className="w-4 h-4 mr-2" />
                                                Reset Points
                                            </DropdownMenuItem>
                                            <DropdownMenuItem
                                                onClick={() => handleDeleteMember(customer.id, customer.full_name)}
                                                className="hover:bg-red-500/10 cursor-pointer text-red-500"
                                            >
                                                <Trash2 className="w-4 h-4 mr-2" />
                                                Delete Member
                                            </DropdownMenuItem>
                                        </DropdownMenuContent>
                                    </DropdownMenu>
                                </div>
                            </div>
                        ))}
                    </div>
                )}

                {activeTab === 'redemptions' && (
                    <div className="space-y-4 animate-in fade-in slide-in-from-bottom-4 duration-500">
                        {redemptions.filter(r =>
                            r.customers?.full_name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
                            r.customers?.titanz_id?.toLowerCase().includes(searchQuery.toLowerCase()) ||
                            r.reward_name?.toLowerCase().includes(searchQuery.toLowerCase())
                        ).length === 0 ? (
                            <div className="text-center py-20 text-gray-500">
                                <Ticket className="w-12 h-12 mx-auto mb-4 opacity-20" />
                                <h3 className="text-lg font-black uppercase italic">No Redemptions Found</h3>
                                <p className="text-xs mt-2">Try adjusting your search or wait for new requests.</p>
                            </div>
                        ) : redemptions.filter(r =>
                            r.customers?.full_name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
                            r.customers?.titanz_id?.toLowerCase().includes(searchQuery.toLowerCase()) ||
                            r.reward_name?.toLowerCase().includes(searchQuery.toLowerCase())
                        ).map((redemption) => (
                            <div key={redemption.id} className={cn(
                                "border rounded-[32px] p-6 flex flex-col md:flex-row items-center justify-between gap-6 relative overflow-hidden transition-all",
                                redemption.status === 'pending'
                                    ? "bg-[#1a1616] border-white/10 hover:border-[#ff4444]/40"
                                    : "bg-black/20 border-white/5 opacity-60 hover:opacity-100"
                            )}>
                                {redemption.status === 'pending' && <div className="absolute left-0 top-0 bottom-0 w-1.5 bg-[#ff4444] animate-pulse" />}

                                <div className="flex items-center gap-6 w-full md:w-auto">
                                    <div className={cn(
                                        "w-16 h-16 rounded-[24px] flex items-center justify-center text-white border-2 border-white/5 shadow-2xl",
                                        redemption.status === 'pending' ? "bg-[#ff4444]/10" : "bg-emerald-500/10"
                                    )}>
                                        <Gift className={cn("w-7 h-7", redemption.status === 'pending' ? "text-[#ff4444]" : "text-emerald-500")} />
                                    </div>
                                    <div>
                                        <div className="flex items-center gap-3 mb-1">
                                            <h3 className="text-xl font-black text-white italic uppercase tracking-tighter leading-tight font-display">{redemption.reward_name}</h3>
                                            <span className={cn(
                                                "text-[9px] font-black uppercase px-2 py-0.5 rounded-lg border",
                                                redemption.status === 'pending' ? "bg-yellow-500/10 text-yellow-500 border-yellow-500/20" : "bg-emerald-500/10 text-emerald-500 border-emerald-500/20"
                                            )}>
                                                {redemption.status}
                                            </span>
                                        </div>
                                        <div className="flex flex-wrap items-center gap-x-6 gap-y-2">
                                            <div className="flex items-center gap-2 text-gray-500">
                                                <Zap className="w-3.5 h-3.5 text-[#ff4444]" />
                                                <span className="text-xs font-bold">{redemption.customers?.titanz_id}</span>
                                            </div>
                                            <div className="flex items-center gap-2 text-gray-500">
                                                <span className="text-xs font-black uppercase italic tracking-widest font-display text-white">{redemption.customers?.full_name}</span>
                                            </div>
                                            <span className="text-[10px] bg-white/5 px-2 py-0.5 rounded text-gray-500 font-mono">
                                                {new Date(redemption.created_at).toLocaleTimeString()}
                                            </span>
                                        </div>
                                    </div>
                                </div>

                                <div className="flex items-center gap-6 ml-auto">
                                    <div className="text-right hidden md:block">
                                        <span className="text-[10px] font-black text-gray-600 uppercase tracking-widest">Cost</span>
                                        <p className="text-xl font-black text-white italic tabular-nums font-display">{redemption.points_cost}</p>
                                    </div>

                                    {redemption.status === 'pending' ? (
                                        <Button
                                            onClick={() => approveRedemption(redemption.id)}
                                            className="bg-[#2a2a2a] hover:bg-emerald-600 hover:text-white text-emerald-500 border border-emerald-500/20 h-12 rounded-2xl px-6 font-black uppercase italic shadow-lg transition-all active:scale-95"
                                        >
                                            <CheckCircle2 className="w-4 h-4 mr-2" />
                                            Verify & Claim
                                        </Button>
                                    ) : (
                                        <div className="h-12 px-6 flex items-center justify-center rounded-2xl bg-white/5 border border-white/5 text-gray-500 text-xs font-black uppercase tracking-widest">
                                            Completed
                                        </div>
                                    )}

                                    <button
                                        onClick={() => deleteRedemption(redemption.id)}
                                        className="h-12 w-12 rounded-2xl bg-white/5 border border-white/5 flex items-center justify-center text-gray-500 hover:text-[#ff4444] hover:bg-[#ff4444]/10 transition-all active:scale-90"
                                        title="Delete Record"
                                    >
                                        <Trash2 className="w-4 h-4" />
                                    </button>
                                </div>
                            </div>
                        ))}
                    </div>
                )}

                {activeTab === 'rewards' && (
                    /* --- Marketplace --- */
                    <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
                        <button
                            onClick={() => handleOpenRewardModal()}
                            className="bg-[#1a1616] border border-dashed border-white/10 rounded-[40px] p-8 flex flex-col items-center justify-center gap-4 hover:border-[#ff4444]/50 group transition-all h-[300px]"
                        >
                            <div className="w-14 h-14 bg-white/5 rounded-2xl flex items-center justify-center group-hover:bg-[#ff4444] transition-all group-hover:rotate-90">
                                <Plus className="w-6 h-6 text-gray-500 group-hover:text-white" />
                            </div>
                            <span className="text-sm font-black text-gray-500 uppercase tracking-widest group-hover:text-white transition-all font-display italic">Add Reward</span>
                        </button>
                        {rewards.map(reward => (
                            <div key={reward.id} className="bg-[#1a1616] border border-white/5 rounded-[40px] overflow-hidden group hover:border-[#ff4444]/30 transition-all flex flex-col">
                                <div className="aspect-video relative bg-[#0f0f0f]">
                                    {reward.image_url ? (
                                        <img src={reward.image_url} alt={reward.name} className="w-full h-full object-cover" />
                                    ) : (
                                        <div className="w-full h-full flex items-center justify-center opacity-10">
                                            <ImageIcon className="w-12 h-12" />
                                        </div>
                                    )}
                                    <div className="absolute top-4 right-4 bg-[#ff4444] text-white px-3 py-1.5 rounded-full font-black text-[10px] italic shadow-lg font-display">
                                        {reward.points_cost} PTS
                                    </div>
                                </div>
                                <div className="p-6 flex-1 flex flex-col">
                                    <h4 className="text-lg font-black text-white uppercase italic mb-1 font-display">{reward.name}</h4>
                                    <p className="text-xs text-gray-500 font-bold mb-4 line-clamp-2">{reward.description}</p>
                                    <div className="mt-auto pt-4 border-t border-white/5 flex items-center justify-between">
                                        <span className={cn(
                                            "text-[9px] font-black uppercase px-2 py-0.5 rounded-lg border",
                                            reward.is_active ? "bg-emerald-500/10 text-emerald-500 border-emerald-500/20" : "bg-gray-800 text-gray-500 border-white/5"
                                        )}>
                                            {reward.is_active ? "ACTIVE CATALOG" : "DRAFT"}
                                        </span>
                                        <button onClick={() => handleOpenRewardModal(reward)} className="p-2.5 bg-white/5 rounded-xl text-gray-500 hover:text-white transition-all"><Edit3 className="w-4 h-4" /></button>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>

            {/* --- New Member Modal --- */}
            <Dialog open={isAddMemberModalOpen} onOpenChange={setIsAddMemberModalOpen}>
                <DialogContent className="bg-[#1a1616] border-white/10 text-white rounded-[32px] p-0 overflow-hidden max-w-md">
                    <form onSubmit={handleAddMember}>
                        <div className="p-8 pb-0">
                            <DialogHeader className="mb-8 font-black uppercase italic font-display">
                                <DialogTitle className="text-2xl tracking-tighter italic">Member Onboarding</DialogTitle>
                            </DialogHeader>
                            <div className="space-y-6">
                                <div className="space-y-2">
                                    <label className="text-[10px] font-black text-gray-500 uppercase tracking-widest ml-2">Full Name</label>
                                    <Input
                                        required
                                        placeholder="JOHN DOE"
                                        value={memberFormData.full_name}
                                        onChange={(e) => setMemberFormData({ ...memberFormData, full_name: e.target.value.toUpperCase() })}
                                        className="bg-[#0f0f0f] border-none rounded-2xl h-14 font-black italic text-white placeholder-gray-700 font-display"
                                    />
                                </div>
                                <div className="space-y-2">
                                    <label className="text-[10px] font-black text-gray-500 uppercase tracking-widest ml-2">Phone Number</label>
                                    <Input
                                        required
                                        placeholder="+91 XXXXX XXXXX"
                                        value={memberFormData.phone_number}
                                        onChange={(e) => setMemberFormData({ ...memberFormData, phone_number: e.target.value })}
                                        className="bg-[#0f0f0f] border-none rounded-2xl h-14 font-black text-white placeholder-gray-700"
                                    />
                                </div>
                                <div className="space-y-2">
                                    <label className="text-[10px] font-black text-gray-500 uppercase tracking-widest ml-2">Email (Optional)</label>
                                    <Input
                                        type="email"
                                        placeholder="MEMBER@EMAIL.COM"
                                        value={memberFormData.email}
                                        onChange={(e) => setMemberFormData({ ...memberFormData, email: e.target.value })}
                                        className="bg-[#0f0f0f] border-none rounded-2xl h-14 font-black text-white placeholder-gray-700"
                                    />
                                </div>
                            </div>
                        </div>
                        <div className="p-8 flex gap-4 mt-4">
                            <Button type="button" variant="outline" onClick={() => setIsAddMemberModalOpen(false)} className="flex-1 rounded-2xl h-14 font-black text-gray-500 border-white/5 bg-transparent">CANCEL</Button>
                            <Button type="submit" className="flex-1 bg-[#ff4444] rounded-2xl h-14 font-black text-white italic shadow-red-900/20 shadow-xl uppercase font-display">AUTHORIZE ID</Button>
                        </div>
                    </form>
                </DialogContent>
            </Dialog>


            {/* --- Marketplace Modal --- */}
            <Dialog open={isRewardModalOpen} onOpenChange={setIsRewardModalOpen}>
                <DialogContent className="bg-[#1a1616] border-white/10 text-white rounded-[32px] p-0 overflow-hidden max-w-md">
                    <form onSubmit={handleSaveReward}>
                        <div className="p-8 pb-0">
                            <DialogHeader className="mb-8 font-black uppercase italic font-display">
                                <DialogTitle className="text-2xl tracking-tighter italic">Marketplace Protocol</DialogTitle>
                            </DialogHeader>
                            <div className="space-y-6">
                                <Input
                                    placeholder="ITEM NAME"
                                    value={rewardFormData.name}
                                    onChange={(e) => setRewardFormData({ ...rewardFormData, name: e.target.value.toUpperCase() })}
                                    className="bg-[#0f0f0f] border-none rounded-2xl h-14 font-black italic text-white placeholder-gray-700 font-display"
                                />
                                <div className="grid grid-cols-2 gap-4">
                                    <Input
                                        type="number"
                                        placeholder="POINTS COST"
                                        value={rewardFormData.points_cost}
                                        onChange={(e) => setRewardFormData({ ...rewardFormData, points_cost: parseInt(e.target.value) })}
                                        className="bg-[#0f0f0f] border-none rounded-2xl h-14 font-black italic text-white font-display"
                                    />
                                    <Select
                                        value={rewardFormData.is_active ? 'yes' : 'no'}
                                        onValueChange={(v) => setRewardFormData({ ...rewardFormData, is_active: v === 'yes' })}
                                    >
                                        <SelectTrigger className="bg-[#0f0f0f] border-none rounded-2xl h-14 text-xs font-black italic font-display">
                                            <SelectValue />
                                        </SelectTrigger>
                                        <SelectContent className="bg-[#1a1616] border-white/10 text-white">
                                            <SelectItem value="yes">LIVE NOW</SelectItem>
                                            <SelectItem value="no">DRAFT MODE</SelectItem>
                                        </SelectContent>
                                    </Select>
                                </div>
                                <textarea
                                    placeholder="DESCRIPTION"
                                    value={rewardFormData.description}
                                    onChange={(e) => setRewardFormData({ ...rewardFormData, description: e.target.value })}
                                    className="w-full bg-[#0f0f0f] border-none rounded-2xl p-4 min-h-[100px] text-white text-sm font-bold resize-none"
                                />
                            </div>
                        </div>
                        <div className="p-8 flex gap-4 mt-4">
                            <Button type="button" variant="outline" onClick={() => setIsRewardModalOpen(false)} className="flex-1 rounded-2xl h-14 font-black text-gray-500 border-white/5 bg-transparent">DISCARD</Button>
                            <Button type="submit" className="flex-1 bg-[#ff4444] rounded-2xl h-14 font-black text-white italic shadow-red-900/20 shadow-xl uppercase font-display">PUBLISH</Button>
                        </div>
                    </form>
                </DialogContent>
            </Dialog>
        </AdminLayout>
    );
};

export default AdminLoyalty;
