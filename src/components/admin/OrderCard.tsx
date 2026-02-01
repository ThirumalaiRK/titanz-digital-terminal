import { useState, useEffect } from 'react';
import { Order, OrderStatus, formatTimeAgo } from '@/data/vendorData';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { Check, ChevronDown, ChevronUp, Clock, AlertCircle, Utensils, Package } from 'lucide-react';
import {
  Dialog,
  DialogContent,
} from "@/components/ui/dialog";

interface OrderCardProps {
  order: Order;
  onStatusChange: (orderId: string, status: OrderStatus, prepTime?: number) => void;
}

const OrderCard = ({ order, onStatusChange }: OrderCardProps) => {
  const [isNoteExpanded, setIsNoteExpanded] = useState(false);
  const [isAcceptModalOpen, setIsAcceptModalOpen] = useState(false);
  const [remainingMinutes, setRemainingMinutes] = useState<number | null>(null);

  const isNew = order.status === 'new';
  const isReady = order.status === 'ready';
  const isPreparing = order.status === 'preparing';

  // Countdown logic
  useEffect(() => {
    if (!isPreparing || !order.acceptedAt || !order.estimatedPrepTime) {
      setRemainingMinutes(null);
      return;
    }

    const calculateRemaining = () => {
      const start = new Date(order.acceptedAt!).getTime();
      const end = start + (order.estimatedPrepTime! * 60 * 1000);
      const now = new Date().getTime();
      const diff = Math.max(0, Math.floor((end - now) / (1000 * 60)));
      setRemainingMinutes(diff);
    };

    calculateRemaining();
    const interval = setInterval(calculateRemaining, 30000); // Update every 30s
    return () => clearInterval(interval);
  }, [isPreparing, order.acceptedAt, order.estimatedPrepTime]);

  const displayedItems = order.items.slice(0, 4);
  const remainingCount = order.items.length - 4;

  const getStatusBadge = () => {
    if (isNew) return <span className="bg-[#ff4444] text-white text-[10px] font-bold px-2 py-0.5 rounded uppercase tracking-wide animate-pulse">NEW</span>;
    if (isReady) return <span className="bg-[#22c55e] text-black text-[10px] font-bold px-2 py-0.5 rounded uppercase tracking-wide">READY</span>;
    if (isPreparing) return (
      <div className="flex items-center gap-1.5">
        <span className="bg-[#eab308] text-black text-[10px] font-bold px-2 py-0.5 rounded uppercase tracking-wide">PREP</span>
        {remainingMinutes !== null && (
          <span className={cn(
            "text-[10px] font-black italic font-display",
            remainingMinutes <= 5 ? "text-[#ff4444] animate-pulse" : "text-[#eab308]"
          )}>
            {remainingMinutes}M LEFT
          </span>
        )}
      </div>
    );
    return null;
  };

  const getPaymentBadge = () => {
    if (order.paymentStatus === 'paid') {
      return <span className="bg-[#1a4d2e] text-[#4ade80] text-[10px] font-bold px-2 py-1 rounded tracking-wide">PAID</span>;
    }
    return <span className="bg-[#4d3b1a] text-[#fbbf24] text-[10px] font-bold px-2 py-1 rounded tracking-wide">UNPAID</span>;
  };

  const getBorderColor = () => {
    if (isNew) return 'border-[#ff4444] shadow-[0_0_15px_rgba(255,68,68,0.1)]';
    if (isPreparing) return remainingMinutes !== null && remainingMinutes <= 5 ? 'border-[#ff4444] animate-pulse' : 'border-[#eab308]';
    if (isReady) return 'border-[#22c55e]';
    return 'border-[#2a2a2a]';
  };

  const prepTimeOptions = [15, 20, 30, 40, 45];

  const handleAccept = (time: number) => {
    onStatusChange(order.id, 'preparing', time);
    setIsAcceptModalOpen(false);
  };

  return (
    <div
      className={cn(
        'relative flex flex-col overflow-hidden rounded-xl border transition-all h-auto bg-[#181515]',
        getBorderColor()
      )}
    >
      {/* Header Row */}
      <div className={cn(
        "p-4 border-b",
        order.total === 0 ? "bg-[#3b0764]/20 border-[#9333ea]/30" : "border-[#2a2a2a] bg-[#1a1a1a]"
      )}>
        <div className="flex justify-between items-start">
          <div className="flex flex-col">
            <div className="flex items-center gap-2 mb-1">
              <span className={cn(
                "font-display font-bold text-2xl tracking-tight",
                order.total === 0 ? "text-[#e879f9] italic" : "text-white"
              )}>
                {order.total === 0 ? "REWARD" : order.orderNumber}
              </span>
              <div className="flex flex-col gap-1">
                {getStatusBadge()}
                {order.orderType && (
                  <div className={cn(
                    "flex items-center gap-1 px-1.5 py-0.5 rounded text-[8px] font-black uppercase tracking-tighter border",
                    order.orderType === 'dine_in'
                      ? "bg-blue-500/10 border-blue-500/30 text-blue-400"
                      : "bg-orange-500/10 border-orange-500/30 text-orange-400"
                  )}>
                    {order.orderType === 'dine_in' ? <Utensils className="w-2.5 h-2.5" /> : <Package className="w-2.5 h-2.5" />}
                    {order.orderType === 'dine_in' ? 'Dine-In' : 'Takeaway'}
                  </div>
                )}
              </div>
            </div>
            <span className={cn(
              "text-sm font-medium truncate max-w-[140px]",
              order.total === 0 ? "text-[#d8b4fe]" : "text-gray-400"
            )}>
              {order.customerName}
            </span>
          </div>
          <div className="flex flex-col items-end gap-1">
            <span className={cn(
              "text-xs font-bold",
              isNew ? "text-[#ff4444]" : "text-gray-500"
            )}>
              {formatTimeAgo(order.createdAt)}
            </span>
            {order.total === 0 ? (
              <span className="bg-[#9333ea] text-white text-[10px] font-black italic px-2 py-1 rounded tracking-wide shadow-[0_0_10px_rgba(147,51,234,0.5)]">
                FREE CLAIM
              </span>
            ) : getPaymentBadge()}
          </div>
        </div>
      </div>

      {/* Items List */}
      <div className="p-4 flex-1">
        <div className="space-y-2 mb-4">
          {displayedItems.map((item) => (
            <div key={item.id} className="flex items-start gap-2 text-sm">
              <span className={cn(
                "font-bold min-w-[24px]",
                order.total === 0 ? "text-[#a855f7]" : (isNew ? "text-[#ff4444]" : "text-white")
              )}>
                {item.quantity}×
              </span>
              <span className={cn(
                "leading-tight",
                order.total === 0 ? "text-[#e9d5ff] font-bold italic" : "text-gray-300"
              )}>
                {item.name}
              </span>
            </div>
          ))}

          {remainingCount > 0 && (
            <p className="text-xs text-gray-500 font-medium pl-8 italic">
              +{remainingCount} more items...
            </p>
          )}
        </div>

        {/* Collapsible Note */}
        {order.note && (
          <div className="mb-4">
            <button
              onClick={() => setIsNoteExpanded(!isNoteExpanded)}
              className="flex items-center gap-1 text-xs text-[#eab308] hover:text-[#fbbf24] transition-colors font-medium mb-1 w-full"
            >
              {isNoteExpanded ? (
                <>
                  <ChevronUp className="w-3 h-3" /> Hide Note
                </>
              ) : (
                <>
                  <ChevronDown className="w-3 h-3" /> View Note
                </>
              )}
            </button>

            {isNoteExpanded && (
              <div className="bg-[#231f1f] rounded border border-[#332b2b] p-2 text-xs text-gray-300">
                {order.note}
              </div>
            )}
          </div>
        )}
      </div>

      {/* Actions Footer - Fixed at Bottom of content flow */}
      <div className="p-3 bg-[#1a1a1a] border-t border-[#2a2a2a] mt-auto">
        {isNew && (
          <Button
            onClick={() => setIsAcceptModalOpen(true)}
            className="w-full bg-[#ff4444] hover:bg-[#d63a3a] text-white font-bold h-10 text-sm rounded-lg shadow-lg active:scale-[0.98] transition-transform"
          >
            Accept Order
          </Button>
        )}

        {/* Prep Time Selection Modal */}
        <Dialog open={isAcceptModalOpen} onOpenChange={setIsAcceptModalOpen}>
          <DialogContent className="bg-[#1a1616] border-white/10 text-white rounded-[32px] p-8 max-w-sm">
            <div className="w-16 h-16 bg-[#ff4444]/10 rounded-full flex items-center justify-center mb-6 mx-auto border border-[#ff4444]/20">
              <Clock className="w-8 h-8 text-[#ff4444]" />
            </div>
            <h2 className="text-2xl font-display font-black italic uppercase text-center leading-none mb-2">Preparation Time</h2>
            <p className="text-gray-500 text-center text-[10px] font-bold uppercase tracking-widest mb-8">How long will this take to cook?</p>

            <div className="grid grid-cols-5 gap-2 mb-8">
              {prepTimeOptions.map(time => (
                <button
                  key={time}
                  onClick={() => handleAccept(time)}
                  className="h-12 bg-[#231f1f] hover:bg-[#ff4444] hover:text-white transition-all rounded-xl font-display font-black italic text-lg text-gray-400 flex items-center justify-center border border-white/5"
                >
                  {time}
                </button>
              ))}
            </div>

            <div className="p-4 bg-orange-500/5 border border-orange-500/10 rounded-2xl flex items-start gap-3">
              <AlertCircle className="w-4 h-4 text-orange-500 shrink-0 mt-0.5" />
              <p className="text-[10px] text-gray-500 font-medium leading-relaxed">
                The customer will see this timer. Setting a realistic time ensures a better membership experience.
              </p>
            </div>
          </DialogContent>
        </Dialog>

        {isPreparing && (
          <div className="flex gap-2">
            <Button
              variant="outline"
              className="flex-1 border-[#332b2b] bg-[#231f1f] text-gray-400 hover:text-white hover:bg-[#332b2b] h-10 text-sm font-medium"
            >
              More
            </Button>
            <Button
              onClick={() => onStatusChange(order.id, 'ready')}
              className="flex-[2] bg-[#332b2b] hover:bg-[#3d3333] text-white h-10 text-sm font-bold border border-[#444]"
            >
              Ready
            </Button>
          </div>
        )}

        {isReady && (
          <Button
            onClick={() => onStatusChange(order.id, 'completed')}
            className="w-full bg-[#1a4d2e] hover:bg-[#1a5d35] text-[#4ade80] border border-[#22c55e]/30 font-bold h-10 text-sm rounded-lg"
          >
            Confirmed Pickup
          </Button>
        )}
      </div>
    </div>
  );
};

export default OrderCard;
