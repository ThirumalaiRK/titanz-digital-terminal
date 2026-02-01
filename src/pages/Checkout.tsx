import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, ArrowRight, Tag, ChevronUp, User, Smartphone, Sparkles, Loader2, Minus, Plus, ShieldCheck, Utensils, Package, Bike } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useCart } from '@/contexts/CartContext';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { toast } from 'sonner';
import { useFadeIn, useStaggerFadeIn, useScaleIn } from '@/hooks/useGsapAnimations';
import { useLoyalty } from '@/hooks/useLoyalty';
import { useStoreStatus } from '@/hooks/useStoreStatus';
import CustomerHeader from '@/components/CustomerHeader';
import {
  Dialog,
  DialogContent,
} from "@/components/ui/dialog";

const Checkout = () => {
  const navigate = useNavigate();
  const { items, totalPrice, updateQuantity, removeItem } = useCart();
  const { customer, loginWithId, registerCustomer } = useLoyalty();
  const [promoCode, setPromoCode] = useState('');
  const [discount, setDiscount] = useState(0);
  const [orderType, setOrderType] = useState<'dine_in' | 'takeaway'>('dine_in');
  const { currentLoadMode } = useStoreStatus();

  // Auth Modal State
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [authStep, setAuthStep] = useState<'phone' | 'name'>('phone');
  const [authPhone, setAuthPhone] = useState('');
  const [authName, setAuthName] = useState('');
  const [authLoading, setAuthLoading] = useState(false);

  // GSAP Animation Refs
  const headerRef = useFadeIn(0.6, 0.1);
  const cartItemsRef = useStaggerFadeIn(0.1, 0.3);
  const promoRef = useFadeIn(0.6, 0.4);
  const summaryRef = useScaleIn(0.6, 0.5);
  const ctaRef = useFadeIn(0.6, 0.6);

  const deliveryFee = 0;
  const subtotal = totalPrice;
  const total = Math.max(0, subtotal + deliveryFee - discount);

  const handleApplyPromo = () => {
    const code = promoCode.toUpperCase();
    if (code === 'TITANZ20') {
      const amount = subtotal * 0.2;
      setDiscount(amount);
      toast.success('20% Discount Applied!', { description: `You saved ₹${amount.toFixed(2)}` });
    } else if (code === 'FIRST100') {
      setDiscount(100);
      toast.success('₹100 Off Applied!', { description: 'Welcome to Titanz Chicken!' });
    } else {
      toast.error('Invalid Promo Code', { description: 'Try TITANZ20 for 20% off!' });
      setDiscount(0);
    }
  };

  const handleProceed = () => {
    sessionStorage.setItem('titanz_order_type', orderType);
    if (customer) {
      navigate('/payment');
      return;
    }
    setAuthModalOpen(true);
  };

  const handleAuthContinue = async () => {
    sessionStorage.setItem('titanz_order_type', orderType);
    if (!authPhone || authPhone.length < 10) {
      toast.error('Please enter a valid phone number');
      return;
    }

    setAuthLoading(true);
    const user = await loginWithId(authPhone);
    setAuthLoading(false);

    if (user) {
      setAuthModalOpen(false);
      navigate('/payment');
    } else {
      setAuthStep('name');
    }
  };

  const handleAuthRegister = async () => {
    sessionStorage.setItem('titanz_order_type', orderType);
    if (!authName) {
      toast.error('Please enter your name');
      return;
    }

    setAuthLoading(true);
    try {
      await registerCustomer(authPhone, authName, true);
      setAuthModalOpen(false);
      navigate('/payment');
    } catch (err) {
      toast.error('Failed to register. Please try again.');
    } finally {
      setAuthLoading(false);
    }
  };

  const handleGuestContinue = () => {
    sessionStorage.setItem('titanz_order_type', orderType);
    toast.info('Continuing as Guest', { description: 'You won\'t earn points for this order.' });
    setAuthModalOpen(false);
    navigate('/payment');
  };

  if (items.length === 0) {
    return (
      <div className="min-h-screen bg-[#0a0a0a] flex items-center justify-center px-4">
        <div className="text-center">
          <div className="text-6xl mb-4">🛒</div>
          <h2 className="font-display font-bold text-2xl text-white mb-2 uppercase italic leading-none">Your cart is empty</h2>
          <p className="text-gray-400 mb-6 font-bold text-[10px] uppercase tracking-widest">Add some delicious items to get started!</p>
          <Button
            onClick={() => navigate('/menu')}
            className="bg-[#ff4444] hover:bg-[#ff3333] text-white px-8 py-3 rounded-2xl font-black uppercase italic"
          >
            Browse Menu
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#0a0a0a] pb-64 font-sans selection:bg-[#ff4444] selection:text-white">
      {/* Header */}
      <CustomerHeader
        showBack
        title="Checkout"
        extraActions={
          <div className="flex items-center gap-2 px-3 py-1.5 bg-[#ff4444]/10 rounded-full border border-[#ff4444]/20 animate-pulse">
            <div className="w-1.5 h-1.5 bg-[#ff4444] rounded-full" />
            <span className="text-[9px] font-black uppercase tracking-widest text-[#ff4444]">Secured Terminal</span>
          </div>
        }
      />

      <div className="container mx-auto px-4 max-w-lg pt-8">
        {/* Load Warning */}
        {currentLoadMode !== 'normal' && (
          <div className={cn(
            "mb-6 p-4 rounded-[24px] flex items-center gap-4 animate-in slide-in-from-top duration-500 border",
            currentLoadMode === 'limited' ? "bg-red-500/5 border-red-500/20" : "bg-orange-500/5 border-orange-500/20"
          )}>
            <div className={cn(
              "w-10 h-10 rounded-2xl flex items-center justify-center shrink-0",
              currentLoadMode === 'limited' ? "bg-red-500/20 text-red-500" : "bg-orange-500/20 text-orange-500"
            )}>
              <Flame className="w-5 h-5 animate-pulse" fill="currentColor" />
            </div>
            <div>
              <p className="text-[10px] font-black uppercase tracking-widest text-gray-500 mb-0.5">Kitchen Advisory</p>
              <p className="text-sm font-bold">
                {currentLoadMode === 'limited'
                  ? "Extreme load. Expect 25-30m delay."
                  : "Kitchen busy. Expect 10-15m extra prep time."}
              </p>
            </div>
          </div>
        )}
        {/* Cart Items Summary */}
        <div ref={cartItemsRef} className="space-y-4 mb-10">
          <div className="flex items-center gap-2 mb-2 px-1">
            <div className="w-1 h-4 bg-[#ff4444] rounded-full" />
            <h2 className="text-[10px] font-black text-gray-500 uppercase tracking-[0.3em]">Order Summary</h2>
          </div>
          {items.map((item) => (
            <div
              key={item.id}
              className="bg-gradient-to-br from-[#141212] to-[#0a0a0a] rounded-[32px] p-5 border border-white/5 shadow-xl group relative overflow-hidden"
            >
              <div className="absolute top-0 right-0 w-32 h-32 bg-[#ff4444]/5 blur-[60px] rounded-full pointer-events-none" />
              <div className="flex gap-5 relative z-10">
                {/* Image */}
                <div className="w-24 h-24 flex-shrink-0 rounded-[24px] overflow-hidden bg-[#1a1a1a] border border-white/5 group-hover:scale-105 transition-transform duration-500">
                  <img
                    src={item.image}
                    alt={item.name}
                    className="w-full h-full object-cover"
                  />
                </div>

                {/* Content */}
                <div className="flex-1 flex flex-col justify-between py-1">
                  <div>
                    <h3 className="font-display font-black text-white text-lg leading-none uppercase italic tracking-tight mb-1">{item.name}</h3>
                    <p className="text-[10px] text-gray-500 font-bold uppercase tracking-widest truncate max-w-[140px]">
                      {item.customizations?.join(' • ') || 'Standard Selection'}
                    </p>
                  </div>

                  <div className="flex items-center justify-between mt-auto">
                    <span className="text-[#ff4444] font-black text-xl italic tracking-tighter">
                      ₹{(item.price * item.quantity).toFixed(2)}
                    </span>

                    <div className="flex items-center gap-4 bg-white/5 rounded-2xl px-3 py-2 border border-white/5">
                      <button
                        onClick={() => updateQuantity(item.id, Math.max(1, item.quantity - 1))}
                        className="w-8 h-8 rounded-xl bg-white/5 hover:bg-white/10 flex items-center justify-center text-white transition-all active:scale-90"
                      >
                        <Minus className="w-4 h-4" />
                      </button>
                      <span className="text-white font-black font-display italic text-lg w-4 text-center">{item.quantity}</span>
                      <button
                        onClick={() => updateQuantity(item.id, item.quantity + 1)}
                        className="w-8 h-8 rounded-xl bg-[#ff4444] hover:bg-[#ff3333] flex items-center justify-center text-white shadow-lg shadow-red-900/40 transition-all active:scale-90"
                      >
                        <Plus className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Dining Mode Selection */}
        <div className="mb-8">
          <div className="flex items-center gap-2 mb-4 px-1">
            <div className="w-1 h-4 bg-[#ff4444] rounded-full" />
            <h2 className="text-[10px] font-black text-gray-500 uppercase tracking-[0.3em]">Dining Mode</h2>
          </div>

          <div className="grid grid-cols-2 gap-3 mb-3">
            <button
              onClick={() => setOrderType('dine_in')}
              className={cn(
                "relative flex flex-col items-center gap-3 p-5 rounded-[28px] border-2 transition-all active:scale-95 overflow-hidden group",
                orderType === 'dine_in'
                  ? "bg-[#ff4444]/10 border-[#ff4444] shadow-lg shadow-red-900/20"
                  : "bg-[#141212] border-white/5 hover:border-white/10"
              )}
            >
              <div className={cn(
                "w-12 h-12 rounded-2xl flex items-center justify-center transition-all",
                orderType === 'dine_in' ? "bg-[#ff4444] text-white" : "bg-white/5 text-gray-400"
              )}>
                <Utensils className="w-6 h-6" />
              </div>
              <div className="text-center">
                <span className={cn(
                  "text-xs font-black uppercase tracking-widest block",
                  orderType === 'dine_in' ? "text-white" : "text-gray-500"
                )}>Dine-in</span>
                <span className="text-[8px] text-gray-600 font-bold uppercase mt-1">Eat at shop</span>
              </div>
              {orderType === 'dine_in' && <div className="absolute top-2 right-2 w-2 h-2 bg-[#ff4444] rounded-full animate-ping" />}
            </button>

            <button
              onClick={() => setOrderType('takeaway')}
              className={cn(
                "relative flex flex-col items-center gap-3 p-5 rounded-[28px] border-2 transition-all active:scale-95 overflow-hidden group",
                orderType === 'takeaway'
                  ? "bg-[#ff4444]/10 border-[#ff4444] shadow-lg shadow-red-900/20"
                  : "bg-[#141212] border-white/5 hover:border-white/10"
              )}
            >
              <div className={cn(
                "w-12 h-12 rounded-2xl flex items-center justify-center transition-all",
                orderType === 'takeaway' ? "bg-[#ff4444] text-white" : "bg-white/5 text-gray-400"
              )}>
                <Package className="w-6 h-6" />
              </div>
              <div className="text-center">
                <span className={cn(
                  "text-xs font-black uppercase tracking-widest block",
                  orderType === 'takeaway' ? "text-white" : "text-gray-500"
                )}>Takeaway</span>
                <span className="text-[8px] text-gray-600 font-bold uppercase mt-1">Parcel/Pickup</span>
              </div>
              {orderType === 'takeaway' && <div className="absolute top-2 right-2 w-2 h-2 bg-[#ff4444] rounded-full animate-ping" />}
            </button>
          </div>

          <div className="w-full bg-[#141212]/50 border border-dashed border-white/5 rounded-[24px] p-4 flex items-center justify-between opacity-50 grayscale">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-white/5 rounded-xl flex items-center justify-center">
                <Bike className="w-5 h-5 text-gray-600" />
              </div>
              <div>
                <span className="text-[10px] font-black uppercase tracking-widest text-gray-500">Delivery</span>
                <span className="text-[8px] font-bold uppercase text-gray-600 block">At your door</span>
              </div>
            </div>
            <span className="text-[8px] font-black uppercase tracking-[0.2em] bg-white/5 px-2 py-1 rounded-md text-gray-600">Coming Soon</span>
          </div>
        </div>

        {/* Promo Code */}
        <div ref={promoRef} className="mb-10 p-6 bg-[#141212] rounded-[32px] border border-white/5 shadow-xl relative overflow-hidden">
          <div className="absolute top-0 left-0 w-2 h-full bg-[#ff4444]/20" />
          <label className="text-[10px] font-black text-gray-400 uppercase tracking-[0.3em] mb-4 block flex items-center gap-2">
            <Tag className="w-3 h-3 text-[#ff4444]" />
            Secret Promo Token
          </label>
          <div className="flex gap-3">
            <div className="relative flex-1">
              <Input
                type="text"
                placeholder="Enter Code (e.g. TITANZ20)"
                value={promoCode}
                onChange={(e) => setPromoCode(e.target.value)}
                className="bg-[#0a0a0a] border-white/10 text-white placeholder-gray-600 rounded-[20px] h-14 font-black uppercase tracking-widest text-xs px-6 focus:border-[#ff4444] transition-all"
              />
            </div>
            <Button
              onClick={handleApplyPromo}
              className="bg-[#ff4444] hover:bg-[#ff3333] text-white px-8 rounded-[20px] font-black uppercase italic shadow-xl shadow-red-900/20 active:scale-95 transition-all"
            >
              Apply
            </Button>
          </div>
        </div>

        {/* Order Summary */}
        <div ref={summaryRef} className="bg-gradient-to-br from-[#141212] to-[#0a0a0a] rounded-[40px] border border-white/5 overflow-hidden mb-12 shadow-2xl relative">
          <div className="absolute top-0 right-0 w-48 h-48 bg-[#ff4444]/5 blur-[80px] rounded-full pointer-events-none" />
          <div className="p-8 space-y-4">
            <div className="flex justify-between items-center text-xs">
              <span className="text-gray-500 font-black uppercase tracking-widest">Base Value</span>
              <span className="text-white font-black font-display italic text-lg">₹{subtotal.toFixed(2)}</span>
            </div>
            {discount > 0 && (
              <div className="flex justify-between items-center text-xs animate-in slide-in-from-right duration-500">
                <span className="text-[#00ff00] font-black uppercase tracking-widest flex items-center gap-2">
                  <Sparkles className="w-3 h-3" />
                  Titanz Reward
                </span>
                <span className="text-[#00ff00] font-black font-display italic text-lg">−₹{discount.toFixed(2)}</span>
              </div>
            )}
            <div className="flex justify-between items-center text-xs border-t border-white/5 pt-4">
              <span className="text-gray-500 font-black uppercase tracking-widest">Surcharge (Fuel/Tech)</span>
              <span className="text-[#00ff00] font-black uppercase tracking-widest italic tracking-tight">Zero-Cost</span>
            </div>
          </div>

          <div className="bg-white/[0.02] p-8 border-t border-white/5 backdrop-blur-sm">
            <div className="flex items-center justify-between mb-2">
              <span className="text-[10px] text-gray-400 font-black uppercase tracking-[0.4em]">Net Payable Amount</span>
              <Sparkles className="w-4 h-4 text-[#ff4444]" />
            </div>
            <div className="text-5xl font-display font-black text-white italic tracking-tighter leading-none mb-1">
              ₹{total.toFixed(2)}
            </div>
            <p className="text-[9px] text-gray-500 font-black uppercase tracking-widest mt-2 flex items-center gap-2">
              <ShieldCheck className="w-3 h-3 text-[#00ff00]" />
              Encrypted Transaction via Titanz Secure Node
            </p>
          </div>
        </div>
      </div>

      {/* Fixed Bottom - Proceed Button */}
      <div className="fixed bottom-[90px] left-0 right-0 z-40 px-4">
        <div ref={ctaRef} className="container mx-auto max-w-lg bg-gradient-to-t from-[#0a0a0a] to-[#141212]/95 backdrop-blur-2xl border border-white/10 p-5 rounded-[40px] shadow-[0_-20px_50px_rgba(0,0,0,0.9)]">
          <div className="flex items-center justify-between mb-5 px-3">
            <div className="flex flex-col">
              <span className="text-[10px] font-black text-gray-500 uppercase tracking-[0.3em]">Final Calculation</span>
              <span className="text-3xl font-display font-black text-white italic tracking-tighter">₹{total.toFixed(2)}</span>
            </div>
            <div className="bg-[#ff4444]/20 px-3 py-1.5 rounded-xl border border-[#ff4444]/30 animate-pulse">
              <span className="text-[10px] font-black text-[#ff4444] uppercase tracking-widest italic">{items.length} Units</span>
            </div>
          </div>
          <Button
            onClick={handleProceed}
            className="w-full bg-[#ff4444] hover:bg-[#ff3333] text-white font-black h-16 rounded-2xl text-xl flex items-center justify-center gap-3 transition-all hover:scale-[1.02] shadow-2xl shadow-red-900/50 active:scale-[0.98] group"
          >
            <span className="uppercase italic tracking-tighter">Commit Order</span>
            <ArrowRight className="w-6 h-6 group-hover:translate-x-2 transition-transform" />
          </Button>
        </div>
      </div>

      {/* Quick Auth Modal */}
      <Dialog open={authModalOpen} onOpenChange={setAuthModalOpen}>
        <DialogContent className="bg-[#121212] border-white/5 text-white rounded-[32px] p-6 max-w-sm">
          <div className="text-center mb-6">
            <div className="w-16 h-16 bg-[#ff4444]/10 rounded-full flex items-center justify-center mx-auto mb-4 border border-[#ff4444]/20 animate-in zoom-in duration-300">
              <Sparkles className="w-8 h-8 text-[#ff4444]" />
            </div>
            <h2 className="text-2xl font-display font-black italic">
              {authStep === 'phone' ? 'Join & Collect Rewards' : 'Almost There!'}
            </h2>
            <p className="text-gray-400 text-sm mt-2">
              {authStep === 'phone'
                ? 'Enter your number to earn points on this order.'
                : 'Enter your name to create your account.'}
            </p>
          </div>

          <div className="space-y-4">
            {authStep === 'phone' ? (
              <>
                <div className="relative">
                  <Smartphone className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-500" />
                  <Input
                    type="tel"
                    placeholder="Mobile Number"
                    value={authPhone}
                    onChange={(e) => setAuthPhone(e.target.value.replace(/\D/g, '').slice(0, 10))}
                    className="pl-12 bg-[#1a1a1a] border-[#2a2a2a] text-white h-14 rounded-2xl text-lg font-bold tracking-widest text-center"
                    autoFocus
                  />
                </div>
                <Button
                  onClick={handleAuthContinue}
                  disabled={authLoading}
                  className="w-full bg-[#ff4444] hover:bg-[#ff3333] text-white font-bold h-14 rounded-2xl text-lg mt-2"
                >
                  {authLoading ? <Loader2 className="animate-spin" /> : 'Continue'}
                </Button>
              </>
            ) : (
              <>
                <div className="relative">
                  <User className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-500" />
                  <Input
                    type="text"
                    placeholder="Your Name"
                    value={authName}
                    onChange={(e) => setAuthName(e.target.value)}
                    className="pl-12 bg-[#1a1a1a] border-[#2a2a2a] text-white h-14 rounded-2xl text-lg font-bold text-center"
                    autoFocus
                  />
                </div>
                <Button
                  onClick={handleAuthRegister}
                  disabled={authLoading}
                  className="w-full bg-[#ff4444] hover:bg-[#ff3333] text-white font-bold h-14 rounded-2xl text-lg mt-2"
                >
                  {authLoading ? <Loader2 className="animate-spin" /> : 'Join & Proceed'}
                </Button>
              </>
            )}

            <button
              onClick={handleGuestContinue}
              className="w-full text-center text-xs text-gray-600 font-bold uppercase tracking-widest hover:text-gray-400 mt-4"
            >
              Continue as Guest
            </button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default Checkout;

