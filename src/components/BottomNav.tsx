import { useNavigate, useLocation } from 'react-router-dom';
import { UtensilsCrossed, History, Flame, ShoppingBag } from 'lucide-react';
import { useCart } from '@/contexts/CartContext';
import { cn } from '@/lib/utils';

const BottomNav = () => {
    const navigate = useNavigate();
    const location = useLocation();
    const { totalItems } = useCart();

    const navItems = [
        {
            id: 'menu',
            label: 'Menu',
            icon: UtensilsCrossed,
            path: '/menu',
        },
        {
            id: 'cart',
            label: 'Cart',
            icon: ShoppingBag,
            path: '/cart',
            hasBadge: true
        },
        {
            id: 'orders',
            label: 'Orders',
            icon: History,
            path: '/orders',
        },
        {
            id: 'loyalty',
            label: 'Titanz',
            icon: Flame,
            path: '/loyalty',
        },
    ];

    const isActive = (path: string) => {
        return location.pathname === path;
    };

    // EXCEPTION: Admin pages & Welcome page do not need the customer bottom navigation.
    if (location.pathname.startsWith('/admin') || location.pathname === '/') {
        return null;
    }

    return (
        <nav className="fixed bottom-0 left-0 right-0 z-[60] bg-[#0a0a0a]/90 backdrop-blur-xl border-t border-white/5 pb-safe pt-2 rounded-t-[32px] shadow-[0_-20px_40px_rgba(0,0,0,0.4)]">
            <div className="container mx-auto px-4">
                <div className="flex items-center justify-around py-3">
                    {navItems.map((item) => {
                        const Icon = item.icon;
                        const active = isActive(item.path);

                        return (
                            <button
                                key={item.id}
                                onClick={() => navigate(item.path)}
                                className={cn(
                                    "relative flex flex-col items-center justify-center gap-1.5 px-2 py-1 transition-all duration-300 rounded-2xl",
                                    active ? "text-white" : "text-gray-500 hover:text-gray-300"
                                )}
                            >
                                {/* Active Indicator Glow */}
                                {active && (
                                    <div className="absolute inset-0 bg-white/5 rounded-2xl blur-sm -z-10" />
                                )}

                                {/* Icon */}
                                <div className="relative p-1">
                                    <Icon className={cn(
                                        "w-6 h-6 transition-all duration-300",
                                        active ? "text-[#ff4444] scale-110" : "scale-100"
                                    )} />

                                    {/* Cart Badge */}
                                    {item.hasBadge && totalItems > 0 && (
                                        <div className="absolute -top-1 -right-1 bg-[#ff4444] text-white text-[9px] font-black w-4 h-4 rounded-full flex items-center justify-center shadow-[0_0_10px_#ff4444] animate-pulse">
                                            {totalItems}
                                        </div>
                                    )}
                                </div>

                                {/* Label */}
                                <span className={cn(
                                    "text-[9px] font-black uppercase tracking-widest transition-all duration-300",
                                    active ? "text-white scale-105" : "text-gray-600 scale-100"
                                )}>
                                    {item.label}
                                </span>

                                {active && (
                                    <div className="w-1 h-1 bg-[#ff4444] rounded-full mt-1 shadow-[0_0_10px_#ff4444]" />
                                )}
                            </button>
                        );
                    })}
                </div>
            </div>
        </nav>
    );
};

export default BottomNav;

