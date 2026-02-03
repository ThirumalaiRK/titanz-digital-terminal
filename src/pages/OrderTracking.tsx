import { useState, useEffect, useRef } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import CustomerHeader from '@/components/CustomerHeader';
import { Flame, Clock, Receipt, Phone, FileText, CheckCircle2, Loader2, Info, Utensils, Zap, ArrowLeft, ShoppingBag } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogTrigger,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { supabase } from '@/lib/supabase';
import { cn, formatOrderNumber } from '@/lib/utils';
import gsap from 'gsap';
import { calculateDecisionEngineETA } from '@/lib/cookingEngine';
import { requestNotificationPermission, showLocalNotification } from '@/lib/pwa';

const OrderTracking = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const orderId = searchParams.get('id');
  const [order, setOrder] = useState<any>(null);
  const [orderItems, setOrderItems] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [eta, setEta] = useState<any>(null);
  const [showReadyModal, setShowReadyModal] = useState(false);
  const particlesRef = useRef<HTMLDivElement>(null);
  const burstTriggered = useRef(false);

  const audioContextRef = useRef<AudioContext | null>(null);
  const previousStatusRef = useRef<string | null>(null); // Track previous status to prevent duplicate notifications

  // Cleanup AudioContext on unmount
  useEffect(() => {
    return () => {
      if (audioContextRef.current) {
        audioContextRef.current.close().catch(e => console.warn('Error closing AudioContext', e));
      }
    };
  }, []);

  // 1. High Volume Notification Engine
  const playLoudSuccessSound = async () => {
    try {
      const AudioContextCtor = window.AudioContext || (window as any).webkitAudioContext;
      if (!AudioContextCtor) return;

      // Initialize or resume AudioContext
      if (!audioContextRef.current || audioContextRef.current.state === 'closed') {
        audioContextRef.current = new AudioContextCtor();
      }

      const ctx = audioContextRef.current;
      if (ctx.state === 'suspended') {
        await ctx.resume();
      }

      // Master Gain for Volume Control
      const masterGain = ctx.createGain();
      masterGain.gain.value = 1.0; // Max volume
      masterGain.connect(ctx.destination);

      const playNote = (freq: number, time: number, duration: number) => {
        const osc = ctx.createOscillator();
        const noteGain = ctx.createGain();

        osc.connect(noteGain);
        noteGain.connect(masterGain);

        // 'triangle' is louder and clearer than 'sine' for alerts
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(freq, time);

        // Attack/Decay envelope
        noteGain.gain.setValueAtTime(0, time);
        noteGain.gain.linearRampToValueAtTime(0.8, time + 0.05);
        noteGain.gain.exponentialRampToValueAtTime(0.01, time + duration);

        osc.start(time);
        osc.stop(time + duration);
      };

      const now = ctx.currentTime;
      // "Ding-Ding-Dong" Pattern
      playNote(880, now, 0.5);      // A5
      playNote(880, now + 0.15, 0.5); // A5
      playNote(1760, now + 0.3, 1.0); // A6 (High Alert)

    } catch (e) {
      console.warn('Audio Context Error:', e);
    }
  };

  // 2. Persistent Alert Loop (Sound + Vibrate)
  useEffect(() => {
    let alertInterval: NodeJS.Timeout;

    if (showReadyModal) {
      // Play immediately
      playLoudSuccessSound();
      if ('vibrate' in navigator) navigator.vibrate([500, 200, 500, 200, 1000]);

      // Loop every 4 seconds until dismissed
      alertInterval = setInterval(() => {
        playLoudSuccessSound();
        if ('vibrate' in navigator) navigator.vibrate([500, 200, 500]);
      }, 4000);
    }

    return () => {
      if (alertInterval) clearInterval(alertInterval);
    };
  }, [showReadyModal]);

  const triggerHypeEffect = () => {
    if (burstTriggered.current) return;
    burstTriggered.current = true;

    // Trigger initial visual/haptic effects

    // GSAP Flame Burst Animation
    if (particlesRef.current) {
      const particles = particlesRef.current.children;
      gsap.set(particles, { x: 0, y: 0, scale: 0, opacity: 1 });

      gsap.to(particles, {
        x: () => (Math.random() - 0.5) * 500,
        y: () => (Math.random() - 0.5) * 500,
        scale: () => Math.random() * 2 + 1,
        opacity: 0,
        rotation: () => Math.random() * 360,
        duration: 1.5,
        ease: "power4.out",
        stagger: 0.02,
      });

      // Screen Shake
      gsap.fromTo(".tracking-container",
        { x: -5 },
        { x: 5, duration: 0.05, repeat: 10, yoyo: true, ease: "none" }
      );
    }
  };

  useEffect(() => {
    if (!orderId) {
      setLoading(false);
      return;
    }

    // PWA: Request notification permission
    requestNotificationPermission();

    const fetchOrder = async () => {
      try {
        setLoading(true);

        // Initialize base query
        const baseQuery = supabase.from('orders').select(`
            *,
            order_items (
              *,
              menu_items (
                base_prep_time,
                batch_settings
              )
            )
          `);

        // Determine if UUID or Order Number
        const isUUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(orderId);

        let finalQuery;
        if (isUUID) {
          finalQuery = baseQuery.eq('id', orderId).single();
        } else {
          finalQuery = baseQuery.eq('order_number', orderId).single();
        }

        const { data: orderData, error: orderError } = await finalQuery;



        if (orderError) throw orderError;
        setOrder(orderData);
        previousStatusRef.current = orderData.status; // Initialize tracker

        // Format items for cooking engine
        const formattedOrder = {
          ...orderData,
          items: orderData.order_items.map((oi: any) => ({
            name: oi.item_name,
            quantity: oi.quantity,
            basePrepTime: oi.menu_items?.base_prep_time,
            batchSettings: oi.menu_items?.batch_settings
          }))
        };

        // Calculate initial ETA
        const simulatedActiveCount = 10;
        const result = calculateDecisionEngineETA(formattedOrder as any, simulatedActiveCount, false);
        setEta(result);

        if (orderData.status === 'ready') setShowReadyModal(true);
        setOrderItems(orderData.order_items);
      } catch (err) {
        console.error('Error fetching order:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchOrder();
  }, [orderId]);

  // Realtime Subscription (Depends on resolved Order ID)
  useEffect(() => {
    if (!order?.id) return;

    const subscription = supabase
      .channel(`order-${order.id}`)
      .on('postgres_changes', {
        event: 'UPDATE',
        schema: 'public',
        table: 'orders',
        filter: `id=eq.${order.id}`
      }, (payload) => {
        const newStatus = payload.new.status;
        const prevStatus = previousStatusRef.current;

        // ONLY trigger if status actually CHANGED to ready (ignore payment updates)
        if (newStatus === 'ready' && prevStatus !== 'ready') {
          triggerHypeEffect();
          setShowReadyModal(true);
          showLocalNotification(
            "Order Ready! 🔥",
            `Your Titanz order ${formatOrderNumber(payload.new.order_number)} is ready for pickup!`,
            window.location.href
          );
        } else if (newStatus === 'preparing' && prevStatus !== 'preparing') {
          showLocalNotification(
            "Chef is Sizzling! 🍗",
            `Your order ${formatOrderNumber(payload.new.order_number)} is now being prepared.`,
            window.location.href
          );
        }

        // Update the ref immediately after check
        previousStatusRef.current = newStatus;
        setOrder((prev: any) => ({ ...prev, ...payload.new }));
      })
      .subscribe();

    return () => { subscription.unsubscribe(); };
  }, [order?.id]);

  // Media Session Metadata (Live Island Simulation)
  useEffect(() => {
    if ('mediaSession' in navigator && order) {
      const isReady = order.status === 'ready';
      const isCompleted = order.status === 'completed';

      navigator.mediaSession.metadata = new MediaMetadata({
        title: isReady ? 'Order Ready! 🔥' : 'Preparing Order... 🍗',
        artist: `Order ${formatOrderNumber(order.order_number)}`,
        album: 'Titanz Fried Chicken',
        artwork: [
          { src: '/pwa-icon.png', sizes: '512x512', type: 'image/png' }
        ]
      });

      // Maintain active session while tracking
      navigator.mediaSession.playbackState = isCompleted ? 'none' : 'playing';
    }
  }, [order?.status]);

  if (loading) {
    return (
      <div className="min-h-screen bg-[#0a0a0a] flex items-center justify-center">
        <div className="text-center">
          <Loader2 className="w-12 h-12 text-[#ff4444] animate-spin mx-auto mb-4" />
          <p className="text-gray-500 font-bold tracking-[0.3em] uppercase text-[10px]">Syncing Decision Engine...</p>
        </div>
      </div>
    );
  }

  if (!order) {
    return (
      <div className="min-h-screen bg-[#0a0a0a] flex flex-col items-center justify-center p-8 text-center">
        <Receipt className="w-12 h-12 text-gray-700 mb-6" />
        <h2 className="text-2xl font-black text-white italic uppercase mb-2">Order Not Found</h2>
        <Button onClick={() => navigate('/menu')} className="bg-white text-black font-black uppercase rounded-2xl px-8 h-12">Return to Menu</Button>
      </div>
    );
  }

  const isReady = order.status === 'ready';
  const isCompleted = order.status === 'completed';
  const isPreparing = order.status === 'preparing' || order.status === 'accepted' || order.status === 'new';

  return (
    <div className="min-h-screen bg-[#0a0a0a] text-white selection:bg-[#ff4444] selection:text-white tracking-container overflow-hidden">
      <CustomerHeader title="Tracking" />

      {/* Hype Particles Container */}
      <div ref={particlesRef} className="fixed inset-1/2 w-0 h-0 pointer-events-none z-[100]">
        {[...Array(24)].map((_, i) => (
          <div key={i} className="absolute inset-0 flex items-center justify-center">
            <Flame
              className={cn(
                "w-8 h-8",
                i % 2 === 0 ? "text-[#ff4444]" : "text-orange-500"
              )}
              fill="currentColor"
            />
          </div>
        ))}
      </div>

      <div className="container mx-auto px-4 max-w-lg pb-24 pt-8">
        {/* ID Header */}
        <div className="text-center mb-12">
          <p className="text-[10px] text-gray-600 font-black uppercase tracking-[0.4em] mb-3 italic">Identification Sequence</p>
          <h1 className={cn(
            "font-display font-black text-white tracking-tighter italic leading-none",
            (order.order_number?.length || 0) > 7 ? "text-5xl md:text-6xl" : "text-7xl md:text-8xl"
          )}>
            {formatOrderNumber(order.order_number)}
          </h1>
        </div>

        {/* Status Visualizer */}
        <div className="flex flex-col items-center justify-center text-center space-y-10 animate-in fade-in slide-in-from-bottom-4 duration-700">
          <div className="relative">
            <div className={cn(
              "w-44 h-44 rounded-[48px] flex items-center justify-center transition-all duration-1000 border-2",
              isReady ? "bg-green-500/10 border-green-500/20" : isCompleted ? "bg-white/5 border-white/5" : "bg-orange-500/10 border-orange-500/20"
            )}>
              {isCompleted ? (
                <CheckCircle2 className="w-20 h-20 text-white opacity-50" />
              ) : isReady ? (
                <ShoppingBag className="w-20 h-20 text-green-500 animate-bounce" />
              ) : (
                <Flame className="w-20 h-20 text-orange-500 animate-pulse" />
              )}
            </div>
          </div>

          <div className="space-y-3">
            <h2 className="text-4xl font-black italic uppercase tracking-tighter leading-none">
              {isCompleted ? "Enjoy your meal!" : isReady ? "Order is ready!" : "Being prepared"}
            </h2>
            <p className="text-gray-500 font-bold uppercase tracking-widest text-[10px] max-w-xs mx-auto">
              {isCompleted ? "Order finalized at checkout" : isReady ? "Head to the Titanz counter to collect" : "The Kitchen Decision Engine has prioritized your order"}
            </p>
          </div>

          {/* Silent Audio for Media Session Persistence (Live Island) */}
          <audio
            loop
            muted
            autoPlay
            className="hidden"
            src="data:audio/wav;base64,UklGRigAAABXQVZFZm10IBAAAAABAAEARKwAAIhYAQACABAAZGF0YQQAAAAAAA=="
          />

          {/* Progress Grid */}
          <div className="w-full flex gap-2 h-2.5 px-8">
            {[1, 2, 3].map((step) => (
              <div
                key={step}
                className={cn(
                  "flex-1 rounded-full transition-all duration-1000",
                  (isCompleted || isReady) ? "bg-green-500 shadow-[0_0_15px_rgba(34,197,94,0.4)]" :
                    (isPreparing && step === 1) ? "bg-orange-500" :
                      (isPreparing && step === 2) ? "bg-orange-500/30 animate-pulse" :
                        "bg-white/5"
                )}
              />
            ))}
          </div>
        </div>

        {/* Decision Engine ETA Output */}
        {!isReady && !isCompleted && eta && (
          <div className="mt-12 bg-[#181515] p-10 rounded-[48px] border border-white/5 text-center relative overflow-hidden group">
            <div className="absolute top-0 right-0 p-6 opacity-[0.03] group-hover:opacity-[0.08] transition-opacity">
              <Clock className="w-24 h-24" />
            </div>
            <div className="relative z-10">
              <div className="flex items-center justify-center gap-2 text-gray-600 mb-4">
                <Zap className="w-3.5 h-3.5" fill="currentColor" />
                <span className="text-[10px] font-black uppercase tracking-[0.3em]">Estimated Ready In</span>
              </div>
              <div className="flex items-center justify-center gap-3">
                <span className="text-6xl font-black italic tracking-tighter text-white">
                  {eta.min}–{eta.max}
                </span>
                <span className="text-2xl font-bold text-gray-500 mt-4 italic">mins</span>
              </div>
              <p className="text-[9px] text-gray-700 font-black uppercase tracking-[0.2em] mt-6 italic">
                Honest ranges • System Prioritized
              </p>
            </div>
          </div>
        )}

        {/* Ready Hero Action */}
        {isReady && (
          <div className="mt-12 p-10 bg-green-500 rounded-[48px] text-black text-center animate-in slide-in-from-bottom-8 duration-500 shadow-[0_30px_60px_rgba(34,197,94,0.3)]">
            <h3 className="text-3xl font-black italic uppercase italic tracking-tighter leading-none mb-1">Pick up now</h3>
            <p className="text-sm font-black uppercase tracking-widest opacity-70">Show {formatOrderNumber(order.order_number)}</p>
          </div>
        )}

        {/* Items Summary Collapse (Preview) */}
        <div className="mt-8 bg-[#181515] rounded-[32px] border border-white/5 p-6 md:p-8">
          <div className="flex items-center gap-3 mb-6">
            <Receipt className="w-4 h-4 text-[#ff4444]" />
            <h3 className="text-xs font-black uppercase tracking-widest text-white italic">Order Manifest</h3>
          </div>
          <div className="space-y-3">
            {orderItems.map((item, idx) => (
              <div key={idx} className="flex items-center justify-between p-4 rounded-2xl bg-white/[0.02] border border-white/5">
                <span className="font-bold text-sm text-gray-300">
                  <span className="text-[#ff4444] mr-2">{item.quantity}x</span>
                  {item.item_name}
                </span>
                <div className="w-8 h-8 rounded-lg bg-white/5 flex items-center justify-center">
                  <ShoppingBag className="w-4 h-4 text-gray-600" />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Ready Modal */}
      <Dialog open={showReadyModal} onOpenChange={setShowReadyModal}>
        <DialogContent className="bg-[#1a1a1a] border-white/10 text-white rounded-[40px] p-8 max-w-xs text-center">
          {/* Accessible Title (Visually Hidden) - Required by Radix */}
          <DialogTitle className="sr-only">Order Ready</DialogTitle>

          <div className="w-20 h-20 bg-green-500/20 rounded-full flex items-center justify-center mx-auto mb-6 border-2 border-green-500">
            <CheckCircle2 className="w-10 h-10 text-green-500" />
          </div>
          <h2 className="text-4xl font-black italic uppercase tracking-tighter mb-2 italic">IT'S HOT!</h2>
          <DialogDescription className="text-gray-400 font-bold uppercase tracking-widest text-[10px] mb-8 leading-relaxed">
            Your order is waiting at the counter.
          </DialogDescription>
          <Button onClick={() => setShowReadyModal(false)} className="w-full bg-[#ff4444] h-14 rounded-2xl font-black italic uppercase italic tracking-widest">
            I'm Here
          </Button>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default OrderTracking;
