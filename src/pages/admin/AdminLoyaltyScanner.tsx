import { useState, useEffect, useRef } from 'react';
import { QrReader } from 'react-qr-reader';
import {
    QrCode,
    Search,
    Zap,
    Flame,
    User,
    ArrowLeft,
    History,
    Gift,
    CheckCircle2,
    Smartphone,
    CreditCard,
    DollarSign,
    Plus,
    Minus,
    Camera,
    X,
    ShieldCheck
} from 'lucide-react';
import { Link } from 'react-router-dom';
import AdminLayout from '@/components/admin/AdminLayout';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useAdminLoyalty } from '@/hooks/useAdminLoyalty';
import { cn } from '@/lib/utils';
import { toast } from 'sonner';
import { supabase } from '@/lib/supabase';
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';

interface Reward {
    id: string;
    name: string;
    points_cost: number;
    image_url?: string;
    is_active: boolean;
}

interface Customer {
    id: string;
    full_name: string;
    points_balance: number;
    titanz_id: string;
    phone_number: string;
}

interface RedemptionSuccess extends Reward {
    ticket_id: string;
}

const AdminLoyaltyScanner = () => {
    const { scannedCustomer, setScannedCustomer, findCustomerById, awardPoints, redeemReward, loading } = useAdminLoyalty();
    const [manualId, setManualId] = useState('');
    const [purchaseValue, setPurchaseValue] = useState<number>(0);
    const [isScanning, setIsScanning] = useState(false);
    const [rewards, setRewards] = useState<Reward[]>([]);
    const [pointsToAward, setPointsToAward] = useState(0);
    const [redemptionSuccess, setRedemptionSuccess] = useState<RedemptionSuccess | null>(null);

    useEffect(() => {
        // Fetch rewards for redemption list
        const fetchRewards = async () => {
            const { data } = await supabase.from('loyalty_rewards').select('*').eq('is_active', true);
            if (data) setRewards(data);
        };
        fetchRewards();
    }, []);

    // Calculate points based on purchase value (e.g., 10% of value)
    useEffect(() => {
        const calculated = Math.floor(purchaseValue * 0.1);
        setPointsToAward(calculated);
    }, [purchaseValue]);

    const handleManualSearch = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!manualId) return;
        await findCustomerById(manualId);
    };

    const handleAward = async () => {
        if (!scannedCustomer || pointsToAward <= 0) return;
        const success = await awardPoints(scannedCustomer.id, pointsToAward);
        if (success) {
            setPurchaseValue(0);
            setScannedCustomer({ ...scannedCustomer, points_balance: scannedCustomer.points_balance + pointsToAward });
        }
    };

    const handleRedeem = async (reward: Reward) => {
        if (!scannedCustomer) return;

        const success = await redeemReward(scannedCustomer.id, reward.points_cost, reward.name);

        if (success) {
            // INJECT "FREE" ORDER INTO KITCHEN QUEUE
            try {
                // 1. Create Order
                const { data: orderData, error: orderError } = await supabase
                    .from('orders')
                    .insert({
                        customer_id: scannedCustomer.id,
                        customer_name: scannedCustomer.full_name,
                        total_amount: 0,
                        status: 'new',
                        payment_status: 'paid',
                        note: 'LOYALTY REWARD REDEMPTION'
                    })
                    .select()
                    .single();

                if (orderError) throw orderError;

                // 2. Add Reward Item
                const { error: itemError } = await supabase
                    .from('order_items')
                    .insert({
                        order_id: orderData.id,
                        item_name: `[FREE] ${reward.name}`,
                        quantity: 1,
                        unit_price: 0,
                        notes: 'REWARD CLAIM'
                    });

                if (itemError) throw itemError;

                // Trigger Success Modal instead of Toast
                setRedemptionSuccess({
                    ...reward,
                    ticket_id: orderData.order_number || 'WAITING'
                });

                setScannedCustomer({
                    ...scannedCustomer,
                    points_balance: scannedCustomer.points_balance - reward.points_cost
                });

            } catch (err) {
                console.error("Failed to inject kitchen order:", err);
                toast.error("Redemption recorded, but kitchen ticket failed.");
            }
        }
    };

    const toggleScanner = () => {
        setIsScanning(!isScanning);
        if (!isScanning) {
            toast.info("Scanner Initializing", { description: "Place Titan QR code in view." });
        }
    };

    return (
        <AdminLayout title="Identity Scanner">
            <div className="max-w-6xl mx-auto space-y-6">

                {/* --- Top Nav / Back --- */}
                <div className="flex items-center gap-4">
                    <Link to="/admin/loyalty">
                        <Button variant="ghost" className="text-gray-500 hover:text-white gap-2 font-black italic uppercase text-[10px] tracking-widest">
                            <ArrowLeft className="w-4 h-4" />
                            Back to Hub
                        </Button>
                    </Link>
                </div>

                {/* --- Grid Layout --- */}
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 pb-20 md:pb-0">

                    {/* --- Left Column: Scanner & Search --- */}
                    <div className="lg:col-span-12 xl:col-span-4 space-y-4 md:space-y-6 flex flex-col md:flex-row xl:flex-col gap-4 md:gap-6">

                        {/* Scanner Module */}
                        <div className="w-full md:w-1/2 xl:w-full bg-[#1a1616] border border-white/5 rounded-[32px] md:rounded-[40px] overflow-hidden relative group shadow-2xl">
                            <div className="aspect-square bg-black relative flex items-center justify-center overflow-hidden">
                                {isScanning ? (
                                    <div className="absolute inset-0 w-full h-full bg-black">
                                        <QrReader
                                            // eslint-disable-next-line @typescript-eslint/no-explicit-any
                                            onResult={(result: any, error: any) => {
                                                if (result) {
                                                    const text = result?.text;
                                                    if (text) {
                                                        setManualId(text);
                                                        findCustomerById(text);
                                                        setIsScanning(false);
                                                        toast.success("QR Code Detected");
                                                    }
                                                }

                                                if (error) {
                                                    // console.log(error);
                                                    if (error?.message?.includes?.('Permission')) {
                                                        toast.error("Camera Permission Denied", { description: "Please allow camera access in your browser settings." });
                                                        setIsScanning(false);
                                                    }
                                                }
                                            }}
                                            constraints={{ facingMode: 'environment' }}
                                            containerStyle={{ width: '100%', height: '100%', padding: 0 }}
                                            videoContainerStyle={{ width: '100%', height: '100%', padding: 0 }}
                                            videoStyle={{ width: '100%', height: '100%', objectFit: 'cover' }}
                                        />

                                        <div className="absolute inset-0 flex flex-col items-center justify-center p-8 text-center z-20 pointer-events-none">
                                            <div className="w-48 h-48 border-2 border-[#ff4444] rounded-3xl relative animate-pulse shadow-[0_0_30px_rgba(255,68,68,0.2)]">
                                                <div className="absolute inset-0 bg-gradient-to-b from-transparent via-[#ff4444]/10 to-transparent animate-scan" />
                                            </div>
                                            <p className="mt-8 text-[10px] font-black text-[#ff4444] uppercase tracking-[0.3em] bg-black/50 px-2 py-1 rounded">Align QR Within Frame</p>
                                        </div>
                                        <div className="absolute bottom-6 left-0 right-0 flex justify-center z-30">
                                            <Button onClick={toggleScanner} variant="ghost" className="text-white bg-black/50 hover:bg-black/70 rounded-full px-8 backdrop-blur-md border border-white/10">
                                                <X className="w-4 h-4 mr-2" /> STOP
                                            </Button>
                                        </div>
                                    </div>
                                ) : (
                                    <div className="flex flex-col items-center justify-center gap-4 text-gray-700">
                                        <div className="w-16 h-16 md:w-20 md:h-20 bg-white/5 rounded-[24px] md:rounded-[30px] flex items-center justify-center">
                                            <Camera className="w-8 h-8 md:w-10 md:h-10" />
                                        </div>
                                        <p className="text-[10px] font-black uppercase tracking-widest">Scanner Offline</p>
                                        <Button
                                            onClick={toggleScanner}
                                            className="bg-[#ff4444] hover:bg-[#d63a3a] text-white rounded-2xl px-6 md:px-8 h-12 font-black italic uppercase shadow-xl shadow-red-900/20 active:scale-95 transition-all"
                                        >
                                            <QrCode className="w-4 h-4 mr-2" /> START ENGINE
                                        </Button>
                                    </div>
                                )}
                            </div>
                            <div className="p-4 md:p-6 bg-gradient-to-b from-[#1a1616] to-[#0a0a0a] border-t border-white/5 flex items-center justify-between">
                                <div className="flex items-center gap-3">
                                    <ShieldCheck className="w-4 h-4 text-emerald-500" />
                                    <span className="text-[9px] md:text-[10px] font-black text-gray-500 uppercase tracking-widest">Validated Protocol</span>
                                </div>
                                <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                            </div>
                        </div>

                        {/* Manual Search */}
                        <div className="w-full md:w-1/2 xl:w-full bg-[#1a1616] border border-white/5 rounded-[32px] md:rounded-[40px] p-5 md:p-6 space-y-4">
                            <h3 className="text-[10px] font-black text-gray-500 uppercase tracking-[0.3em] pl-2">Manual Entry</h3>
                            <form onSubmit={handleManualSearch} className="relative">
                                <Input
                                    placeholder="TITANZ-ID..."
                                    value={manualId}
                                    onChange={(e) => setManualId(e.target.value.toUpperCase())}
                                    className="bg-black/40 border-white/5 rounded-2xl h-14 pl-12 font-black italic tracking-tighter text-white uppercase font-display text-sm md:text-base"
                                />
                                <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-600" />
                                <button type="submit" className="absolute right-3 top-1/2 -translate-y-1/2 text-[10px] font-black text-[#ff4444] uppercase bg-[#ff4444]/10 px-4 py-2 rounded-xl border border-[#ff4444]/20 hover:bg-[#ff4444] hover:text-white transition-all">FIND</button>
                            </form>
                        </div>
                    </div>

                    {/* --- Middle Column: Action Panel --- */}
                    <div className="lg:col-span-12 xl:col-span-8 flex flex-col gap-4 md:gap-6">

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 md:gap-6">
                            {/* Member Status Card */}
                            <div className={cn(
                                "bg-[#1a1616] border rounded-[32px] md:rounded-[40px] p-6 md:p-8 flex flex-col transition-all duration-500 relative overflow-hidden",
                                scannedCustomer ? "border-[#ff4444]/20 bg-gradient-to-br from-[#1a1616] to-[#251212]" : "border-white/5 opacity-50 grayscale"
                            )}>
                                <div className="relative z-10 flex flex-col items-center">
                                    <div className="w-20 h-20 md:w-24 md:h-24 rounded-[30px] md:rounded-[35px] bg-black border border-white/10 p-1 mb-4 md:mb-6 relative shadow-2xl">
                                        <img
                                            src={scannedCustomer ? `https://api.dicebear.com/7.x/personas/svg?seed=${scannedCustomer.phone_number}` : `https://api.dicebear.com/7.x/personas/svg?seed=placeholder`}
                                            className="w-full h-full rounded-[24px] md:rounded-[30px] object-cover"
                                            alt="User"
                                        />
                                        {scannedCustomer && (
                                            <div className="absolute -bottom-1 -right-1 bg-emerald-500 rounded-full p-2 border-2 border-[#1a1616]">
                                                <CheckCircle2 className="w-3 h-3 text-white" />
                                            </div>
                                        )}
                                    </div>
                                    <h2 className="text-xl md:text-2xl font-black italic uppercase font-display text-white text-center leading-tight">{scannedCustomer?.full_name || 'Awaiting ID Scan'}</h2>
                                    <p className="text-[9px] md:text-[10px] font-black text-gray-600 uppercase tracking-widest mt-1">Titanz ID: {scannedCustomer?.titanz_id || '----'}</p>

                                    <div className="mt-6 md:mt-8 pt-6 md:pt-8 border-t border-white/5 w-full text-center">
                                        <span className="text-[50px] md:text-[80px] font-black italic leading-none bg-gradient-to-b from-white via-white to-white/5 bg-clip-text text-transparent drop-shadow-2xl">
                                            {scannedCustomer?.points_balance || '0'}
                                        </span>
                                        <p className="text-[9px] md:text-[10px] font-black text-[#ff4444] uppercase tracking-[0.4em] italic text-center w-full">Member Wealth</p>
                                    </div>
                                </div>
                                <div className="absolute bottom-[-50px] right-[-50px] w-48 h-48 md:w-64 md:h-64 bg-[#ff4444] opacity-[0.03] blur-[80px] md:blur-[100px] rounded-full" />
                            </div>

                            {/* Points Injection Module */}
                            <div className={cn(
                                "bg-[#1a1616] border rounded-[32px] md:rounded-[40px] p-6 md:p-8 flex flex-col transition-all duration-500",
                                scannedCustomer ? "border-white/5" : "border-white/5 opacity-40 pointer-events-none"
                            )}>
                                <div className="flex items-center gap-3 mb-6 md:mb-8">
                                    <div className="w-10 h-10 rounded-2xl bg-[#ff4444]/10 flex items-center justify-center">
                                        <DollarSign className="w-5 h-5 text-[#ff4444]" />
                                    </div>
                                    <h3 className="text-lg font-black italic uppercase font-display text-white">Purchase Injection</h3>
                                </div>

                                <div className="space-y-6 md:space-y-8 flex-1 flex flex-col justify-end">
                                    <div className="space-y-3">
                                        <div className="flex justify-between items-end px-2">
                                            <label className="text-[9px] md:text-[10px] font-black text-gray-500 uppercase tracking-widest">Purchase Value (₹)</label>
                                            <span className="text-lg md:text-xl font-black italic text-white font-display uppercase">₹ {purchaseValue}</span>
                                        </div>
                                        <div className="flex items-center gap-2 md:gap-4">
                                            <button
                                                onClick={() => setPurchaseValue(Math.max(0, purchaseValue - 100))}
                                                className="w-12 h-12 rounded-2xl bg-white/5 flex items-center justify-center hover:bg-[#ff4444]/20 hover:text-[#ff4444] transition-all active:scale-95"
                                            >
                                                <Minus className="w-5 h-5" />
                                            </button>
                                            <div className="flex-1 relative">
                                                <Input
                                                    type="number"
                                                    value={purchaseValue || ''}
                                                    onChange={(e) => setPurchaseValue(parseInt(e.target.value) || 0)}
                                                    className="bg-black/30 border-none rounded-2xl h-14 font-black italic text-center text-lg text-white font-display"
                                                    placeholder="0.00"
                                                />
                                            </div>
                                            <button
                                                onClick={() => setPurchaseValue(purchaseValue + 100)}
                                                className="w-12 h-12 rounded-2xl bg-white/5 flex items-center justify-center hover:bg-[#ff4444]/20 hover:text-[#ff4444] transition-all active:scale-95"
                                            >
                                                <Plus className="w-5 h-5" />
                                            </button>
                                        </div>
                                    </div>

                                    <div className="p-4 md:p-6 bg-[#ff4444]/5 border border-[#ff4444]/20 rounded-3xl text-center space-y-1 group">
                                        <p className="text-[9px] md:text-[10px] font-black text-gray-500 uppercase tracking-widest">Points to Award</p>
                                        <div className="flex items-center justify-center gap-2">
                                            <Zap className="w-4 h-4 md:w-5 md:h-5 text-[#ff4444] animate-pulse" />
                                            <span className="text-3xl md:text-4xl font-black italic text-white font-display leading-tight">{pointsToAward}</span>
                                        </div>
                                    </div>

                                    <Button
                                        onClick={handleAward}
                                        disabled={loading || pointsToAward <= 0}
                                        className="w-full bg-[#ff4444] hover:bg-[#d63a3a] text-white py-6 md:py-8 rounded-[24px] md:rounded-[28px] font-black text-lg md:text-xl italic uppercase font-display shadow-2xl shadow-red-900/30 active:scale-95 transition-all"
                                    >
                                        {loading ? 'Injecting...' : 'Authorize Points'}
                                    </Button>
                                </div>
                            </div>
                        </div>

                        {/* Marketplace Redemption (Bottom Span) */}
                        <div className={cn(
                            "bg-[#1a1616] border border-white/5 rounded-[32px] md:rounded-[40px] p-6 md:p-8",
                            scannedCustomer ? "opacity-100" : "opacity-30 pointer-events-none"
                        )}>
                            <div className="flex items-center justify-between mb-6 md:mb-8">
                                <div className="flex items-center gap-3">
                                    <div className="w-10 h-10 rounded-2xl bg-[#ff9500]/10 flex items-center justify-center">
                                        <UtensilsCrossed className="w-5 h-5 text-[#ff9500]" />
                                    </div>
                                    <h3 className="text-lg font-black italic uppercase font-display text-white">Incentives</h3>
                                </div>
                                <span className="text-[9px] md:text-[10px] font-black text-gray-500 uppercase tracking-widest italic">{rewards.length} Items</span>
                            </div>

                            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-2 xl:grid-cols-3 gap-4">
                                {rewards.map((reward) => {
                                    const isLocked = (scannedCustomer?.points_balance || 0) < reward.points_cost;
                                    return (
                                        <div
                                            key={reward.id}
                                            className={cn(
                                                "p-4 rounded-3xl border transition-all flex flex-col gap-4",
                                                isLocked
                                                    ? "bg-white/[0.02] border-white/5 opacity-50"
                                                    : "bg-black/40 border-white/5 hover:border-[#ff4444]/30"
                                            )}
                                        >
                                            <div className="flex items-start justify-between">
                                                <div className="flex items-center gap-3">
                                                    <div className="w-12 h-12 rounded-xl bg-white/5 flex items-center justify-center p-1 shrink-0">
                                                        <img src={reward.image_url || `https://api.dicebear.com/7.x/shapes/svg?seed=${reward.name}`} className="w-full h-full rounded-lg object-cover" />
                                                    </div>
                                                    <div className="min-w-0">
                                                        <h4 className="text-xs font-black uppercase text-white leading-tight italic truncate">{reward.name}</h4>
                                                        <p className="text-[10px] font-black text-[#ff9500] uppercase italic mt-1">{reward.points_cost} Pts</p>
                                                    </div>
                                                </div>
                                            </div>
                                            <Button
                                                onClick={() => handleRedeem(reward)}
                                                disabled={isLocked || loading}
                                                className={cn(
                                                    "w-full rounded-2xl h-10 text-[10px] font-black uppercase italic transition-all",
                                                    isLocked
                                                        ? "bg-white/5 text-gray-600 cursor-not-allowed"
                                                        : "bg-white text-black hover:bg-[#ff4444] hover:text-white"
                                                )}
                                            >
                                                {isLocked ? 'Locked' : 'Redeem'}
                                            </Button>
                                        </div>
                                    );
                                })}
                            </div>
                        </div>

                    </div>
                </div>
            </div>

            {/* --- Apple-Style Redemption Pop-up --- */}
            <Dialog open={!!redemptionSuccess} onOpenChange={(open) => !open && setRedemptionSuccess(null)}>
                <DialogContent className="bg-[#0a0a0a] border border-white/10 text-white rounded-[32px] p-0 w-full max-w-sm overflow-hidden shadow-2xl [&>button]:hidden">
                    <div className="p-6 pt-12 relative flex flex-col items-center text-center">

                        {/* Close Button (Top Left) */}
                        <button
                            onClick={() => setRedemptionSuccess(null)}
                            className="absolute top-4 left-4 w-8 h-8 bg-white/10 rounded-full flex items-center justify-center text-gray-400 hover:bg-white/20 hover:text-white transition-all"
                        >
                            <X className="w-4 h-4" />
                        </button>

                        {/* Success Icon */}
                        <div className="w-16 h-16 bg-white rounded-full flex items-center justify-center mb-6 shadow-[0_0_20px_rgba(255,255,255,0.3)] animate-in zoom-in duration-300">
                            <CheckCircle2 className="w-8 h-8 text-black fill-white" />
                        </div>

                        {/* Headings */}
                        <h2 className="text-xl font-bold text-white mb-2 leading-tight">
                            Reward Unlocked: <br />
                            <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#e879f9] to-[#d8b4fe]">{redemptionSuccess?.name}</span>
                        </h2>
                        <p className="text-sm text-gray-500 font-medium mb-8">
                            Show this screen at the counter to redeem.
                        </p>

                        {/* ID Badge / Pill */}
                        <div className="w-full bg-[#18181b] rounded-2xl p-3 flex items-center justify-between border border-white/5">
                            <span className="text-[10px] font-black text-gray-500 uppercase tracking-widest pl-2">ID: {scannedCustomer?.titanz_id || 'UNKNOWN'}</span>
                            <div className="flex items-center gap-3">
                                <QrCode className="w-5 h-5 text-[#ff4444]" />
                            </div>
                        </div>

                    </div>
                </DialogContent>
            </Dialog>
        </AdminLayout>
    );
};

const UtensilsCrossed = ({ className }: { className?: string }) => (
    <svg className={className} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="m16 2-2.3 2.3c-.8.8-.8 2 0 2.8L17 10.3c.8.8 2 .8 2.8 0L22 8l-6-6Z" /><path d="m13.4 6.6 3 3" /><path d="M22 21v-7a5 5 0 0 0-5-5h-3L9 14l5 5h3a5 5 0 0 1 5 5v7" /><path d="M2 12V3a5 5 0 0 1 5-5h3l5 5-5 5H7a5 5 0 0 0-5 5v7" /></svg>
);

export default AdminLoyaltyScanner;
