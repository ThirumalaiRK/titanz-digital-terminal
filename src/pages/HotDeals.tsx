import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, ShoppingCart, Flame, Minus, Plus } from 'lucide-react';
import { useCart } from '@/contexts/CartContext';
import { Button } from '@/components/ui/button';
import { toast } from 'sonner';
import { useFadeIn, useStaggerFadeIn, useScaleIn } from '@/hooks/useGsapAnimations';
import CustomerHeader from '@/components/CustomerHeader';
import { Link } from 'react-router-dom';

const HotDeals = () => {
    const navigate = useNavigate();
    const { addItem, totalItems } = useCart();
    const [quantities, setQuantities] = useState<Record<string, number>>({});

    // GSAP Animation Refs
    const heroRef = useScaleIn(1, 0.2);
    const categoryRef = useFadeIn(0.6, 0.4);
    const dealsGridRef = useStaggerFadeIn(0.1, 0.5);

    const [activeCategory, setActiveCategory] = useState('all');

    const categories = [
        { id: 'all', name: 'ALL DEALS' },
        { id: 'buckets', name: 'BUCKETS' },
        { id: 'sandwiches', name: 'SANDWICHES' },
        { id: 'sides', name: 'SIDES' },
    ];

    const deals = [
        {
            id: 'titan-bucket',
            name: 'THE TITAN BUCKET',
            description: '12 pcs Original Recipe + 2 Large Fries + 2 Biscuits. The ultimate feast for champions.',
            price: 24.99,
            badge: 'BEST SELLER',
            badgeColor: 'bg-[#ff4444]',
            image: '/placeholder.svg?height=300&width=400',
            category: 'buckets',
        },
        {
            id: 'inferno-sandwich',
            name: 'INFERNO SANDWICH',
            description: 'Spicy Chicken Sandwich with Hot Sauce + Soda + Cajun Fries. Feel the heat.',
            price: 12.99,
            badge: 'SPICY',
            badgeColor: 'bg-[#ff9500]',
            image: '/placeholder.svg?height=300&width=400',
            category: 'sandwiches',
        },
        {
            id: 'munchies-box',
            name: 'MUNCHIES BOX',
            description: 'Popcorn Chicken + Mozzarella Sticks + 3 Dipping Sauces. Perfect for sharing.',
            price: 15.50,
            badge: 'LATE NIGHT',
            badgeColor: 'bg-[#9945ff]',
            image: '/placeholder.svg?height=300&width=400',
            category: 'sides',
        },
        {
            id: 'family-feast',
            name: 'FAMILY FEAST',
            description: '8 pcs Chicken + 4 Tenders + Large Mashed Potato + Large Slaw + 4 Biscuits.',
            price: 34.99,
            badge: null,
            badgeColor: '',
            image: '/placeholder.svg?height=300&width=400',
            category: 'buckets',
        },
        {
            id: 'wingman-combo',
            name: 'WINGMAN COMBO',
            description: '20 pcs Hot Wings + 2 Ranch Dips + Large Fries.',
            price: 18.99,
            badge: null,
            badgeColor: '',
            image: '/placeholder.svg?height=300&width=400',
            category: 'sides',
        },
        {
            id: 'titan-wrap',
            name: 'TITAN WRAP',
            description: 'Crispy Tender Wrap with Titan Sauce + Medium Drink.',
            price: 9.99,
            badge: 'NEW',
            badgeColor: 'bg-[#00ff00]',
            image: '/placeholder.svg?height=300&width=400',
            category: 'sandwiches',
        },
    ];

    const filteredDeals = activeCategory === 'all'
        ? deals
        : deals.filter(deal => deal.category === activeCategory);

    const handleQuantityChange = (id: string, delta: number) => {
        setQuantities(prev => ({
            ...prev,
            [id]: Math.max(1, (prev[id] || 1) + delta)
        }));
    };

    const handleAddToOrder = (deal: typeof deals[0]) => {
        const quantity = quantities[deal.id] || 1;
        // Add item multiple times based on quantity
        for (let i = 0; i < quantity; i++) {
            addItem({
                id: deal.id,
                menu_item_id: deal.id, // ID must match your menu_items table
                name: deal.name,
                price: deal.price,
                image: deal.image,
            });
        }
        toast.success(`${deal.name} added to cart!`, {
            description: `${quantity}x - $${(deal.price * quantity).toFixed(2)}`,
        });
    };

    return (
        <div className="min-h-screen bg-[#0a0a0a] pb-32">
            <CustomerHeader title="Fired Deals" showBack />

            {/* Hero Section */}
            <section ref={heroRef} className="relative overflow-hidden bg-gradient-to-br from-[#1a1a1a] to-[#0a0a0a] border-b border-[#2a2a2a]">
                <div className="container mx-auto px-4 py-12">
                    <div className="grid md:grid-cols-2 gap-8 items-center">
                        {/* Left Content */}
                        <div>
                            <div className="inline-flex items-center gap-2 bg-[#ff4444]/10 border border-[#ff4444] rounded-full px-3 py-1 mb-4">
                                <Flame className="w-4 h-4 text-[#ff4444]" />
                                <span className="text-xs font-bold text-[#ff4444] uppercase tracking-wider">Combo of the Day</span>
                            </div>
                            <h1 className="font-display font-bold text-5xl md:text-6xl leading-tight mb-4">
                                <span className="text-white italic">UNLEASH THE</span>
                                <br />
                                <span className="text-[#ff4444] italic">TITAN HUNGER</span>
                            </h1>
                            <p className="text-gray-400 text-lg mb-6">
                                Today's Exclusive: The Titan Bucket. 12pcs of crispy perfection + 2 large fries. Fuel up now!
                            </p>
                            <div className="flex gap-4">
                                <Button className="bg-[#ff4444] hover:bg-[#ff3333] text-white px-8 py-6 rounded-full font-bold text-lg">
                                    ORDER NOW
                                </Button>
                                <Button variant="outline" className="border-[#333] text-white hover:bg-[#1a1a1a] px-8 py-6 rounded-full font-bold text-lg">
                                    VIEW DETAILS
                                </Button>
                            </div>
                        </div>

                        {/* Right Image */}
                        <div className="relative">
                            <div className="absolute top-4 right-4 z-10 bg-[#ffcc00] text-black font-bold text-2xl px-6 py-3 rounded-full rotate-12 shadow-2xl">
                                $24.99
                            </div>
                            <div className="relative bg-gradient-to-br from-[#2a2a2a] to-[#1a1a1a] rounded-3xl p-8 transform hover:scale-105 transition-transform duration-300">
                                <div className="aspect-square bg-gradient-to-br from-[#3a3a3a] to-[#2a2a2a] rounded-2xl flex items-center justify-center text-6xl">
                                    🍗
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            {/* Category Tabs */}
            <section ref={categoryRef} className="sticky top-[73px] z-40 bg-[#0a0a0a] border-b border-[#1a1a1a] py-4">
                <div className="container mx-auto px-4">
                    <div className="flex items-center justify-between">
                        <h2 className="font-display font-bold text-2xl text-white italic transition-all duration-300 hidden sm:block">FIRED DEALS & COMBOS</h2>
                        <div className="flex gap-2 overflow-x-auto pb-2 sm:pb-0 no-scrollbar">
                            {categories.map((cat) => (
                                <button
                                    key={cat.id}
                                    onClick={() => setActiveCategory(cat.id)}
                                    className={`px-4 py-2 rounded-full text-xs sm:text-sm font-bold transition-all whitespace-nowrap ${activeCategory === cat.id
                                        ? 'bg-white text-black translate-y-[-2px] shadow-lg shadow-white/10'
                                        : 'bg-[#1a1a1a] text-gray-400 hover:bg-[#2a2a2a]'
                                        }`}
                                >
                                    {cat.name}
                                </button>
                            ))}
                        </div>
                    </div>
                </div>
            </section>

            {/* Deals Grid */}
            <section className="py-12 px-4">
                <div className="container mx-auto">
                    <div ref={dealsGridRef} className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
                        {filteredDeals.map((deal, index) => (
                            <div
                                key={deal.id}
                                className="group relative bg-[#1a1a1a] rounded-3xl overflow-hidden border border-white/5 hover:border-[#ff4444]/50 transition-all duration-500 shadow-xl"
                                style={{
                                    transform: index % 2 === 0 ? 'rotate(-0.5deg)' : 'rotate(0.5deg)',
                                }}
                            >
                                {/* Badge */}
                                {deal.badge && (
                                    <div className={`absolute top-4 left-4 z-10 ${deal.badgeColor} text-white text-[10px] font-black uppercase px-3 py-1 rounded-full shadow-lg`}>
                                        {deal.badge}
                                    </div>
                                )}

                                {/* Image */}
                                <div className="aspect-[4/3] bg-gradient-to-br from-[#2a2a2a] to-[#1a1a1a] flex items-center justify-center text-7xl group-hover:scale-110 transition-transform duration-700 relative overflow-hidden">
                                    <div className="absolute inset-0 bg-[#ff4444]/5 opacity-0 group-hover:opacity-100 transition-opacity" />
                                    🍗
                                </div>

                                {/* Content */}
                                <div className="p-6 relative bg-gradient-to-b from-[#1a1a1a] to-[#0f0f0f]">
                                    <div className="flex items-start justify-between mb-3">
                                        <h3 className="font-display font-bold text-xl text-white italic uppercase tracking-tighter">{deal.name}</h3>
                                        <span className="text-[#ff9500] font-black text-xl italic">${deal.price.toFixed(2)}</span>
                                    </div>
                                    <p className="text-sm text-gray-500 mb-6 line-clamp-2 leading-relaxed font-medium">{deal.description}</p>

                                    {/* Quantity & Add Button */}
                                    <div className="flex items-center gap-3">
                                        <div className="flex items-center gap-3 bg-black/40 rounded-2xl px-3 py-2 border border-white/5">
                                            <button
                                                onClick={() => handleQuantityChange(deal.id, -1)}
                                                className="w-8 h-8 rounded-xl bg-[#2a2a2a] hover:bg-[#3a3a3a] flex items-center justify-center text-white transition-all active:scale-90"
                                            >
                                                <Minus className="w-4 h-4" />
                                            </button>
                                            <span className="text-white font-black w-4 text-center text-sm">{quantities[deal.id] || 1}</span>
                                            <button
                                                onClick={() => handleQuantityChange(deal.id, 1)}
                                                className="w-8 h-8 rounded-xl bg-[#2a2a2a] hover:bg-[#3a3a3a] flex items-center justify-center text-white transition-all active:scale-90"
                                            >
                                                <Plus className="w-4 h-4" />
                                            </button>
                                        </div>
                                        <Button
                                            onClick={() => handleAddToOrder(deal)}
                                            className="flex-1 bg-[#ff4444] hover:bg-[#ff3333] text-white font-black italic uppercase tracking-widest py-3 rounded-2xl shadow-lg shadow-red-900/20 active:scale-95 transition-all"
                                        >
                                            RESERVE
                                        </Button>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </section>
        </div>
    );
};

export default HotDeals;
