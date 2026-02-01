import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  User, Flame, QrCode, Lock, ArrowRight, Bell,
  CheckCircle2, Gift, MessageSquare, Smartphone, Zap, KeyRound, X
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { supabase } from '@/lib/supabase';
import { useLoyalty } from '@/hooks/useLoyalty';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useSlideDown } from '@/hooks/useGsapAnimations';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

const LoyaltyDashboard = () => {
  const { customer, loading: loyaltyLoading, loginWithId, registerCustomer, logoutLoyalty, redeemReward } = useLoyalty();
  const [rewards, setRewards] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [loginInput, setLoginInput] = useState('');
  const [isLoginProcessing, setIsLoginProcessing] = useState(false);
  const [showRegister, setShowRegister] = useState(false);

  // Registration state
  const [regName, setRegName] = useState('');
  const [regPhone, setRegPhone] = useState('');

  // Modals
  const [showQRModal, setShowQRModal] = useState(false);
  const [selectedReward, setSelectedReward] = useState<any | null>(null);
  const [redemptionStep, setRedemptionStep] = useState<'confirm' | 'success'>('confirm');
  const [isRedeeming, setIsRedeeming] = useState(false);
  const [activeRedemptionId, setActiveRedemptionId] = useState<string | null>(null);
  const [isClaimed, setIsClaimed] = useState(false);

  const navigate = useNavigate();
  const containerRef = useSlideDown(0.6); // Slightly faster for snappier feel

  // Subscription for Active Redemption Status (Admin Verification)
  useEffect(() => {
    if (!activeRedemptionId) return;

    // 1. Check status immediately (in case we missed the event or verified quickly)
    const checkStatus = async () => {
      const { data } = await supabase
        .from('loyalty_redemptions')
        .select('status')
        .eq('id', activeRedemptionId)
        .single();

      if (data?.status === 'claimed') {
        setIsClaimed(true);
        toast.success("Reward Claim Verified!");
      }
    };
    checkStatus();

    // 2. Subscribe for real-time updates
    const channel = supabase
      .channel(`redemption-${activeRedemptionId}`)
      .on('postgres_changes', {
        event: 'UPDATE',
        schema: 'public',
        table: 'loyalty_redemptions',
        filter: `id=eq.${activeRedemptionId}`
      }, (payload) => {
        console.log("Redemption Update Received:", payload); // Debug log
        if (payload.new.status === 'claimed') {
          setIsClaimed(true);
          toast.success("Reward Claim Verified!");
        }
      })
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [activeRedemptionId]);

  useEffect(() => {
    fetchRewards();

    // Subscribe to Rewards Catalog Changes
    const channel = supabase
      .channel('public-rewards-catalog')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'loyalty_rewards' }, () => {
        fetchRewards(); // Re-fetch list on any change
      })
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, []);

  const fetchRewards = async () => {
    try {
      const { data } = await supabase
        .from('loyalty_rewards')
        .select('*')
        .eq('is_active', true)
        .order('points_cost', { ascending: true });
      if (data) setRewards(data);
    } catch (err) {
      console.error('Error fetching rewards:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!loginInput) return;
    setIsLoginProcessing(true);
    await loginWithId(loginInput);
    setIsLoginProcessing(false);
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!regName || !regPhone) {
      toast.error('Name and Phone are required');
      return;
    }
    setIsLoginProcessing(true);
    try {
      await registerCustomer(regPhone, regName, true);
      setShowRegister(false);
    } catch (err) {
      toast.error('Failed to register. Phone number might be taken.');
    } finally {
      setIsLoginProcessing(false);
    }
  };

  const handleRewardClick = (reward: any) => {
    if (!customer) {
      toast.error('Register your phone to redeem rewards');
      return;
    }
    if (customer.points_balance < reward.points_cost) {
      toast.info(`Almost there! You need ${reward.points_cost - customer.points_balance} more points.`);
      return;
    }
    // Open Confirmation Modal
    setRedemptionStep('confirm');
    setSelectedReward(reward);
  };

  const confirmRedemption = async () => {
    if (!selectedReward) return;
    setIsRedeeming(true);
    const { success, redemptionId } = await redeemReward(selectedReward);
    setIsRedeeming(false);

    if (success && redemptionId) {
      setActiveRedemptionId(redemptionId);
      setRedemptionStep('success');
    } else {
      setSelectedReward(null); // Close on failure
    }
  };

  // Close redemption modal on success after delay or manual close
  const closeRedemptionModal = () => {
    setSelectedReward(null);
    setRedemptionStep('confirm');
    setActiveRedemptionId(null);
    setIsClaimed(false);
  };

  if (!customer && !loyaltyLoading) {
    return (
      <div ref={containerRef} className="min-h-screen bg-[#0a0a0a] flex flex-col items-center justify-center p-6 bg-[radial-gradient(circle_at_top,#ff444410,transparent_50%)]">
        <div className="w-20 h-20 bg-[#ff4444] rounded-[30px] flex items-center justify-center mb-8 shadow-2xl shadow-red-900/40 rotate-12 group transition-transform hover:rotate-0">
          <Flame className="w-10 h-10 text-white animate-pulse" />
        </div>

        <div className="max-w-md w-full bg-[#1a1616] rounded-[40px] border border-white/5 p-8 shadow-2xl">
          <h1 className="text-3xl font-black text-white mb-2 italic uppercase">Titanz Identity</h1>
          <p className="text-gray-500 mb-8 text-sm font-medium tracking-tight">
            {showRegister ? 'Join the movement to earn spicy rewards.' : 'Use your TITANZ ID or Phone Number to access your account.'}
          </p>

          {showRegister ? (
            <form onSubmit={handleRegister} className="space-y-4">
              <div className="space-y-2">
                <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest ml-1">Full Name</label>
                <Input
                  placeholder="John Doe"
                  value={regName}
                  onChange={(e) => setRegName(e.target.value)}
                  className="bg-black/50 border-white/10 rounded-2xl h-14"
                />
              </div>
              <div className="space-y-2">
                <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest ml-1">Phone Number</label>
                <Input
                  placeholder="9876543210"
                  type="tel"
                  value={regPhone}
                  onChange={(e) => setRegPhone(e.target.value)}
                  className="bg-black/50 border-white/10 rounded-2xl h-14"
                />
              </div>
              <Button
                type="submit"
                disabled={isLoginProcessing}
                className="w-full bg-[#ff4444] hover:bg-[#ff3333] text-white py-8 rounded-2xl font-black text-lg shadow-xl shadow-red-900/20 active:scale-95 transition-all mt-4"
              >
                {isLoginProcessing ? 'Creating ID...' : 'Join Now'}
              </Button>
              <button
                type="button"
                onClick={() => setShowRegister(false)}
                className="w-full text-center text-gray-500 text-xs font-bold uppercase tracking-widest mt-4 hover:text-white transition-colors"
              >
                Already a member? Login
              </button>
            </form>
          ) : (
            <form onSubmit={handleLogin} className="space-y-6">
              <div className="space-y-2">
                <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest ml-1">Titanz ID or Phone</label>
                <div className="relative">
                  <Input
                    placeholder="TNZ-XXXX-XXXX"
                    value={loginInput}
                    onChange={(e) => setLoginInput(e.target.value)}
                    className="bg-black/50 border-white/10 rounded-2xl h-16 pl-14 text-lg font-bold tracking-tight text-white focus:border-[#ff4444]/50"
                  />
                  <KeyRound className="absolute left-6 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-600" />
                </div>
              </div>

              <Button
                type="submit"
                disabled={isLoginProcessing || !loginInput}
                className="w-full bg-white text-black hover:bg-[#ff4444] hover:text-white py-8 rounded-2xl font-black text-lg shadow-xl active:scale-95 transition-all"
              >
                {isLoginProcessing ? 'Verifying...' : 'Access My Account'}
              </Button>

              <div className="relative py-4">
                <div className="absolute inset-0 flex items-center">
                  <span className="w-full border-t border-white/5"></span>
                </div>
                <div className="relative flex justify-center text-[10px] font-bold uppercase tracking-widest">
                  <span className="bg-[#1a1616] px-4 text-gray-600">New to Titanz?</span>
                </div>
              </div>

              <Button
                type="button"
                variant="outline"
                onClick={() => setShowRegister(true)}
                className="w-full border-white/10 bg-transparent text-white hover:bg-white/5 py-8 rounded-2xl font-black text-lg active:scale-95 transition-all"
              >
                Join Loyalty Program
              </Button>

              <button
                type="button"
                onClick={() => navigate('/menu')}
                className="w-full text-center text-gray-500 text-[10px] font-black uppercase tracking-[0.3em] mt-2 hover:text-[#ff4444] transition-colors"
              >
                Continue as Guest
              </button>
            </form>
          )}
        </div>
      </div>
    );
  }

  return (
    <div ref={containerRef} className="min-h-screen bg-[#0a0a0a] text-white pb-32">
      {/* Header Bar */}
      <header className="fixed top-0 inset-x-0 h-20 bg-[#0a0a0a]/80 backdrop-blur-xl border-b border-white/5 z-50 px-6 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Flame className="w-7 h-7 text-[#ff4444]" />
          <h1 className="text-xl font-black tracking-tighter uppercase italic text-white">Titanz Rewards</h1>
        </div>
        <div className="flex items-center gap-3">
          <button className="w-10 h-10 rounded-full bg-white/5 flex items-center justify-center border border-white/10">
            <Bell className="w-5 h-5 text-gray-400" />
          </button>
          <button onClick={logoutLoyalty} className="w-10 h-10 rounded-full bg-[#ff4444] flex items-center justify-center border border-[#ff4444]/20 shadow-lg shadow-red-900/40">
            <User className="w-5 h-5 text-white" />
          </button>
        </div>
      </header>

      <main className="pt-28 px-6 max-w-md mx-auto space-y-8">

        {/* Identity Section */}
        <div className="flex flex-col items-center gap-4 text-center">
          <div className="relative">
            <div className="w-28 h-28 rounded-[40px] bg-gradient-to-br from-[#1a1616] to-[#0d0a0a] border border-white/10 flex items-center justify-center p-1 relative z-10 shadow-2xl">
              <img
                src={`https://api.dicebear.com/7.x/personas/svg?seed=${customer?.phone_number}`}
                className="w-full h-full rounded-[35px] object-cover"
                alt="User"
              />
              <div className="absolute -bottom-1 -right-1 bg-white rounded-full p-2 shadow-[0_0_20px_rgba(255,68,68,0.3)] border-2 border-[#0a0a0a]">
                <CheckCircle2 className="w-3.5 h-3.5 text-[#ff4444]" fill="white" />
              </div>
            </div>
            <div className="absolute inset-0 bg-[#ff4444] blur-[40px] opacity-[0.15] -z-10" />
          </div>

          <div className="space-y-1">
            <h2 className="text-3xl font-black tracking-tight italic uppercase text-white drop-shadow-sm">
              {customer?.full_name || 'TITANZ Guest'}
            </h2>
            <div className="flex items-center justify-center gap-3">
              <div className="px-3 py-1 bg-white/5 rounded-full border border-white/5 flex items-center gap-2 mt-2">
                <p className="text-[10px] text-gray-400 font-black tracking-[0.2em] uppercase">ID: {customer?.titanz_id}</p>
                <button
                  onClick={() => setShowQRModal(true)}
                  className="p-1 hover:bg-white/10 rounded-md transition-all active:scale-90"
                >
                  <QrCode className="w-3.5 h-3.5 text-[#ff4444]" />
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Points Engine - Premium Card */}
        <div className="bg-gradient-to-br from-[#1a1616] to-[#0d0a0a] rounded-[48px] p-8 border border-white/5 relative overflow-hidden group shadow-2xl">
          <div className="absolute -right-20 -top-20 w-60 h-60 bg-[#ff4444] opacity-[0.05] blur-[80px] rounded-full" />

          <div className="text-center relative z-10 py-4">
            <div className="relative inline-block">
              <span className="text-[140px] font-black leading-[0.8] bg-gradient-to-b from-white via-white to-white/5 bg-clip-text text-transparent italic tracking-tighter drop-shadow-[0_10px_30px_rgba(255,255,255,0.1)] block">
                {customer?.points_balance}
              </span>
              <div className="flex items-center justify-center gap-2 mt-2">
                <div className="h-[1px] w-8 bg-gradient-to-r from-transparent to-[#ff4444]" />
                <p className="text-[11px] font-black text-[#ff4444] uppercase tracking-[0.5em] italic">Points Balance</p>
                <div className="h-[1px] w-8 bg-gradient-to-l from-transparent to-[#ff4444]" />
              </div>
            </div>
          </div>

          {/* Milestone Progress - Sleek Gauge */}
          <div className="mt-12 p-6 bg-black/40 rounded-[32px] border border-white/[0.03] backdrop-blur-sm">
            <div className="flex items-center justify-between mb-4">
              <div>
                <p className="text-[9px] font-black text-white/40 uppercase tracking-widest">Next Reward</p>
                <p className="text-xs font-black italic text-white uppercase italic">Free Masala Fries</p>
              </div>
              <div className="text-right">
                <p className="text-xs font-black text-[#ff4444] italic tracking-tight">{customer?.points_balance}<span className="text-white/20 ml-1">/ 50</span></p>
              </div>
            </div>

            <div className="h-2.5 bg-black/60 rounded-full overflow-hidden mb-3 relative p-0.5 border border-white/5">
              <div
                className="h-full bg-gradient-to-r from-[#ff4444] via-[#ff4444] to-[#ff9500] rounded-full transition-all duration-1000 shadow-[0_0_15px_rgba(255,68,68,0.4)]"
                style={{ width: `${Math.min((customer?.points_balance || 0) / 50 * 100, 100)}%` }}
              />
            </div>
            <p className="text-[9px] text-gray-500 font-bold uppercase tracking-widest text-center">
              Just <span className="text-white">{Math.max(50 - (customer?.points_balance || 0), 0)} more points</span> to go!
            </p>
          </div>
        </div>

        {/* Rewards Catalog */}
        <div className="space-y-4">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-black tracking-tight flex items-center gap-2">
              <Gift className="w-5 h-5 text-[#ff4444]" />
              Redeem Rewards
            </h3>
            <button className="text-[10px] font-black text-[#ff4444] uppercase tracking-widest">See All</button>
          </div>

          <div className="grid gap-4">
            {rewards.map((reward, i) => {
              const isLocked = (customer?.points_balance || 0) < reward.points_cost;
              return (
                <div
                  key={reward.id}
                  className={cn(
                    "p-5 rounded-[32px] border transition-all flex items-center justify-between group h-24",
                    isLocked
                      ? "bg-white/[0.01] border-white/[0.03]"
                      : "bg-[#1a1616] border-white/10 hover:border-[#ff4444]/30 hover:bg-[#1f1a1a]"
                  )}
                >
                  <div className="flex items-center gap-5">
                    <div className="relative">
                      <div className={cn(
                        "w-14 h-14 rounded-2xl overflow-hidden bg-white/5 border border-white/5 p-1",
                        isLocked && "opacity-20 grayscale"
                      )}>
                        <img src={reward.image_url || `https://api.dicebear.com/7.x/shapes/svg?seed=${reward.name}`} className="w-full h-full object-cover rounded-xl" />
                      </div>
                      {isLocked && (
                        <div className="absolute inset-0 flex items-center justify-center">
                          <Lock className="w-4 h-4 text-white/50" />
                        </div>
                      )}
                    </div>
                    <div className="space-y-0.5">
                      <h4 className={cn("font-black text-sm uppercase italic tracking-tight", isLocked ? "text-gray-600" : "text-white")}>{reward.name}</h4>
                      <div className="flex items-center gap-2">
                        <p className="text-[10px] font-black text-[#ff9500] uppercase tracking-widest">{reward.points_cost} Points</p>
                      </div>
                    </div>
                  </div>

                  <button
                    onClick={() => handleRewardClick(reward)}
                    className={cn(
                      "px-6 py-2 rounded-2xl font-black text-[10px] uppercase tracking-widest transition-all",
                      isLocked
                        ? "bg-white/5 text-gray-600 border border-white/5"
                        : "bg-[#ff4444] text-white shadow-lg shadow-red-900/30 active:scale-95"
                    )}
                  >
                    {isLocked ? 'Locked' : 'Redeem'}
                  </button>
                </div>
              );
            })}
          </div>
        </div>

        {/* Secret drops */}
        <div className="p-6 bg-[#25d366]/5 border border-[#25d366]/20 rounded-[35px] relative overflow-hidden">
          <div className="absolute -right-4 -top-4 w-20 h-20 bg-[#25d366] opacity-[0.05] blur-2xl rounded-full" />
          <div className="flex items-center gap-4 mb-4">
            <div className="w-12 h-12 bg-[#25d366] rounded-2xl flex items-center justify-center">
              <MessageSquare className="w-6 h-6 text-white" />
            </div>
            <div>
              <h3 className="font-black text-white">Secret Menu Drops?</h3>
              <p className="text-xs text-gray-500 font-medium">Get exclusive offers directly on WhatsApp.</p>
            </div>
          </div>

          <button className="flex items-center gap-3 px-1">
            <div className="w-5 h-5 rounded-md border border-[#25d366]/30 flex items-center justify-center">
              {customer?.whatsapp_opt_in && <CheckCircle2 className="w-4 h-4 text-[#25d366]" />}
            </div>
            <span className="text-[10px] font-bold text-[#25d366] uppercase tracking-widest">Yes, send me offers</span>
          </button>
        </div>

      </main>

      {/* Titanz Member Pass Modal */}
      <Dialog open={showQRModal} onOpenChange={setShowQRModal}>
        <DialogContent className="bg-[#0a0a0a] border-white/10 text-white max-w-xs rounded-[40px] p-0 overflow-hidden">
          <div className="bg-gradient-to-b from-[#ff4444] to-[#ff9500] p-8 text-center pt-12 pb-20 rounded-b-[40px] relative">
            <Flame className="w-12 h-12 text-white/50 absolute top-4 left-4 -rotate-12" />
            <div className="relative inline-block mb-4">
              <div className="w-20 h-20 rounded-[25px] bg-white p-1">
                <img
                  src={`https://api.dicebear.com/7.x/personas/svg?seed=${customer?.phone_number}`}
                  className="w-full h-full rounded-[20px] object-cover"
                />
              </div>
            </div>
            <h3 className="text-2xl font-black italic uppercase italic">Titanz Member Pass</h3>
            <p className="text-xs font-bold text-white/70 uppercase tracking-widest mt-1">{customer?.full_name}</p>
          </div>

          <div className="px-8 pb-10 -mt-12">
            <div className="bg-white p-6 rounded-[35px] shadow-2xl flex flex-col items-center">
              <div className="w-full aspect-square bg-gray-50 rounded-2xl flex items-center justify-center mb-4 overflow-hidden">
                <img
                  src={`https://api.qrserver.com/v1/create-qr-code/?size=300x300&data=${customer?.titanz_id}&color=cc0000&bgcolor=ffffff`}
                  className="w-full h-full p-4"
                  alt="Member QR"
                />
              </div>
              <div className="text-center">
                <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-1">Scannable ID</p>
                <span className="text-lg font-black text-black tracking-tighter uppercase italic">{customer?.titanz_id}</span>
              </div>
            </div>
          </div>
          <p className="text-center text-[10px] font-bold text-gray-500 uppercase tracking-widest pb-8 px-8">
            SHOW THIS CODE AT THE COUNTER TO COLLECT POINTS & REDEEM REWARDS
          </p>
        </DialogContent>
      </Dialog>

      {/* APPLE-STYLE REDEMPTION MODAL */}
      <Dialog open={!!selectedReward} onOpenChange={(open) => !open && closeRedemptionModal()}>
        <DialogContent className="bg-[#0a0a0a]/95 backdrop-blur-2xl border-white/5 text-white max-w-sm w-[90%] rounded-[40px] p-0 shadow-2xl overflow-hidden">
          <DialogTitle className="sr-only">Redeem Reward</DialogTitle>

          {/* Step 1: Confirmation */}
          {redemptionStep === 'confirm' && selectedReward && (
            <div className="p-8 flex flex-col items-center text-center animate-in zoom-in-95 duration-300">
              <div className="w-24 h-24 bg-gradient-to-br from-[#ff4444] to-[#ff9500] rounded-full flex items-center justify-center mb-6 shadow-[0_0_40px_rgba(255,68,68,0.3)]">
                <Gift className="w-10 h-10 text-white fill-white/20" />
              </div>

              <h2 className="text-2xl font-black italic uppercase mb-2">Redeem Reward?</h2>
              <p className="text-white/60 text-sm font-medium leading-relaxed mb-6">
                This will use <span className="text-[#ff4444] font-bold">{selectedReward.points_cost} points</span>.
                <br />Show this screen to the staff to verify.
              </p>

              <div className="bg-white/5 rounded-3xl p-4 w-full mb-8 border border-white/5 flex items-center gap-4">
                <div className="w-12 h-12 bg-white/10 rounded-2xl overflow-hidden shrink-0">
                  <img src={selectedReward.image_url} className="w-full h-full object-cover" />
                </div>
                <div className="text-left">
                  <h4 className="font-black text-sm uppercase italic">{selectedReward.name}</h4>
                  <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Balance after: <span className="text-white">{(customer?.points_balance || 0) - selectedReward.points_cost} pts</span></p>
                </div>
              </div>

              <div className="flex flex-col gap-3 w-full">
                <Button
                  onClick={confirmRedemption}
                  disabled={isRedeeming}
                  className="w-full bg-[#ff4444] hover:bg-[#ff3333] text-white h-14 rounded-full font-black text-base uppercase tracking-widest shadow-lg shadow-red-900/40"
                >
                  {isRedeeming ? 'Redeeming...' : 'Redeem Now'}
                </Button>
                <button
                  onClick={closeRedemptionModal}
                  disabled={isRedeeming}
                  className="w-full py-4 text-xs font-bold text-gray-500 hover:text-white uppercase tracking-widest transition-colors"
                >
                  Cancel
                </button>
              </div>
            </div>
          )}

          {/* Step 2: Success / Verification */}
          {redemptionStep === 'success' && selectedReward && (
            <div className="p-8 flex flex-col items-center text-center bg-gradient-to-b from-[#1a1616] to-black animate-in slide-in-from-bottom-10 fade-in duration-500 relative overflow-hidden">

              {/* Confetti / Claimed Effect */}
              {isClaimed && (
                <div className="absolute inset-0 z-0 pointer-events-none">
                  <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-80 h-80 bg-green-500/20 rounded-full blur-[80px] animate-pulse" />
                </div>
              )}

              <div className={cn(
                "w-24 h-24 rounded-full flex items-center justify-center mb-6 shadow-[0_0_40px_rgba(34,197,94,0.4)] relative z-10 transition-all duration-500",
                isClaimed ? "bg-green-500 scale-110" : "bg-yellow-500/10 border-2 border-yellow-500 animate-pulse"
              )}>
                {isClaimed ? (
                  <CheckCircle2 className="w-12 h-12 text-white" />
                ) : (
                  <QrCode className="w-10 h-10 text-yellow-500" />
                )}

                {isClaimed && (
                  <div className="absolute inset-0 bg-green-400 rounded-full animate-ping opacity-20"></div>
                )}
              </div>

              <h2 className={cn("text-2xl font-black italic uppercase mb-2 transition-colors", isClaimed ? "text-green-500" : "text-yellow-500")}>
                {isClaimed ? "Reward Claimed!" : "Verification Pending"}
              </h2>

              <p className="text-white/60 text-sm font-medium leading-relaxed mb-8 max-w-[80%]">
                {isClaimed
                  ? "Enjoy your reward! This transaction is now complete."
                  : "Show this screen to the cashier. Waiting for admin confirmation..."
                }
              </p>

              <div className="bg-white/5 border border-white/10 rounded-3xl p-6 w-full mb-8 relative overflow-hidden z-20">
                {isClaimed && (
                  <div className="absolute inset-0 flex items-center justify-center bg-black/50 z-30 backdrop-blur-[2px]">
                    <div className="border-4 border-green-500 text-green-500 px-4 py-2 rounded-xl -rotate-12 text-2xl font-black uppercase opacity-80 shadow-2xl tracking-widest bg-black">
                      CLAIMED
                    </div>
                  </div>
                )}

                <div className="absolute top-0 right-0 p-2 opacity-50">
                  <Smartphone className="w-24 h-24 text-white/5 -rotate-12" />
                </div>
                <p className="text-[10px] font-black text-gray-500 uppercase tracking-widest mb-1">Redemption ID</p>
                <p className="text-sm font-black text-white italic tracking-widest mb-4">{activeRedemptionId?.split('-')[0].toUpperCase()}</p>

                <div className="flex justify-between items-end border-t border-white/5 pt-4">
                  <div>
                    <p className="text-[10px] font-black text-gray-500 uppercase tracking-widest mb-1">Item</p>
                    <p className="text-lg font-bold text-white leading-none">{selectedReward.name}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-[10px] font-black text-gray-500 uppercase tracking-widest mb-1">Cost</p>
                    <p className="text-lg font-bold text-[#ff4444] leading-none">{selectedReward.points_cost}</p>
                  </div>
                </div>
              </div>

              <Button
                onClick={closeRedemptionModal}
                disabled={!isClaimed} // Force them to wait for claim? Maybe allow close if they want to cancel
                className={cn(
                  "w-full h-14 rounded-full font-black text-base uppercase tracking-widest transition-all",
                  isClaimed
                    ? "bg-white text-black hover:bg-gray-200"
                    : "bg-[#333] hover:bg-[#444] text-white/50 cursor-not-allowed"
                )}
              >
                {isClaimed ? "Done" : "Waiting for Staff..."}
              </Button>

              {!isClaimed && (
                <button
                  onClick={closeRedemptionModal}
                  className="mt-4 text-xs font-bold text-gray-600 hover:text-white uppercase tracking-widest transition-colors"
                >
                  Close (Status will update in background)
                </button>
              )}
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default LoyaltyDashboard;
