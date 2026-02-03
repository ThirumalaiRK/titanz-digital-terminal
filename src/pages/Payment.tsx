import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { supabase } from '@/lib/supabase';
import { ArrowRight, Smartphone, QrCode, Wallet, ChevronUp, Receipt, Flame, CheckCircle2, X, Info, Copy } from 'lucide-react';
import { useCart } from '@/contexts/CartContext';
import { useLoyalty } from '@/hooks/useLoyalty';
import { Button } from '@/components/ui/button';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { toast } from 'sonner';
import { useFadeIn, useStaggerFadeIn, useScaleIn } from '@/hooks/useGsapAnimations';
import {
    Dialog,
    DialogContent,
    DialogTitle,
    DialogDescription,
} from "@/components/ui/dialog";
import { secureStorage } from '@/lib/encryption';

const Payment = () => {
    const navigate = useNavigate();
    const { items, totalPrice, clearCart } = useCart();
    const [paymentMethod, setPaymentMethod] = useState('upi');
    const [summaryExpanded, setSummaryExpanded] = useState(true);
    const [storeSettings, setStoreSettings] = useState({ upi_id: 'titanz@upi', store_name: 'Titanz' });
    const [showQRModal, setShowQRModal] = useState(false);
    const [isProcessing, setIsProcessing] = useState(false);
    const [pendingOrderNumber, setPendingOrderNumber] = useState<string | null>(null);
    useEffect(() => {
        // Only load from session if we are not resetting, but since user reported issues, start fresh safely
        const saved = sessionStorage.getItem('titanz_pending_order_id');
        if (saved) setPendingOrderNumber(saved);

        // Listen for reset events if we adding a mechanism later, 
        // effectively this state init is safe now combined with the cancel action.
    }, []);

    useEffect(() => {
        const fetchSettings = async () => {
            const { data } = await supabase
                .from('store_settings')
                .select('upi_id, store_name')
                .single();
            if (data) setStoreSettings(data);
        };
        fetchSettings();
    }, []);

    // GSAP Animation Refs
    const headerRef = useFadeIn(0.6, 0.1);
    const summaryRef = useScaleIn(0.6, 0.3);
    const paymentMethodsRef = useStaggerFadeIn(0.15, 0.5);
    const ctaRef = useFadeIn(0.6, 0.7);

    const { customer } = useLoyalty();

    const taxRate = 0;
    const tax = 0;
    const total = totalPrice;

    // UPI Link with Order ID in Transaction Note (tn)
    const upiLink = `upi://pay?pa=${storeSettings.upi_id}&pn=${encodeURIComponent(storeSettings.store_name)}&am=${total.toFixed(2)}&cu=INR${pendingOrderNumber ? `&tn=${encodeURIComponent('Titanz Order: ' + pendingOrderNumber)}` : ''}`;
    const qrImageUrl = `https://api.qrserver.com/v1/create-qr-code/?size=300x300&data=${encodeURIComponent(upiLink)}`;

    const handlePayViaApp = () => {
        const isMobile = /iPhone|iPad|iPod|Android/i.test(navigator.userAgent);

        if (!isMobile) {
            toast.warning("Mobile Device Required", {
                description: "Deep-linking to UPI apps requires a mobile device. Please scan the QR code instead."
            });
            return; // Prevent browser error on desktop
        }

        toast.info("Opening Payment App...");
        // Slight delay to allow toast to render
        setTimeout(() => {
            window.location.href = upiLink;
        }, 500);
    };

    const handleConfirmPayment = async () => {
        if (items.length === 0) {
            toast.error('Your cart is empty!');
            return;
        }

        if (paymentMethod === 'upi' || paymentMethod === 'qr') {
            if (!storeSettings.upi_id) {
                toast.error('UPI ID not configured by shop.');
                return;
            }

            try {
                setIsProcessing(true);

                // REUSE ID: Only fetch if we don't have one already
                let orderNumber = pendingOrderNumber;
                if (!orderNumber) {
                    // Force check session one last time before fetching new
                    const sessionSaved = sessionStorage.getItem('titanz_pending_order_id');
                    if (sessionSaved) {
                        orderNumber = sessionSaved;
                        setPendingOrderNumber(sessionSaved);
                    } else {
                        const { data: newOrderNumber, error: seqError } = await supabase.rpc('get_next_order_number');
                        if (seqError) throw seqError;
                        orderNumber = newOrderNumber;

                        // Save to State AND Session
                        setPendingOrderNumber(orderNumber);
                        sessionStorage.setItem('titanz_pending_order_id', orderNumber as string);
                    }
                }

                setShowQRModal(true);

                // Note: We intentionally do NOT auto-redirect here anymore.
                // The new unified modal gives the user the choice to 'Pay via App' or Scan.
            } catch (err) {
                toast.error('Failed to generate order sequence.');
            } finally {
                setIsProcessing(false);
            }
            return;
        }

        // Proceed directly for Cash
        await createOrder();
    };

    const createOrder = async () => {
        try {
            setIsProcessing(true);
            toast.loading('Finalizing your order...', { id: 'payment-loading' });

            // 1. Get order number (either from pending state or fetch new for Cash)
            let orderNumber = pendingOrderNumber;
            if (!orderNumber) {
                const { data, error: seqError } = await supabase.rpc('get_next_order_number');
                if (seqError) throw seqError;
                orderNumber = data;
                // Save it briefly in case of failure/retry
                setPendingOrderNumber(orderNumber);
                sessionStorage.setItem('titanz_pending_order_id', orderNumber as string);
            }

            // 2. Create the order record
            const { data: order, error: orderError } = await supabase
                .from('orders')
                .insert({
                    order_number: orderNumber,
                    customer_name: customer?.full_name || 'Guest Customer',
                    customer_id: customer?.id || null,
                    phone_number: customer?.phone_number || null,
                    status: 'new',
                    payment_status: paymentMethod === 'cash' ? 'unpaid' : 'pending',
                    total_amount: total,
                    order_type: sessionStorage.getItem('titanz_order_type') || 'dine_in',
                })
                .select()
                .single();

            if (orderError) throw orderError;

            // 3. Create order items
            const orderItemsData = items.map(item => ({
                order_id: order.id,
                menu_item_id: item.menu_item_id,
                item_name: item.name,
                quantity: item.quantity,
                unit_price: item.price,
                notes: item.customizations?.join(', ') || ''
            }));

            const { error: itemsError } = await supabase
                .from('order_items')
                .insert(orderItemsData);

            if (itemsError) throw itemsError;

            toast.success('Order placed successfully!', {
                id: 'payment-loading',
                description: `Order ${orderNumber} is being prepared.`,
            });

            // CLEAR SESSION: Order is done, release the ID from local tracking
            clearCart();
            setPendingOrderNumber(null);
            sessionStorage.removeItem('titanz_pending_order_id');
            setShowQRModal(false);

            // Save order ID to local storage for guest tracking (keep last 10)
            try {
                const existingGuestOrders = JSON.parse(secureStorage.getItem('titanz_guest_orders') || '[]');
                if (!existingGuestOrders.includes(order.id)) {
                    const updatedGuestOrders = [order.id, ...existingGuestOrders].slice(0, 10);
                    secureStorage.setItem('titanz_guest_orders', JSON.stringify(updatedGuestOrders));
                }
            } catch (e) {
                console.error('Failed to save guest order locally', e);
            }

            navigate(`/order-tracking?id=${order.order_number}`);
        } catch (error) {
            console.error('Order creation error:', error);
            toast.error((error as Error).message || 'Failed to place order. Please try again.', { id: 'payment-loading' });
        } finally {
            setIsProcessing(false);
        }
    };

    if (items.length === 0) {
        return (
            <div className="min-h-screen bg-[#0a0a0a] flex items-center justify-center px-4">
                <div className="text-center">
                    <div className="text-6xl mb-4">💳</div>
                    <h2 className="font-display font-bold text-2xl text-white mb-2">No items to pay for</h2>
                    <p className="text-gray-400 mb-6">Add items to your cart first!</p>
                    <Button
                        onClick={() => navigate('/menu')}
                        className="bg-[#ff4444] hover:bg-[#ff3333] text-white px-8 py-3 rounded-full"
                    >
                        Browse Menu
                    </Button>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-[#0a0a0a]">
            {/* Header */}
            <header ref={headerRef} className="sticky top-0 z-50 bg-[#0a0a0a]/95 backdrop-blur-md border-b border-[#1a1a1a] px-4 py-4">
                <div className="container mx-auto max-w-lg">
                    <div className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                            <img
                                src="/pwa-icon.png"
                                alt="TITANZ Logo"
                                className="w-10 h-10 object-contain"
                            />
                            <span className="font-display font-bold text-lg text-white">{storeSettings.store_name}</span>
                        </div>
                        <button
                            onClick={() => {
                                // AGGRESSIVE RESET: Wipe both session storage and local state
                                sessionStorage.removeItem('titanz_pending_order_id');
                                setPendingOrderNumber(null);
                                navigate(-1);
                            }}
                            className="text-sm text-gray-400 hover:text-white transition-colors px-4 py-2 bg-[#1a1a1a] rounded-lg"
                        >
                            Cancel
                        </button>
                    </div>
                </div>
            </header>

            <div className="container mx-auto px-4 max-w-lg pt-6 pb-64 landscape:pb-32">
                {/* Order Summary */}
                <div ref={summaryRef} className="bg-[#1a1a1a] rounded-2xl border border-[#2a2a2a] overflow-hidden mb-6">
                    <button
                        onClick={() => setSummaryExpanded(!summaryExpanded)}
                        className="w-full flex items-center justify-between p-4 hover:bg-[#1a1a1a]/80 transition-colors"
                    >
                        <div className="flex items-center gap-3">
                            <div className="w-10 h-10 bg-[#2a2a2a] rounded-lg flex items-center justify-center">
                                <Receipt className="w-5 h-5 text-gray-400" />
                            </div>
                            <span className="font-bold text-white">Order Summary</span>
                        </div>
                        <div className="flex items-center gap-3">
                            <span className="text-[#ff4444] font-bold">₹{total.toFixed(2)}</span>
                            <ChevronUp className={`w-4 h-4 text-gray-400 transition-transform ${summaryExpanded ? '' : 'rotate-180'}`} />
                        </div>
                    </button>

                    {summaryExpanded && (
                        <div className="border-t border-[#2a2a2a] p-4 space-y-3">
                            {items.map((item) => (
                                <div key={item.id} className="flex items-center justify-between text-sm">
                                    <div className="flex items-center gap-2">
                                        <span className="text-[#ff4444]">{item.quantity}x</span>
                                        <span className="text-white">{item.name}</span>
                                    </div>
                                    <span className="text-white font-medium">₹{(item.price * item.quantity).toFixed(2)}</span>
                                </div>
                            ))}
                            {/* Tax info removed */}
                        </div>
                    )}
                </div>

                {/* Payment Methods */}
                <div className="mb-6">
                    <h2 className="text-white font-bold text-lg mb-4 flex items-center gap-2">
                        <span className="w-1 h-5 bg-[#ff4444] rounded"></span>
                        Select Payment Method
                    </h2>

                    <RadioGroup value={paymentMethod} onValueChange={setPaymentMethod} className="space-y-3">
                        <div ref={paymentMethodsRef} className="space-y-3">
                            {/* Unified UPI Option */}
                            <label
                                className={`flex items-center justify-between p-4 rounded-2xl border-2 cursor-pointer transition-all ${paymentMethod === 'upi'
                                    ? 'border-[#ff4444] bg-[#ff4444]/5'
                                    : 'border-[#2a2a2a] bg-[#1a1a1a] hover:border-[#3a3a3a]'
                                    }`}
                            >
                                <div className="flex items-center gap-4">
                                    <div className={`w-12 h-12 rounded-lg flex items-center justify-center ${paymentMethod === 'upi' ? 'bg-[#ff4444]' : 'bg-[#2a2a2a]'
                                        }`}>
                                        <Smartphone className={`w-6 h-6 ${paymentMethod === 'upi' ? 'text-white' : 'text-[#ff4444]'}`} />
                                    </div>
                                    <div>
                                        <div className="font-bold text-white mb-1">UPI / Scan QR</div>
                                        <div className="text-xs text-gray-400">
                                            Pay via GPay, PhonePe, Paytm or Scanner
                                        </div>
                                    </div>
                                </div>
                                <RadioGroupItem value="upi" className={paymentMethod === 'upi' ? 'border-[#ff4444]' : 'border-gray-400'} />
                            </label>

                            {/* Cash */}
                            <label
                                className={`flex items-center justify-between p-4 rounded-2xl border-2 cursor-pointer transition-all ${paymentMethod === 'cash'
                                    ? 'border-[#ff4444] bg-[#ff4444]/5'
                                    : 'border-[#2a2a2a] bg-[#1a1a1a] hover:border-[#3a3a3a]'
                                    }`}
                            >
                                <div className="flex items-center gap-4">
                                    <div className={`w-12 h-12 rounded-lg flex items-center justify-center ${paymentMethod === 'cash' ? 'bg-[#ff4444]' : 'bg-[#2a2a2a]'
                                        }`}>
                                        <Wallet className={`w-6 h-6 ${paymentMethod === 'cash' ? 'text-white' : 'text-[#ff4444]'}`} />
                                    </div>
                                    <div>
                                        <div className="font-bold text-white mb-1">Cash</div>
                                        <div className="text-xs text-gray-400">Pay at the counter</div>
                                    </div>
                                </div>
                                <RadioGroupItem value="cash" className={paymentMethod === 'cash' ? 'border-[#ff4444]' : 'border-gray-400'} />
                            </label>
                        </div>
                    </RadioGroup>
                </div>
            </div>

            {/* Fixed Bottom - Total & Confirm */}
            <div className="fixed bottom-[70px] left-0 right-0 z-40 px-4 pb-2">
                <div ref={ctaRef} className="container mx-auto max-w-lg bg-[#181515]/90 backdrop-blur-xl border border-white/10 p-5 rounded-3xl shadow-[0_-10px_40px_rgba(0,0,0,0.5)]">
                    <div className="flex items-center justify-between mb-4">
                        <div>
                            <p className="text-xs text-gray-400 uppercase tracking-wider mb-1 font-medium">Total Payable</p>
                            <div className="flex items-baseline gap-2">
                                <p className="text-3xl font-display font-bold text-white">₹{total.toFixed(2)}</p>
                            </div>
                        </div>
                        <div className="text-right flex flex-col items-end">
                            <span className="bg-[#ff4444]/10 text-[#ff4444] text-xs font-bold px-3 py-1 rounded-full border border-[#ff4444]/20 mb-1">
                                {items.length} {items.length === 1 ? 'Item' : 'Items'}
                            </span>
                            <span className="text-xs text-gray-500">Net Payable</span>
                        </div>
                    </div>
                    <Button
                        onClick={handleConfirmPayment}
                        disabled={isProcessing}
                        className="w-full bg-[#ff4444] hover:bg-[#ff3333] text-white font-bold h-14 rounded-2xl text-lg flex items-center justify-center gap-2 transition-all hover:scale-[1.02] shadow-lg shadow-red-900/30 active:scale-[0.98] disabled:opacity-50 disabled:scale-100"
                    >
                        {isProcessing ? 'Processing Order...' : <>Confirm Payment <ArrowRight className="w-5 h-5" /></>}
                    </Button>
                </div>
            </div>

            {/* UPI QR Payment Modal */}
            <Dialog open={showQRModal} onOpenChange={setShowQRModal}>
                {/* 
                  ACCESSIBILITY FIX: 
                  Radix UI Dialog requires a Title and Description for screen readers.
                  We use the primitive components to satisfy the context requirement.
                */}
                <DialogContent className="bg-[#121212] border-white/5 text-white rounded-[32px] p-0 w-full max-w-sm overflow-hidden">
                    <DialogDescription className="sr-only">
                        Scan the QR code to complete your payment via UPI.
                    </DialogDescription>

                    {/* Compact Header */}
                    <div className="bg-[#ff4444] px-4 py-3 flex items-center justify-between">
                        <div className="flex items-center gap-2">
                            <QrCode className="w-5 h-5 text-white" />
                            {/* Use DialogTitle component with our styles */}
                            <DialogTitle className="font-display font-black italic uppercase text-sm">Scan & Pay</DialogTitle>
                        </div>
                        <button
                            onClick={() => setShowQRModal(false)}
                            className="text-white/70 hover:text-white transition-colors bg-white/10 rounded-full p-1"
                        >
                            <X className="w-4 h-4" />
                        </button>
                    </div>

                    <div className="p-4 space-y-4">
                        {/* Details Only (QR Removed for Counter Security) */}
                        <div className="w-full flex flex-col items-center justify-center space-y-4 text-center py-4">
                            <div>
                                <p className="text-xs text-gray-500 uppercase font-bold tracking-wider mb-1">Total Payable</p>
                                <p className="text-5xl font-display font-black text-[#ff4444] tracking-tighter">₹{total.toFixed(2)}</p>
                            </div>

                            <div className="w-full max-w-[200px] bg-[#1a1a1a] rounded-xl p-3 border border-white/5">
                                <p className="text-[10px] text-gray-500 uppercase font-bold tracking-wider mb-1">Paying To</p>
                                <p className="text-sm text-white font-mono font-bold break-all leading-tight">{storeSettings.upi_id}</p>
                            </div>

                            {pendingOrderNumber && (
                                <button
                                    onClick={() => {
                                        const noteText = `Titanz Order: ${pendingOrderNumber}`;
                                        navigator.clipboard.writeText(noteText);
                                        toast.success("Copied to clipboard!", {
                                            description: `"${noteText}" copied.`
                                        });
                                    }}
                                    className="w-full max-w-[200px] bg-[#ff4444]/10 border border-[#ff4444]/20 rounded-xl p-3 flex flex-col items-center gap-1 hover:bg-[#ff4444]/20 transition-colors group active:scale-95"
                                >
                                    <div className="flex items-center gap-1">
                                        <p className="text-[10px] text-[#ff4444] font-black tracking-widest uppercase">Add Note</p>
                                        <Copy className="w-3 h-3 text-[#ff4444] opacity-50 group-hover:opacity-100 transition-opacity" />
                                    </div>
                                    <p className="text-xl text-white font-black tracking-widest">{pendingOrderNumber}</p>
                                </button>
                            )}
                        </div>

                        {/* Instructions (Compact) */}
                        <div className="flex items-center gap-2 p-3 bg-blue-500/5 rounded-xl border border-blue-500/10">
                            <Info className="w-4 h-4 text-blue-400 shrink-0" />
                            <p className="text-[10px] text-blue-200/60 leading-tight">
                                Note: Order ID <b className="text-white">"TITANZ-{pendingOrderNumber}"</b> is included in the payment note for verification.
                            </p>
                        </div>

                        <div className="grid grid-cols-2 gap-3">
                            <Button
                                onClick={handlePayViaApp}
                                className="w-full bg-[#2a2a2a] hover:bg-[#3a3a3a] text-white font-bold h-12 rounded-xl flex items-center justify-center gap-2 border border-white/10"
                            >
                                <Smartphone className="w-4 h-4" />
                                Pay via App
                            </Button>

                            <Button
                                onClick={createOrder}
                                disabled={isProcessing}
                                className="w-full bg-white text-black hover:bg-[#ff4444] hover:text-white font-black h-12 rounded-xl flex items-center justify-center gap-2 transition-all uppercase italic font-display text-xs"
                            >
                                {isProcessing ? 'Verifying...' : <>I Have Paid <CheckCircle2 className="w-4 h-4" /></>}
                            </Button>
                        </div>
                    </div>
                </DialogContent>
            </Dialog>
        </div>
    );
};

export default Payment;
