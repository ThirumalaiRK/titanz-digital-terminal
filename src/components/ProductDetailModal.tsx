
import { useState, useEffect } from 'react';
import { Minus, Plus, X, Flame } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Drawer, DrawerContent, DrawerClose, DrawerTitle, DrawerDescription } from '@/components/ui/drawer';
import { cn } from '@/lib/utils';
import { MenuItem } from '@/data/menuData';
import gsap from 'gsap';

export interface Addon {
    id: string;
    name: string;
    price: number;
}

const AVAILABLE_ADDONS: Addon[] = [
    { id: 'cheese', name: 'Extra Cheese', price: 1.00 },
    { id: 'spice', name: 'Extra Spice', price: 0 },
    { id: 'garlic_mayo', name: 'Garlic Mayo Dip', price: 0.50 },
];

interface ProductDetailModalProps {
    isOpen: boolean;
    onClose: () => void;
    product: MenuItem | null;
    onAddToCart: (item: MenuItem, quantity: number, addons: Addon[], selectedVariant: { name: string; price: number } | null, totalPrice: number) => void;
}

const ProductDetailModal = ({ isOpen, onClose, product, onAddToCart }: ProductDetailModalProps) => {
    const [quantity, setQuantity] = useState(1);
    const [selectedAddons, setSelectedAddons] = useState<string[]>([]);
    const [selectedVariant, setSelectedVariant] = useState<{ name: string; price: number } | null>(null);

    useEffect(() => {
        if (isOpen && product) {
            setQuantity(1);
            setSelectedAddons([]);
            if (product.variants && product.variants.length > 0) {
                setSelectedVariant(product.variants[0]);
            } else {
                setSelectedVariant(null);
            }

            // GSAP Animation for the button
            gsap.fromTo(".add-to-order-btn",
                { y: 50, opacity: 0 },
                { y: 0, opacity: 1, duration: 0.5, delay: 0.2, ease: "power3.out" }
            );
        }
    }, [isOpen, product]);

    if (!product) return null;

    // Calculate Price
    const basePrice = selectedVariant ? selectedVariant.price : product.price;

    const addonsPrice = selectedAddons.reduce((total, addonId) => {
        const addon = AVAILABLE_ADDONS.find(a => a.id === addonId);
        return total + (addon?.price || 0);
    }, 0);

    const singleItemPrice = basePrice + addonsPrice;
    const totalPrice = singleItemPrice * quantity;

    const toggleAddon = (addonId: string) => {
        setSelectedAddons(prev =>
            prev.includes(addonId)
                ? prev.filter(id => id !== addonId)
                : [...prev, addonId]
        );
    };

    const handleAdd = () => {
        const addons = AVAILABLE_ADDONS.filter(a => selectedAddons.includes(a.id));
        onAddToCart(product, quantity, addons, selectedVariant, totalPrice);
        onClose();
    };

    return (
        <Drawer open={isOpen} onOpenChange={(open) => !open && onClose()}>
            <DrawerContent className="bg-[#0a0a0a] border-none text-white p-0 rounded-t-[32px] overflow-hidden outline-none">
                <div className="mx-auto w-full max-w-md h-[90vh] flex flex-col relative">
                    <DrawerTitle className="sr-only">{product.name}</DrawerTitle>
                    <DrawerDescription className="sr-only">Customize {product.name}</DrawerDescription>

                    {/* Scrollable Area */}
                    <div className="flex-1 overflow-y-auto scrollbar-hide pb-32">
                        {/* Image */}
                        <div className="relative h-64 w-full flex-shrink-0">
                            <div className="absolute inset-0 bg-gradient-to-t from-[#0a0a0a] via-transparent to-transparent z-10" />
                            {product.image ? (
                                <img
                                    src={product.image}
                                    alt={product.name}
                                    className="w-full h-full object-cover"
                                />
                            ) : (
                                <div className="w-full h-full bg-[#1a1a1a] flex items-center justify-center text-4xl">🍗</div>
                            )}
                            <DrawerClose className="absolute top-4 right-4 z-20 bg-black/40 hover:bg-black/60 p-2 rounded-full transition-colors text-white backdrop-blur-md">
                                <X className="w-5 h-5" />
                            </DrawerClose>
                        </div>

                        {/* Content */}
                        <div className="px-6 -mt-6 relative z-20">
                            <div className="flex items-start justify-between mb-2">
                                <h2 className="font-display font-black text-2xl md:text-3xl text-white tracking-tight uppercase italic italic">
                                    {product.name}
                                </h2>
                                <div className="flex flex-col items-end">
                                    <span className="text-[#ff4444] font-black text-2xl">
                                        ₹{basePrice.toFixed(2)}
                                    </span>
                                    {product.badge && (
                                        <span className="text-[10px] bg-[#ff4444]/10 text-[#ff4444] border border-[#ff4444]/20 px-2 py-0.5 rounded-full font-black uppercase tracking-widest mt-1">
                                            {product.badge}
                                        </span>
                                    )}
                                </div>
                            </div>

                            {/* Description */}
                            <p className="text-gray-500 text-xs leading-relaxed mb-8 border-b border-white/5 pb-6">
                                {product.description || "Freshly prepared with our signature recipe."}
                            </p>

                            {/* Options */}
                            {product.variants && product.variants.length > 0 && (
                                <div className="mb-8">
                                    <h3 className="font-black text-white text-[10px] uppercase tracking-[0.2em] mb-4 flex items-center gap-2">
                                        <div className="w-1.5 h-1.5 bg-[#ff4444] rounded-full" />
                                        Select Serving Size
                                    </h3>
                                    <div className="grid grid-cols-2 gap-3">
                                        {product.variants.map((variant, idx) => {
                                            const isSelected = selectedVariant && selectedVariant.name === variant.name;
                                            return (
                                                <button
                                                    key={idx}
                                                    onClick={() => setSelectedVariant(variant)}
                                                    className={cn(
                                                        "px-4 py-4 rounded-2xl text-xs font-black uppercase tracking-wider border-2 transition-all active:scale-[0.98]",
                                                        isSelected
                                                            ? "bg-[#ff4444] border-[#ff4444] text-white shadow-lg shadow-red-900/30"
                                                            : "bg-[#141212] border-white/5 text-gray-500 hover:border-[#ff4444]/40"
                                                    )}
                                                >
                                                    {variant.name} • ₹{variant.price}
                                                </button>
                                            );
                                        })}
                                    </div>
                                </div>
                            )}

                            {/* Quantity Selector */}
                            <div className="mb-8">
                                <h3 className="font-black text-white text-[10px] uppercase tracking-[0.2em] mb-4 flex items-center gap-2">
                                    <div className="w-1.5 h-1.5 bg-[#ff4444] rounded-full" />
                                    Configure Quantity
                                </h3>
                                <div className="bg-[#141212] rounded-2xl p-4 flex items-center justify-between border border-white/5 shadow-inner">
                                    <span className="font-black text-[10px] text-gray-400 uppercase tracking-widest">Order Amount</span>
                                    <div className="flex items-center gap-6">
                                        <button
                                            onClick={() => setQuantity(q => Math.max(1, q - 1))}
                                            className="w-10 h-10 rounded-xl bg-white/5 hover:bg-white/10 flex items-center justify-center text-white transition-all active:scale-90"
                                            disabled={quantity <= 1}
                                        >
                                            <Minus className="w-5 h-5" />
                                        </button>
                                        <span className="font-display font-black text-2xl w-6 text-center italic">{quantity}</span>
                                        <button
                                            onClick={() => setQuantity(q => q + 1)}
                                            className="w-10 h-10 rounded-xl bg-[#ff4444] hover:bg-[#ff3333] flex items-center justify-center text-white transition-all shadow-lg active:scale-90"
                                        >
                                            <Plus className="w-5 h-5" />
                                        </button>
                                    </div>
                                </div>
                            </div>

                            {/* Customize */}
                            <div>
                                <h3 className="font-black text-white text-[10px] uppercase tracking-[0.2em] mb-4 flex items-center gap-2">
                                    <div className="w-1.5 h-1.5 bg-[#ff4444] rounded-full" />
                                    Personalize Your Item
                                </h3>
                                <div className="space-y-2">
                                    {AVAILABLE_ADDONS.map((addon) => {
                                        const isSelected = selectedAddons.includes(addon.id);
                                        return (
                                            <button
                                                key={addon.id}
                                                onClick={() => toggleAddon(addon.id)}
                                                className={cn(
                                                    "w-full flex items-center justify-between p-4 rounded-2xl border transition-all duration-300 group active:scale-[0.99]",
                                                    isSelected ? "bg-[#ff4444]/10 border-[#ff4444]/30" : "bg-[#141212] border-white/5 hover:bg-white/5"
                                                )}
                                            >
                                                <div className="flex items-center gap-4">
                                                    <div className={cn(
                                                        "w-6 h-6 rounded-lg border-2 flex items-center justify-center transition-all",
                                                        isSelected ? "bg-[#ff4444] border-[#ff4444]" : "border-white/10"
                                                    )}>
                                                        {isSelected && <svg viewBox="0 0 24 24" fill="none" className="w-4 h-4 text-white stroke-[4]" stroke="currentColor"><path d="M20 6L9 17l-5-5" strokeLinecap="round" strokeLinejoin="round" /></svg>}
                                                    </div>
                                                    <span className={cn("text-xs font-black uppercase tracking-widest transition-colors", isSelected ? "text-white" : "text-gray-500")}>
                                                        {addon.name}
                                                    </span>
                                                </div>
                                                <span className={cn("text-[10px] font-black italic", isSelected ? "text-[#ff4444]" : "text-gray-600")}>
                                                    {addon.price === 0 ? 'FREE' : `+₹${addon.price.toFixed(2)}`}
                                                </span>
                                            </button>
                                        );
                                    })}
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Fixed Footer with premium blur */}
                    <div className="absolute bottom-0 left-0 right-0 p-6 bg-gradient-to-t from-[#0a0a0a] via-[#0a0a0a]/95 to-transparent backdrop-blur-md z-50 pt-10">
                        <Button
                            onClick={handleAdd}
                            disabled={product?.isAvailable === false}
                            className={cn(
                                "add-to-order-btn w-full font-black h-16 rounded-2xl text-lg flex items-center justify-between px-8 shadow-2xl transition-all active:scale-[0.98]",
                                product?.isAvailable === false
                                    ? "bg-gray-800 text-gray-500 border-gray-700 cursor-not-allowed"
                                    : "bg-[#ff4444] hover:bg-[#ff3333] text-white shadow-red-900/40"
                            )}
                        >
                            <div className="flex flex-col items-start gap-0.5">
                                <span className="uppercase italic tracking-tighter leading-none">
                                    {product?.isAvailable === false ? 'Out of Stock' : 'Add to Order'}
                                </span>
                                {product?.isAvailable !== false && (
                                    <span className="text-[10px] opacity-70 font-bold uppercase tracking-widest">{quantity} {quantity === 1 ? 'Item' : 'Items'} Selected</span>
                                )}
                            </div>
                            {product?.isAvailable !== false && (
                                <div className="flex items-center gap-2">
                                    <span className="w-px h-8 bg-white/20 mx-2" />
                                    <span className="font-display text-2xl italic tracking-tighter">₹{totalPrice.toFixed(2)}</span>
                                </div>
                            )}
                        </Button>
                    </div>

                </div>
            </DrawerContent>
        </Drawer>
    );
};

export default ProductDetailModal;
