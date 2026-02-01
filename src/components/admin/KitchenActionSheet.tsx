import {
    Sheet,
    SheetContent,
    SheetHeader,
    SheetTitle,
    SheetDescription,
} from "@/components/ui/sheet";
import { Order } from "@/data/vendorData";
import { Button } from "@/components/ui/button";
import { Timer, AlertTriangle, FastForward, CheckCircle2, X } from "lucide-react";
import { toast } from "sonner";
import { formatOrderNumber } from "@/lib/utils";

interface KitchenActionSheetProps {
    order: Order | null;
    open: boolean;
    onOpenChange: (open: boolean) => void;
    onStatusChange: (id: string, status: string, prepTime?: number) => void;
}

export const KitchenActionSheet = ({ order, open, onOpenChange, onStatusChange }: KitchenActionSheetProps) => {
    if (!order) return null;

    const handleQuickAdjust = (minutes: number) => {
        // In a real system, this would update the specific order's ETA buffer in Supabase
        toast.success(`Order ${formatOrderNumber(order.orderNumber)} Adjusted`, {
            description: `${minutes > 0 ? '+' : ''}${minutes} minutes applied instantly.`
        });
        onOpenChange(false);
    };

    const markHighPriority = () => {
        toast.info("Priority Escalated", {
            description: `Order ${formatOrderNumber(order.orderNumber)} moved to the front of the queue.`
        });
        onOpenChange(false);
    };

    return (
        <Sheet open={open} onOpenChange={onOpenChange}>
            <SheetContent side="bottom" className="bg-[#1a1616] border-[#2a2a2a] rounded-t-[40px] px-8 pb-12 outline-none">
                <SheetHeader className="mt-4 mb-10">
                    <div className="flex items-center justify-between">
                        <div className="flex items-center gap-4">
                            <div className="w-16 h-16 bg-[#ff4444]/10 rounded-[24px] flex items-center justify-center border border-[#ff4444]/20 p-2">
                                <span className="text-xl font-black text-white italic underline underline-offset-8 break-all leading-tight">{formatOrderNumber(order.orderNumber)}</span>
                            </div>
                            <div>
                                <SheetTitle className="text-2xl font-display font-black italic uppercase text-white tracking-tight">Adjust Decision</SheetTitle>
                                <SheetDescription className="text-gray-500 font-bold uppercase tracking-widest text-xs">Human Override Sequence</SheetDescription>
                            </div>
                        </div>
                    </div>
                </SheetHeader>

                <div className="grid grid-cols-2 gap-4">
                    <Button
                        onClick={() => handleQuickAdjust(5)}
                        className="h-24 bg-[#2a2a2a] border border-white/5 rounded-[32px] flex flex-col gap-2 hover:bg-[#333] transition-all"
                    >
                        <Timer className="w-6 h-6 text-orange-500" />
                        <span className="text-lg font-black italic uppercase">+ 5 MIN</span>
                    </Button>
                    <Button
                        onClick={() => handleQuickAdjust(-2)}
                        className="h-24 bg-[#2a2a2a] border border-white/5 rounded-[32px] flex flex-col gap-2 hover:bg-[#333] transition-all"
                    >
                        <FastForward className="w-6 h-6 text-green-500" />
                        <span className="text-lg font-black italic uppercase">- 2 MIN</span>
                    </Button>
                </div>

                <div className="mt-4 space-y-4">
                    <Button
                        onClick={markHighPriority}
                        className="w-full h-16 bg-[#ff4444] hover:bg-red-600 rounded-[24px] flex items-center justify-center gap-4 group"
                    >
                        <AlertTriangle className="w-6 h-6 text-white group-hover:scale-110 transition-transform" />
                        <span className="text-xl font-black italic uppercase tracking-widest">Mark High Priority</span>
                    </Button>

                    <Button
                        variant="ghost"
                        onClick={() => onStatusChange(order.id, 'ready')}
                        className="w-full h-16 bg-green-500/10 hover:bg-green-500/20 text-green-500 rounded-[24px] flex items-center justify-center gap-4 group border border-green-500/20"
                    >
                        <CheckCircle2 className="w-6 h-6" />
                        <span className="text-xl font-black italic uppercase tracking-widest leading-none">Force Mark Ready</span>
                    </Button>
                </div>

                <p className="text-center text-[10px] text-gray-700 font-bold uppercase tracking-[0.3em] mt-8">
                    Kitchen Intelligence System • v2.0
                </p>
            </SheetContent>
        </Sheet>
    );
};
