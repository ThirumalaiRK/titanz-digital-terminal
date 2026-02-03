
import { useState, useEffect, useMemo, useRef } from 'react';
import { Search, ShoppingCart, Flame, X, Plus } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { useCart } from '@/contexts/CartContext';
import { MenuItem } from '@/data/menuData';
import { useCategories } from '@/hooks/useCategories';
import { toast } from 'sonner';
import { useMenu } from '@/hooks/useMenu';
import { useStoreStatus } from '@/hooks/useStoreStatus';
import { useFadeIn, useStaggerFadeIn } from '@/hooks/useGsapAnimations';
import { cn } from '@/lib/utils';
import heroChickenBucket from '@/assets/hero-chicken-bucket.jpg';
import ProductDetailModal, { Addon } from '@/components/ProductDetailModal';
import { OptimizedImage } from '@/components/ui/OptimizedImage';
import StoreClosedBanner from '@/components/customer/StoreClosedBanner';
import PullToRefresh from '@/components/PullToRefresh';
import PromoCarousel from '@/components/menu/PromoCarousel';
import CustomerHeader from '@/components/CustomerHeader';

const getCategoryIcon = (name: string, defaultIcon?: string) => {
  const n = name.toLowerCase();
  if (n.includes('bucket')) return '🪣';
  if (n.includes('fries')) return '🍟';
  if (n.includes('burger') || n.includes('bun')) return '🍔';
  if (n.includes('wing')) return '🍗';
  if (n.includes('drink') || n.includes('beverage') || n.includes('shake')) return '🥤';
  if (n.includes('wrap') || n.includes('roll')) return '🌯';
  if (n.includes('maggie') || n.includes('noodle')) return '🍜';
  if (n.includes('rice') || n.includes('bowl')) return '🍚';
  if (n.includes('sandwich')) return '🥪';
  if (n.includes('momos')) return '🥟';
  if (n.includes('dessert') || n.includes('sweet')) return '🍰';
  if (n.includes('sauce') || n.includes('dip')) return '🍯';
  if (n.includes('snack') || n.includes('nacho')) return '🥨';
  if (n.includes('bread') || n.includes('omelette')) return '🍳';

  // Default to DB icon if valid, otherwise generic chicken leg for "Fried Chicken" as fallback
  if (defaultIcon && defaultIcon.length < 5) return defaultIcon;
  return '🍗';
};

