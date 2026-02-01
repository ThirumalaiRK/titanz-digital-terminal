import { useState, useMemo, useRef, useEffect, useCallback } from 'react';
import { Clock, CheckCircle2, ShoppingCart, Zap, RefreshCw, AlertCircle, Timer, Volume2, VolumeX, X } from 'lucide-react';
import AdminLayout from '@/components/admin/AdminLayout';
import { DecisionEngineCard } from '@/components/admin/DecisionEngineCard';
import { KitchenActionSheet } from '@/components/admin/KitchenActionSheet';
import { useOrders } from '@/hooks/useOrders';
import { cn, formatOrderNumber } from '@/lib/utils';
import { toast } from 'sonner';
import gsap from 'gsap';
import { supabase } from '@/lib/supabase';
import { Button } from '@/components/ui/button';
import { Order } from '@/data/vendorData';
import { calculateDecisionEngineETA, DEFAULT_COOKING_SETTINGS } from '@/lib/cookingEngine';

const AdminLiveOrders = () => {
  const { orders, loading, updateOrderStatus, refetch } = useOrders();

  // Online Status Monitoring
  const [isOnline, setIsOnline] = useState(navigator.onLine);
  useEffect(() => {
    const handleStatusChange = () => setIsOnline(navigator.onLine);
    window.addEventListener('online', handleStatusChange);
    window.addEventListener('offline', handleStatusChange);
    return () => {
      window.removeEventListener('online', handleStatusChange);
      window.removeEventListener('offline', handleStatusChange);
    };
  }, []);

  const [rushMode, setRushMode] = useState(false);
  const [audioEnabled, setAudioEnabled] = useState(() => {
    const saved = localStorage.getItem('kitchen_voice_enabled');
    return saved !== null ? JSON.parse(saved) : true;
  });
  useEffect(() => {
    localStorage.setItem('kitchen_voice_enabled', JSON.stringify(audioEnabled));
  }, [audioEnabled]);
  const [voiceSettings, setVoiceSettings] = useState({
    volume: 75,
    includeOrderNumber: true,
    includeItemSummary: true,
    readSpecialNotes: false,
    enabled: true, // Added this for the initial fetch to set audioEnabled
  });
  const [storeSettings, setStoreSettings] = useState<{
    auto_throttle_enabled: boolean;
    load_threshold: number;
    current_load_mode: string;
  }>({
    auto_throttle_enabled: true,
    load_threshold: 15,
    current_load_mode: 'normal'
  });
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
  const [isActionSheetOpen, setIsActionSheetOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const processedOrders = useRef<Set<string>>(new Set());
  const [speakingOrderId, setSpeakingOrderId] = useState<string | null>(null);
  const audioQueue = useRef<Order[]>([]);
  const [isSpeaking, setIsSpeaking] = useState(false);

  // Fetch Voice Settings on Load
  useEffect(() => {
    const fetchVoiceSettings = async () => {
      try {
        // Try to fetch settings, if column missing it will naturally fail
        const { data, error } = await supabase
          .from('store_settings')
          .select('*')
          .single();

        if (data) {
          if (data.voice_settings) {
            setVoiceSettings(data.voice_settings);
            setAudioEnabled(data.voice_settings.enabled ?? true);
          }
          setStoreSettings({
            auto_throttle_enabled: data.auto_throttle_enabled ?? true,
            load_threshold: data.load_threshold || 15,
            current_load_mode: data.current_load_mode || 'normal'
          });
        }
      } catch (err) {
        console.error('Graceful recovery from missing settings:', err);
      }
    };
    fetchVoiceSettings();
  }, []);

  // Filter active orders
  const activeOrders = useMemo(() => {
    return orders.filter(o => o.status !== 'completed' && o.status !== 'cancelled');
  }, [orders]);

  // Autonomous Load Shedding Engine
  useEffect(() => {
    if (loading || !storeSettings.auto_throttle_enabled) return;

    const currentCount = activeOrders.length;
    let newMode = 'normal';

    if (currentCount >= storeSettings.load_threshold) {
      newMode = 'limited';
    } else if (currentCount >= storeSettings.load_threshold * 0.7) {
      newMode = 'busy';
    }

    if (newMode !== storeSettings.current_load_mode) {
      const updateLoadMode = async () => {
        try {
          await supabase
            .from('store_settings')
            .update({ current_load_mode: newMode })
            .eq('id', 1);

          setStoreSettings(prev => ({ ...prev, current_load_mode: newMode }));

          if (newMode === 'limited') {
            toast.error("Auto-Throttle Activated", {
              description: `Load threshold reached (${currentCount} orders). Complex items hidden from menu.`
            });
          } else if (newMode === 'normal' && storeSettings.current_load_mode === 'limited') {
            toast.success("Kitchen Load Normalized", {
              description: "Full menu restored for customers."
            });
          }
        } catch (err) {
          console.error("Failed to update load mode:", err);
        }
      };
      updateLoadMode();
    }
  }, [activeOrders.length, loading, storeSettings.auto_throttle_enabled, storeSettings.load_threshold, storeSettings.current_load_mode]);

  // Refined Speech System with Queuing
  const processQueue = useCallback(() => {
    if (!audioEnabled || isSpeaking || audioQueue.current.length === 0) return;

    const nextOrder = audioQueue.current[0];
    setIsSpeaking(true);
    setSpeakingOrderId(nextOrder.id);

    if (!('speechSynthesis' in window)) return;

    const utterance = new SpeechSynthesisUtterance();

    // Build Spoken Text based on settings
    let spokenText = "New order received. ";

    // Announce Order Type (Dining vs Parcel)
    if (nextOrder.orderType) {
      const typeText = nextOrder.orderType === 'dine_in' ? 'For Dine In' : 'For Parcel';
      spokenText += `${typeText}. `;
    }

    if (voiceSettings.includeOrderNumber) {
      // Use human readable order number for voice, remove dashes for better speech
      const voicedId = nextOrder.orderNumber.replace('-', ' ');
      spokenText += `Order number ${voicedId}. `;
    }
    if (voiceSettings.includeItemSummary) {
      const itemsSummary = nextOrder.items.length > 3
        ? `${nextOrder.items.length} items`
        : nextOrder.items.map(i => `${i.quantity} ${i.name}`).join(' and ');
      spokenText += `Items: ${itemsSummary}. `;
    }
    if (voiceSettings.readSpecialNotes && nextOrder.note) {
      spokenText += `Special note: ${nextOrder.note}.`;
    }

    utterance.text = spokenText;
    utterance.rate = 0.85;
    utterance.pitch = 1;
    utterance.volume = voiceSettings.volume / 100;

    utterance.onend = () => {
      audioQueue.current.shift();
      setIsSpeaking(false);
      setSpeakingOrderId(null);
      // Process next after a short delay
      setTimeout(processQueue, 1000); // usage of processQueue here relies on the closure, but since we are inside it, it refers to the variable. However, with useCallback, it might be tricky.
      // Actually, define the function outside or use a specific strategy.
      // A common pattern for recursive scheduled calls in effects is to use a ref for the function or just rely on state changes to trigger re-checks.
      // But here we are in onEnd.
    };

    window.speechSynthesis.speak(utterance);

    // Custom Toast for System Alert style matching image 1
    toast.custom((t) => (
      <div className="bg-[#1a1a1a] border-l-4 border-green-500 p-4 shadow-2xl rounded-r-xl flex items-center justify-between min-w-[320px] animate-in slide-in-from-bottom-10">
        <div className="flex items-center gap-4">
          <div className="w-10 h-10 bg-green-500/20 rounded-full flex items-center justify-center">
            <Volume2 className="w-5 h-5 text-green-500" />
          </div>
          <div>
            <p className="text-[10px] font-black uppercase tracking-widest text-green-500">System Alert</p>
            <p className="text-white font-bold">Announcing Order {formatOrderNumber(nextOrder.orderNumber)}</p>
          </div>
        </div>
        <button onClick={() => toast.dismiss(t)} className="text-gray-500 hover:text-white">
          <X className="w-4 h-4" />
        </button>
      </div>
    ), { duration: 4000 });
  }, [audioEnabled, isSpeaking, voiceSettings]);

  // Watch for new orders to announce
  useEffect(() => {
    if (loading) return;

    const newOrders = orders.filter(order =>
      order.status === 'new' && !processedOrders.current.has(order.id)
    );

    if (newOrders.length > 0) {
      newOrders.forEach(order => {
        processedOrders.current.add(order.id);
        audioQueue.current.push(order);
      });
      processQueue();
    }
  }, [orders, loading, processQueue]); // Removed audioEnabled from deps because processQueue already depends on it

  // Re-check queue when speaking finishes
  useEffect(() => {
    if (!isSpeaking && audioQueue.current.length > 0) {
      processQueue();
    }
  }, [isSpeaking, processQueue]); // Removed audioEnabled from deps because processQueue already depends on it

  // Sorting Logic: System Priority
  const sortedOrders = useMemo(() => {
    return [...activeOrders].sort((a, b) => {
      const etaA = calculateDecisionEngineETA(a, activeOrders.length, rushMode, DEFAULT_COOKING_SETTINGS);
      const etaB = calculateDecisionEngineETA(b, activeOrders.length, rushMode, DEFAULT_COOKING_SETTINGS);

      // 1. Status Priority (ready shows at the top/bottom depending on preference, here we keep it)
      const statusMap: Record<string, number> = { ready: 0, preparing: 1, new: 2 };
      const sA = statusMap[a.status] ?? 99;
      const sB = statusMap[b.status] ?? 99;

      if (sA !== sB) return sA - sB;

      // 2. ETA Urgency (Delayed > Near Delay > On Track)
      const urgencyMap: Record<string, number> = { delayed: 0, 'near-delay': 1, 'on-track': 2 };
      const uA = urgencyMap[etaA.status] || 99;
      const uB = urgencyMap[etaB.status] || 99;

      if (uA !== uB) return uA - uB;

      // 3. Time Created
      return new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime();
    });
  }, [activeOrders, rushMode]);

  // GSAP Animations
  useEffect(() => {
    if (containerRef.current) {
      gsap.fromTo(containerRef.current.children,
        { opacity: 0, y: 30, scale: 0.95 },
        { opacity: 1, y: 0, scale: 1, stagger: 0.1, duration: 0.6, ease: "power4.out" }
      );
    }
  }, [sortedOrders.length, rushMode]);

  const handleOpenActions = (order: Order) => {
    setSelectedOrder(order);
    setIsActionSheetOpen(true);
  };

  const handleStatusUpdate = (id: string, status: Order['status'], prepTime?: number) => {
    updateOrderStatus(id, status, prepTime);
    setIsActionSheetOpen(false);
  };

  if (loading) {
    return (
      <AdminLayout title="Kitchen Display">
        <div className="flex flex-col items-center justify-center h-[70vh] space-y-6">
          <div className="relative">
            <div className="w-20 h-20 border-4 border-[#ff4444]/10 rounded-full animate-ping" />
            <div className="absolute inset-0 flex items-center justify-center">
              <RefreshCw className="w-8 h-8 text-[#ff4444] animate-spin" />
            </div>
          </div>
          <p className="text-gray-500 font-bold uppercase tracking-[0.3em] text-xs">Syncing Decision Engine...</p>
        </div>
      </AdminLayout>
    );
  }



  return (
    <AdminLayout title="Kitchen Display">
      {/* Header: Load Monitoring */}
      <div className={cn(
        "flex flex-col md:flex-row items-center justify-between gap-6 mb-10 p-6 md:p-10 rounded-[40px] border border-[#2a2a2a] relative overflow-hidden transition-all duration-700",
        rushMode ? "bg-red-500/10 border-red-500/20" : "bg-[#181515]"
      )}>
        {/* ... (existing header content) ... */}
        {rushMode && (
          <div className="absolute top-0 left-0 w-full h-full bg-gradient-to-br from-red-500/10 to-transparent pointer-events-none" />
        )}

        <div className="flex items-center gap-6 relative z-10">
          <div className={cn(
            "w-16 h-16 rounded-[24px] flex items-center justify-center transition-all duration-500",
            rushMode ? "bg-[#ff4444] shadow-[0_0_30px_rgba(255,68,68,0.4)]" : "bg-green-500/20"
          )}>
            {rushMode ? <Zap className="w-8 h-8 text-white animate-pulse" fill="currentColor" /> : <CheckCircle2 className="w-8 h-8 text-green-500" />}
          </div>
          <div>
            <div className="flex items-center gap-3">
              <h2 className="text-2xl md:text-3xl font-black text-white italic tracking-tighter uppercase">
                {rushMode ? "RUSH MODE ACTIVE" : "Normal Load"}
              </h2>
              <div className={cn(
                "px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest",
                rushMode ? "bg-[#ff4444] text-white" : "bg-green-500/20 text-green-500 border border-green-500/30"
              )}>
                {rushMode ? "Speed Focused" : "On Track"}
              </div>
            </div>
            <p className="text-gray-500 text-xs md:text-sm font-bold uppercase tracking-widest mt-1">
              {rushMode ? "ETA Ranges auto-adjusted (+40%)" : "Kitchen Intelligent Engine Active"}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-4 relative z-10">
          <div className="hidden min-[1100px]:flex gap-4 mr-6">
            <LoadStat label="In Queue" value={activeOrders.length} variant={activeOrders.length > 10 ? 'urgent' : 'normal'} />
            <LoadStat label="Avg Prep" value="12m" variant="normal" />
          </div>

          <Button
            onClick={() => setAudioEnabled(!audioEnabled)}
            className={cn(
              "h-12 px-6 rounded-full font-black uppercase tracking-widest transition-all gap-3 border-none shadow-lg shadow-green-900/10",
              audioEnabled
                ? "bg-green-500/10 text-green-500 hover:bg-green-500/20"
                : "bg-white/5 text-gray-500 hover:bg-white/10"
            )}
          >
            <span className="text-[11px]">{audioEnabled ? "Voice On" : "Voice Off"}</span>
            <div className={cn(
              "w-7 h-7 rounded-full flex items-center justify-center transition-all",
              audioEnabled ? "bg-green-500 text-white" : "bg-gray-700 text-gray-400"
            )}>
              {audioEnabled ? <Volume2 className="w-3.5 h-3.5" /> : <VolumeX className="w-3.5 h-3.5" />}
            </div>
          </Button>

          <Button
            onClick={() => setRushMode(!rushMode)}
            className={cn(
              "h-12 px-6 rounded-full font-black uppercase tracking-widest transition-all gap-2",
              rushMode
                ? "bg-white text-black hover:bg-gray-200"
                : "bg-[#2a2a2a] text-[#ff4444] border border-[#ff4444]/20 hover:bg-[#ff4444] hover:text-white"
            )}
          >
            {rushMode ? "Disable Rush" : <><Zap className="w-3.5 h-3.5 mr-1" fill="currentColor" /> Rush Mode</>}
          </Button>
        </div>
      </div>

      {activeOrders.length === 0 && (
        <div className="flex flex-col items-center justify-center py-32 space-y-6 animate-in fade-in duration-1000">
          <div className="w-24 h-24 bg-green-500/5 rounded-full flex items-center justify-center border border-green-500/10">
            <CheckCircle2 className="w-12 h-12 text-green-500/30" />
          </div>
          <div className="text-center">
            <h3 className="text-xl font-black text-white italic uppercase tracking-widest">Kitchen Clear</h3>
            <p className="text-gray-600 text-xs font-bold uppercase tracking-widest mt-2">Standing by for next orders...</p>
          </div>
        </div>
      )}

      <div
        ref={containerRef}
        className={cn(
          "grid gap-6 md:gap-8",
          rushMode ? "grid-cols-1 md:grid-cols-2 min-[1600px]:grid-cols-3" : "grid-cols-1 md:grid-cols-2 lg:grid-cols-3"
        )}
      >
        {sortedOrders.map((order) => (
          <DecisionEngineCard
            key={order.id}
            order={order}
            activeOrdersCount={activeOrders.length}
            rushMode={rushMode}
            onStatusChange={handleStatusUpdate}
            onOpenActions={handleOpenActions}
            isSpeaking={speakingOrderId === order.id}
          />
        ))}
      </div>

      <KitchenActionSheet
        order={selectedOrder}
        open={isActionSheetOpen}
        onOpenChange={setIsActionSheetOpen}
        onStatusChange={handleStatusUpdate}
      />

      {!isOnline && (
        <div className="fixed bottom-8 left-1/2 -translate-x-1/2 bg-orange-600 text-white px-8 py-4 rounded-2xl shadow-2xl z-[100] flex items-center gap-4 animate-bounce">
          <AlertCircle className="w-6 h-6" />
          <span className="font-black italic uppercase tracking-widest">Working Offline • Syncing Automatically</span>
        </div>
      )}
    </AdminLayout>
  );
};

const LoadStat = ({ label, value, variant }: { label: string, value: string | number, variant: 'normal' | 'urgent' }) => (
  <div className="text-center px-4 py-2 border-r border-[#2a2a2a] last:border-0">
    <p className="text-[10px] text-gray-600 font-bold uppercase tracking-widest leading-none mb-2">{label}</p>
    <p className={cn("text-xl font-black tabular-nums", variant === 'urgent' ? "text-[#ff4444]" : "text-white")}>
      {value}
    </p>
  </div>
);

export default AdminLiveOrders;
