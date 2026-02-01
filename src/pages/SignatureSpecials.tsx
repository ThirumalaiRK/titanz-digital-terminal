import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Flame, ShoppingCart, Plus } from 'lucide-react';
import { useCart } from '@/contexts/CartContext';
import { Button } from '@/components/ui/button';
import { toast } from 'sonner';
import { useFadeIn, useStaggerFadeIn, useScaleIn } from '@/hooks/useGsapAnimations';
import CustomerHeader from '@/components/CustomerHeader';

const SignatureSpecials = () => {
    const navigate = useNavigate();
    const { addItem, totalItems } = useCart();
    const [activeFilter, setActiveFilter] = useState('all');

    // GSAP Animation Refs
    const heroRef = useScaleIn(1.2, 0.2);
    const filterRef = useFadeIn(0.6, 0.4);
    const featuredRef = useScaleIn(1, 0.5);
    const gridRef = useStaggerFadeIn(0.15, 0.6);

    const filters = [
        { id: 'all', name: 'All Items', icon: '🔥' },
        { id: 'spicy', name: 'Spicy', icon: '🌶️' },
        { id: 'hot', name: 'Hot', icon: '🔥' },
        { id: 'legendary', name: 'Legendary', icon: '⭐' },
    ];

    const featuredItem = {
        id: 'colossus-tower',
        name: 'The Colossus Tower',
        tagline: 'TITAN CHALLENGE COMBO',
        description: 'A legendary tower challenge. Two massive fried chicken towers, great stacked 4-layer spicy pure awesome reign. Finish it once and claim glory.',
        price: 24.99,
        badge: 'LEGENDARY SERIES',
        image: '/placeholder.svg?height=400&width=600',
    };

    const specialItems = [
        {
            id: 'titan-burger',
            name: 'The Titan Burger',
            description: 'Crispy fried Titan-style chicken, spicy mayo, pickles. An American classic done right.',
            price: 14.99,
            badge: 'Hot',
            badgeColor: 'bg-[#ff4444]',
            image: '/placeholder.svg?height=300&width=400',
            category: 'hot',
        },
        {
            id: 'inferno-wings',
            name: 'Inferno Wings',
            description: 'Hand-tossed wings basted with signature red-hot sauce. Unforgiving heat.',
            price: 12.50,
            badge: 'BEST SELLER',
            badgeColor: 'bg-[#ff9500]',
            image: '/placeholder.svg?height=300&width=400',
            category: 'spicy',
        },
        {
            id: 'loaded-magma-fries',
            name: 'Loaded Magma Fries',
            description: 'Crispy fries topped with Titanz sauce, drizzled cheddar, and crispy mayonnaise.',
            price: 9.99,
            badge: 'Hot',
            badgeColor: 'bg-[#ff4444]',
            image: '/placeholder.svg?height=300&width=400',
            category: 'hot',
        },
        {
            id: 'lava-tenders',
            name: 'Lava Tenders',
            description: 'Fire-marinated tenders with extreme inferno rub and blazing hot sauce.',
            price: 11.50,
            badge: null,
            badgeColor: '',
            image: '/placeholder.svg?height=300&width=400',
            category: 'spicy',
        },
    ];

    const filteredItems = activeFilter === 'all'
        ? specialItems
        : specialItems.filter(item => item.category === activeFilter);

    const handleAddToCart = (item: typeof specialItems[0]) => {
        addItem({
            id: item.id,
            menu_item_id: item.id,
            name: item.name,
            price: item.price,
            image: item.image,
        });
        toast.success(`${item.name} added to cart!`, {
            description: 'Your order is heating up 🔥',
        });
    };

    return (
        <div className="min-h-screen bg-[#0a0a0a] pb-32">
            <CustomerHeader title="Signatures" showBack />

            {/* Hero Section */}
            <section className="relative overflow-hidden bg-gradient-to-b from-[#1a1a1a] via-[#0a0a0a] to-[#0a0a0a] py-16 px-4">
                {/* Smoky Background Effect */}
                <div className="absolute inset-0 opacity-30">
                    <div className="absolute top-0 left-1/4 w-96 h-96 bg-[#ff4444] rounded-full blur-[150px] animate-pulse"></div>
                    <div className="absolute bottom-0 right-1/4 w-96 h-96 bg-[#ff9500] rounded-full blur-[150px] animate-pulse" style={{ animationDelay: '1s' }}></div>
                </div>

                <div ref={heroRef} className="container mx-auto text-center relative z-10">
                    <div className="inline-flex items-center gap-2 bg-[#ff4444]/10 border border-[#ff4444] rounded-full px-4 py-2 mb-6">
                        <Flame className="w-4 h-4 text-[#ff4444]" />
                        <span className="text-xs font-bold text-[#ff4444] uppercase tracking-wider">Limited Time Only</span>
                    </div>
                    <h1 className="font-display font-black text-5xl md:text-7xl leading-[0.9] mb-4 uppercase italic">
                        <span className="text-white drop-shadow-2xl">TITANZ SIGNATURE</span>
                        <br />
                        <span className="text-[#ff4444] drop-shadow-[0_0_20px_rgba(255,68,68,0.4)]">SPECIALS</span>
                    </h1>
                    <p className="text-gray-500 text-lg mb-8 max-w-2xl mx-auto italic font-medium uppercase tracking-[0.2em]">
                        "Feel the Burn. Love the Bite."
                    </p>
                </div>
            </section>

            {/* Filter Pills */}
            <section ref={filterRef} className="sticky top-[73px] z-40 bg-[#0a0a0a]/90 backdrop-blur-xl border-b border-white/5 py-4">
                <div className="container mx-auto px-4">
                    <div className="flex justify-center gap-2 overflow-x-auto no-scrollbar pb-1">
                        {filters.map((filter) => (
                            <button
                                key={filter.id}
                                onClick={() => setActiveFilter(filter.id)}
                                className={`flex items-center gap-2 px-5 py-2.5 rounded-full font-black uppercase tracking-widest text-[10px] sm:text-xs transition-all whitespace-nowrap ${activeFilter === filter.id
                                    ? 'bg-[#ff4444] text-white shadow-xl shadow-[#ff4444]/40 scale-105'
                                    : 'bg-white/5 text-gray-500 border border-white/5 hover:border-[#ff4444]/30'
                                    }`}
                            >
                                <span>{filter.icon}</span>
                                <span>{filter.name}</span>
                            </button>
                        ))}
                    </div>
                </div>
            </section>

            {/* Featured Item - The Colossus Tower */}
            <section className="py-12 px-4 text-center sm:text-left">
                <div className="container mx-auto">
                    <div ref={featuredRef} className="relative bg-[#111111] rounded-[40px] overflow-hidden border border-white/5 group shadow-2xl">
                        <div className="absolute inset-0 bg-gradient-to-br from-[#ff4444]/5 to-transparent opacity-50 group-hover:opacity-100 transition-opacity duration-700"></div>

                        <div className="grid md:grid-cols-2 gap-8 items-center p-8 md:p-14 relative z-10">
                            {/* Image Wrapper */}
                            <div className="relative">
                                <div className="absolute -top-4 -left-4 z-10 bg-[#ffcc00] text-black font-black text-[10px] uppercase px-4 py-2 rounded-xl rotate-[-10deg] shadow-xl">
                                    {featuredItem.badge}
                                </div>
                                <div className="relative aspect-square bg-[#0a0a0a] rounded-3xl overflow-hidden border border-white/5 shadow-2xl">
                                    <div className="w-full h-full flex items-center justify-center text-8xl md:text-9xl group-hover:scale-110 transition-transform duration-700">
                                        🍔
                                    </div>
                                    <div className="absolute inset-0 bg-gradient-to-t from-black/80 to-transparent"></div>
                                </div>
                            </div>

                            {/* Content Wrapper */}
                            <div className="space-y-6">
                                <div className="inline-flex items-center gap-2 bg-[#ff4444]/20 rounded-full px-4 py-1">
                                    <span className="text-[10px] font-black text-[#ff4444] uppercase tracking-widest leading-none">{featuredItem.tagline}</span>
                                </div>
                                <h2 className="font-display font-black text-4xl md:text-5xl text-white italic uppercase tracking-tighter leading-[0.9]">
                                    {featuredItem.name}
                                </h2>
                                <p className="text-gray-500 text-sm md:text-base leading-relaxed font-medium">
                                    {featuredItem.description}
                                </p>
                                <div className="flex flex-col sm:flex-row items-center gap-6 pt-4">
                                    <span className="text-[#ff9500] font-black text-5xl italic drop-shadow-[0_0_15px_rgba(255,149,0,0.3)]">${featuredItem.price}</span>
                                    <Button
                                        onClick={() => handleAddToCart(featuredItem as any)}
                                        className="w-full sm:w-auto px-10 h-14 bg-[#ff4444] hover:bg-[#ff3333] text-white font-black italic uppercase tracking-widest rounded-2xl shadow-xl shadow-red-900/40 transition-all hover:scale-[1.05] active:scale-95"
                                    >
                                        ADD TO FEAST
                                    </Button>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            {/* Signature Items Grid */}
            <section className="py-12 px-4 shadow-inner">
                <div className="container mx-auto">
                    <div ref={gridRef} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                        {filteredItems.map((item) => (
                            <div
                                key={item.id}
                                className="group bg-[#151515] rounded-[32px] overflow-hidden border border-white/5 hover:border-[#ff4444]/40 transition-all duration-500 shadow-xl flex flex-col"
                            >
                                {/* Header-like Image */}
                                <div className="aspect-[1.2/1] bg-[#0a0a0a] flex items-center justify-center text-6xl relative overflow-hidden shrink-0">
                                    <div className="absolute inset-0 bg-gradient-to-br from-[#ff4444]/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
                                    <div className="group-hover:scale-125 transition-transform duration-700">
                                        🍗
                                    </div>
                                    {item.badge && (
                                        <div className={`absolute top-4 left-4 z-10 ${item.badgeColor} text-white text-[9px] font-black uppercase px-3 py-1 rounded-lg`}>
                                            {item.badge}
                                        </div>
                                    )}
                                </div>

                                {/* Content */}
                                <div className="p-6 flex flex-col flex-1 justify-between bg-gradient-to-b from-[#151515] to-[#0f0f0f]">
                                    <div>
                                        <h3 className="font-display font-black text-lg text-white italic uppercase tracking-tighter mb-2">{item.name}</h3>
                                        <p className="text-[11px] text-gray-500 mb-6 font-medium leading-relaxed italic">{item.description}</p>
                                    </div>
                                    <div className="flex items-center justify-between mt-auto">
                                        <span className="text-white font-black text-xl italic">${item.price}</span>
                                        <button
                                            onClick={() => handleAddToCart(item)}
                                            className="w-11 h-11 rounded-2xl bg-[#ff4444] hover:bg-[#ff3333] flex items-center justify-center transition-all hover:scale-110 shadow-lg shadow-red-900/30 active:scale-90"
                                        >
                                            <Plus className="w-5 h-5 text-white stroke-[3px]" />
                                        </button>
                                    </div>
                                </div>
                            </div>
                        ))}

                        {/* Special Custom "Coming Soon" card */}
                        <div className="bg-[#111111]/50 rounded-[32px] border border-dashed border-white/10 flex flex-col items-center justify-center p-8 aspect-[1.2/1] sm:aspect-auto">
                            <div className="w-12 h-12 rounded-full bg-white/5 flex items-center justify-center mb-4">
                                <Flame className="w-6 h-6 text-gray-700" />
                            </div>
                            <h3 className="text-xs font-black uppercase tracking-widest text-gray-600">Legendary Drops</h3>
                            <p className="text-[10px] text-gray-700 font-bold mt-1">COMING SOON</p>
                        </div>
                    </div>
                </div>
            </section>
        </div>
    );
};

export default SignatureSpecials;
