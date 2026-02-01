
import React from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { Menu, ShoppingCart, User, ArrowLeft, ShieldCheck } from 'lucide-react';
import { useCart } from '@/contexts/CartContext';
import { cn } from '@/lib/utils';
import { secureStorage } from '@/lib/encryption';

interface CustomerHeaderProps {
    title?: string;
    showBack?: boolean;
    transparent?: boolean;
    extraActions?: React.ReactNode;
    children?: React.ReactNode;
}

const CustomerHeader: React.FC<CustomerHeaderProps> = ({
    title = "TITANZ",
    showBack = false,
    transparent = false,
    extraActions,
    children
}) => {
    const navigate = useNavigate();
    const location = useLocation();
    const { items } = useCart();

    const customerPhone = secureStorage.getItem('titanz_customer_phone');
    const isHome = location.pathname === '/home';

    return (
        <header className={cn(
            "sticky top-0 z-50 px-6 py-4 landscape:py-2 transition-all duration-300",
            transparent ? "bg-transparent" : "bg-[#0a0a0a]/95 backdrop-blur-md border-b border-white/5 shadow-2xl"
        )}>
            <div className="container mx-auto flex items-center justify-between max-w-lg">
                {/* Left: Back or Logo */}
                <div className="flex items-center gap-3">
                    {showBack ? (
                        <button
                            onClick={() => navigate(-1)}
                            className="w-10 h-10 flex items-center justify-center hover:bg-white/5 rounded-xl transition-all active:scale-90"
                        >
                            <ArrowLeft className="w-5 h-5 text-white" />
                        </button>
                    ) : (
                        <div className="flex items-center gap-2 group cursor-pointer" onClick={() => navigate('/home')}>
                            <img src="/pwa-icon.png" alt="Titanz" className="w-8 h-8 object-contain drop-shadow-[0_0_8px_rgba(255,68,68,0.4)] group-hover:scale-110 transition-transform" />
                            <span className="font-display font-black text-xl text-white italic tracking-tighter">
                                {title}
                            </span>
                        </div>
                    )}
                </div>

                {/* Right: Cart & Profile */}
                <div className="flex items-center gap-2">
                    {extraActions}
                    {/* Cart with Indicator */}
                    <button
                        onClick={() => navigate('/cart')}
                        className="relative w-11 h-11 flex items-center justify-center bg-white/5 hover:bg-white/10 rounded-2xl border border-white/5 transition-all group"
                    >
                        <ShoppingCart className="w-5 h-5 text-white group-hover:text-[#ff4444] transition-colors" />
                        {items.length > 0 && (
                            <span className="absolute -top-1 -right-1 bg-[#ff4444] text-white text-[10px] font-black w-5 h-5 rounded-lg flex items-center justify-center border-2 border-[#0a0a0a] animate-in zoom-in">
                                {items.length}
                            </span>
                        )}
                    </button>

                    {/* Masked Phone / Login Badge */}
                    <button
                        onClick={() => navigate(customerPhone ? '/orders' : '/checkout')}
                        className={cn(
                            "flex items-center gap-2 px-3 py-2 rounded-2xl border transition-all",
                            customerPhone
                                ? "bg-green-500/10 border-green-500/20 text-green-500"
                                : "bg-white/5 border-white/5 text-gray-400"
                        )}
                    >
                        <div className="relative">
                            <User className="w-4 h-4" />
                            {customerPhone && <ShieldCheck className="absolute -bottom-1 -right-1 w-2.5 h-2.5 text-green-400 fill-green-950" />}
                        </div>
                        {customerPhone && (
                            <span className="text-[10px] font-black tracking-widest hidden sm:inline">
                                {customerPhone.slice(-4).padStart(customerPhone.length, '*')}
                            </span>
                        )}
                    </button>
                </div>
            </div>
            {children}
        </header>
    );
};

export default CustomerHeader;