const Menu = () => {
  const navigate = useNavigate();
  const { categories, loading: categoriesLoading } = useCategories();
  const [activeCategory, setActiveCategory] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [searchOpen, setSearchOpen] = useState(false);
  const { addItem, totalItems, totalPrice } = useCart();
  const { items, loading, refetch } = useMenu();
  const { isOnline, currentLoadMode, loading: statusLoading } = useStoreStatus();

  // Filter out categories that are explicitly inactive OR empty
  const visibleCategories = useMemo(() => {
    // Wait for items to load before filtering to avoid flicker, or just show skeleton initially?
    // Actually, good UX is to always filter.
    return categories.filter(cat => {
      if (cat.is_active === false) return false;

      // Check if category has any items
      return items.some(item =>
        item.category === cat.id ||
        (item.category && item.category.toString().toLowerCase().trim() === cat.id.toLowerCase().trim())
      );
    });
  }, [categories, items]);

  // Set initial category when visibleCategories load or update
  useEffect(() => {
    if (visibleCategories.length > 0) {
      // If no active category, or current active is no longer visible (e.g. became empty), switch to first
      const isActiveVisible = visibleCategories.some(c => c.id === activeCategory);
      if (!activeCategory || !isActiveVisible) {
        setActiveCategory(visibleCategories[0].id);
      }
    }
  }, [visibleCategories, activeCategory]);

  const handleRefresh = async () => {
    await refetch();
    toast.success('Menu updated', {
      description: 'Refreshing latest prices and items...',
      duration: 1500,
    });
  };

  // GSAP Animation Refs
  const heroRef = useFadeIn(0.8, 0.2);
  const categoryRef = useFadeIn(0.6, 0.4);
  const menuGridRef = useStaggerFadeIn(0.08, 0.5);


  const filteredItems = items.filter((item) => {
    // Robust category matching (handle case sensitivity and potential undefined values)
    const matchesCategory = item.category && activeCategory &&
      (item.category === activeCategory ||
        item.category.toString().toLowerCase().trim() === activeCategory.toString().toLowerCase().trim());

    const matchesSearch = item.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.description.toLowerCase().includes(searchQuery.toLowerCase());

    // Auto-Throttle Logic: Filter complex items (>15m) if kitchen is 'limited'
    const isComplex = (item.basePrepTime || 0) > 15;
    const shouldShow = currentLoadMode === 'limited' ? !isComplex : true;

    return matchesCategory && matchesSearch && shouldShow;
  });

  const [selectedProduct, setSelectedProduct] = useState<MenuItem | null>(null);

  const handleProductClick = (item: MenuItem, e?: React.MouseEvent) => {
    if (e) {
      (e.currentTarget as HTMLElement).blur();
    }
    setSelectedProduct(item);
  };

  const handleModalAddToCart = (item: MenuItem, quantity: number, addons: Addon[], selectedVariant: { name: string; price: number } | null, finalPrice: number) => {
    // If selectedVariant exists, the item name might differ or price differ
    const unitPrice = finalPrice / quantity;

    // Create unique ID
    const addonIds = addons.map((a) => a.id || a.name).sort().join('_');
    const variantId = selectedVariant ? selectedVariant.name : 'base';
    const cartItemId = `${item.id}_${variantId}_${addonIds}`;

    // Item name in cart could include variant
    const itemName = selectedVariant ? `${item.name} (${selectedVariant.name})` : item.name;

    for (let i = 0; i < quantity; i++) {
      addItem({
        id: cartItemId,
        menu_item_id: item.id, // Keep original DB ID
        name: itemName,
        price: unitPrice,
        image: item.image,
        customizations: addons.map((a) => a.name)
      });
    }

    toast.success(`${itemName} added to cart!`, {
      description: quantity > 1 ? `${quantity} items added` : 'Item added to order',
    });

    navigate('/cart');
  };

  if (loading && items.length === 0) {
    return (
      <div className="min-h-screen bg-[#0a0a0a] flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#ff4444]"></div>
      </div>
    );
  }

  // Show store closed banner if store is offline
  if (!statusLoading && !isOnline) {
    return <StoreClosedBanner />;
  }

  return (
    <>
      <PullToRefresh onRefresh={handleRefresh}>
        <div className="min-h-screen bg-[#0a0a0a] pb-32">
          {/* Header */}
          <CustomerHeader
            extraActions={
              <button
                onClick={() => setSearchOpen(!searchOpen)}
                className="w-11 h-11 flex items-center justify-center bg-white/5 hover:bg-white/10 rounded-2xl border border-white/5 transition-all text-white"
              >
                {searchOpen ? <X className="w-5 h-5" /> : <Search className="w-5 h-5" />}
              </button>
            }
          >
            {searchOpen && (
              <div className="container mx-auto px-6 pb-4 max-w-lg mt-2 animate-in slide-in-from-top-2 duration-300">
                <div className="relative">
                  <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
                  <input
                    type="text"
                    placeholder="Search Titanz menu..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="w-full bg-[#1a1a1a] border border-white/5 rounded-2xl px-12 py-4 text-sm text-white placeholder-gray-600 focus:outline-none focus:border-[#ff4444] transition-all shadow-inner"
                    autoFocus
                  />
                </div>
              </div>
            )}
          </CustomerHeader>

          {/* Hero Banner */}
          <section ref={heroRef} className="pt-6 px-4 overflow-hidden">
            <div className="container mx-auto">
              {/* Kitchen Load Status Badge */}
              {currentLoadMode !== 'normal' && (
                <div className={cn(
                  "mb-6 p-4 rounded-3xl flex items-center justify-between border animate-in slide-in-from-top duration-500",
                  currentLoadMode === 'limited'
                    ? "bg-red-500/10 border-red-500/20 text-red-500"
                    : "bg-orange-500/10 border-orange-500/20 text-orange-500"
                )}>
                  <div className="flex items-center gap-3">
                    <div className={cn(
                      "w-10 h-10 rounded-2xl flex items-center justify-center shrink-0",
                      currentLoadMode === 'limited' ? "bg-red-500/20" : "bg-orange-500/20"
                    )}>
                      <Flame className="w-5 h-5 animate-pulse" fill="currentColor" />
                    </div>
                    <div>
                      <p className="text-[10px] font-black uppercase tracking-widest leading-none mb-1">Kitchen Status</p>
                      <p className="text-sm font-black italic uppercase italic">
                        {currentLoadMode === 'limited' ? "EXTREMELY BUSY" : "KITCHEN BUSY"}
                      </p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="text-[10px] font-bold uppercase opacity-60">Impact</p>
                    <p className="text-[10px] font-black italic">
                      {currentLoadMode === 'limited' ? "Slow items hidden" : "Slightly longer ETA"}
                    </p>
                  </div>
                </div>
              )}
              <PromoCarousel />
            </div>
          </section>

          {/* Category Tabs */}
          <section ref={categoryRef} className="sticky top-[72px] landscape:top-[56px] z-40 bg-[#0a0a0a]/80 backdrop-blur-xl border-b border-white/5 py-3 transition-all">
            <div className="container mx-auto">
              {/* Note: We use visibleCategories here to Auto-Hide empty categories */}
              <div className="flex gap-3 overflow-x-auto scrollbar-hide px-4 snap-x snap-mandatory">
                {visibleCategories.map((category) => (
                  <button
                    key={category.id}
                    onClick={() => setActiveCategory(category.id)}
                    className={`snap-start shrink-0 w-[22%] flex flex-col items-center gap-2 transition-all duration-300 group ${activeCategory === category.id ? 'opacity-100' : 'opacity-60 hover:opacity-100'}`}
                  >
                    <div className={`w-14 h-14 rounded-full flex items-center justify-center text-2xl shadow-lg transition-transform ${activeCategory === category.id ? 'bg-[#ff4444] text-white shadow-[#ff4444]/40 scale-105' : 'bg-[#1a1a1a] border border-[#2a2a2a] group-hover:border-[#ff4444]/50'}`}>
                      {getCategoryIcon(category.name, category.icon)}
                    </div>
                    <span className={`text-[10px] font-bold tracking-wide text-center leading-tight truncate w-full transition-colors ${activeCategory === category.id ? 'text-white' : 'text-gray-500 group-hover:text-gray-300'}`}>
                      {category.name}
                    </span>
                  </button>
                ))}
              </div>
            </div>
          </section>

          {/* Menu Items */}
          <section className="py-6 px-4">
            <div className="container mx-auto">
              <div className="flex items-center justify-between mb-6">
                <h2 className="font-display font-bold text-xl text-white">Popular {visibleCategories.find(c => c.id === activeCategory)?.name}</h2>
              </div>

              <div ref={menuGridRef} className="grid grid-cols-1 landscape:grid-cols-2 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {filteredItems.map((item) => (
                  <div
                    key={item.id}
                    className="relative bg-[#1a1a1a] rounded-2xl overflow-hidden border border-[#2a2a2a] hover:border-[#ff4444]/30 transition-all group will-change-transform"
                  >
                    {/* Premium Gradient Overlay */}
                    <div className="absolute inset-0 bg-gradient-to-br from-white/[0.02] via-transparent to-black/40 pointer-events-none" />
                    <div className="absolute inset-0 bg-[#ff4444]/5 opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none" />

                    <div className="relative flex items-center gap-4 p-4">
                      <div className="flex-1">
                        <div className="flex items-start justify-between mb-2">
                          <h3 className="font-display font-bold text-lg text-white pr-2">{item.name}</h3>
                          {item.badge === 'hot' && <span className="bg-[#ff9500] text-white text-xs font-bold uppercase px-2 py-1 rounded">HOT</span>}
                        </div>
                        <p className="text-sm text-gray-400 mb-3 line-clamp-2">{item.description}</p>
                        <div className="flex items-center justify-between">
                          <span className="text-[#ff9500] font-bold text-xl">
                            {/* Price Range Display */}
                            {item.variants && item.variants.length > 0
                              ? `₹${Math.min(...item.variants.map(v => v.price))} - ₹${Math.max(...item.variants.map(v => v.price))}`
                              : `₹${item.price.toFixed(2)}`
                            }
                          </span>
                          <button onClick={(e) => handleProductClick(item, e)} className="w-10 h-10 rounded-full bg-[#ff4444] hover:bg-[#ff3333] flex items-center justify-center transition-all hover:scale-110 shadow-lg shadow-red-900/20 active:scale-95">
                            <Plus className="w-5 h-5 text-white stroke-[3px]" />
                          </button>
                        </div>
                      </div>

                      <div className="w-28 h-28 md:w-32 md:h-32 flex-shrink-0 rounded-xl overflow-hidden bg-gradient-to-br from-[#1a2a2a] to-[#0a1a1a]">
                        <OptimizedImage
                          src={item.image}
                          alt={item.name}
                          className="w-full h-full object-cover"
                          fallbackContent={<div className="text-3xl">🍗</div>}
                        />
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              {filteredItems.length === 0 && (
                <div className="text-center py-20 bg-[#1a1a1a]/50 rounded-3xl border border-dashed border-white/5 mx-4">
                  <div className="w-16 h-16 bg-[#2a2a2a] rounded-full flex items-center justify-center mx-auto mb-4">
                    <Search className="w-8 h-8 text-gray-500" />
                  </div>
                  <h3 className="text-lg font-bold text-white mb-1">No items found</h3>
                  <p className="text-gray-400 text-sm max-w-xs mx-auto">
                    We couldn't find any items in this category or matching your search.
                  </p>
                </div>
              )}
            </div>
          </section>

          {/* Fixed Bottom Cart Bar */}
          {totalItems > 0 && (
            <div className="fixed bottom-0 left-0 right-0 z-50 bg-[#0a0a0a] border-t border-[#1a1a1a] p-4">
              <div className="container mx-auto">
                <Link to="/cart">
                  <button className="w-full bg-[#ff4444] hover:bg-[#ff3333] text-white font-bold py-4 rounded-full flex items-center justify-between px-6 transition-all">
                    <div className="flex items-center gap-3">
                      <span className="w-8 h-8 bg-white/20 rounded-full flex items-center justify-center text-sm">{totalItems}</span>
                      <span>View order</span>
                    </div>
                    <span className="text-lg">₹{totalPrice.toFixed(2)} →</span>
                  </button>
                </Link>
              </div>
            </div>
          )}
        </div>
      </PullToRefresh>
      <ProductDetailModal
        isOpen={!!selectedProduct}
        onClose={() => setSelectedProduct(null)}
        product={selectedProduct}
        onAddToCart={handleModalAddToCart}
      />
    </>
  );
};

export default Menu;
