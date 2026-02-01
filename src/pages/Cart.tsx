import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Trash2, ShoppingCart as CartIcon, Flame, ArrowRight } from 'lucide-react';
import { useCart } from '@/contexts/CartContext';
import { Button } from '@/components/ui/button';
import { toast } from 'sonner';
import { useFadeIn, useStaggerFadeIn } from '@/hooks/useGsapAnimations';
import CustomerHeader from '@/components/CustomerHeader';

const Cart = () => {
  const navigate = useNavigate();
  const { items, updateQuantity, removeItem, clearCart, totalPrice } = useCart();

  // GSAP Animation Refs
  const headerRef = useFadeIn(0.6, 0.1);
  const cartItemsRef = useStaggerFadeIn(0.1, 0.3);
  const ctaRef = useFadeIn(0.6, 0.5);

  if (items.length === 0) {
    return (
      <div className="min-h-screen bg-[#0a0a0a] flex items-center justify-center px-4">
        <div className="text-center">
          <div className="text-6xl mb-4">🛒</div>
          <h2 className="font-display font-bold text-2xl text-white mb-2">Your cart is empty</h2>
          <p className="text-gray-400 mb-6">Add some delicious items to get started!</p>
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
    <div className="min-h-screen bg-[#0a0a0a] pb-48">
      {/* Header */}
      <CustomerHeader
        showBack
        title="Your Order"
        extraActions={
          <button
            onClick={clearCart}
            className="text-[10px] font-black text-gray-400 hover:text-[#ff4444] transition-colors uppercase tracking-[0.2em] px-2"
          >
            Clear All
          </button>
        }
      />

      <div className="container mx-auto px-4 max-w-lg pt-6">
        {/* Cart Items */}
        <div ref={cartItemsRef} className="space-y-4 mb-6">
          {items.map((item) => (
            <div
              key={item.id}
              className="bg-[#1a1a1a] rounded-2xl p-4 border border-[#2a2a2a]"
            >
              <div className="flex gap-4">
                {/* Image */}
                <div className="w-20 h-20 flex-shrink-0 rounded-xl overflow-hidden bg-gradient-to-br from-[#2a2a2a] to-[#1a1a1a]">
                  <img
                    src={item.image}
                    alt={item.name}
                    className="w-full h-full object-cover"
                  />
                </div>

                {/* Content */}
                <div className="flex-1">
                  <div className="flex items-start justify-between mb-1">
                    <div>
                      <h3 className="font-display font-bold text-white mb-1">{item.name}</h3>
                    </div>
                    <button
                      onClick={() => removeItem(item.id)}
                      className="p-1 hover:bg-[#2a2a2a] rounded transition-colors"
                    >
                      <Trash2 className="w-4 h-4 text-gray-400 hover:text-[#ff4444]" />
                    </button>
                  </div>

                  <div className="flex items-center justify-between mt-3">
                    <span className="text-[#ff4444] font-bold text-lg">
                      ₹{(item.price * item.quantity).toFixed(2)}
                    </span>

                    {/* Quantity Controls */}
                    <div className="flex items-center gap-3 bg-[#0a0a0a] rounded-full px-3 py-1.5">
                      <button
                        onClick={() => updateQuantity(item.id, Math.max(1, item.quantity - 1))}
                        className="w-6 h-6 rounded-full bg-[#2a2a2a] hover:bg-[#3a3a3a] flex items-center justify-center text-white transition-colors"
                      >
                        −
                      </button>
                      <span className="text-white font-medium w-6 text-center">{item.quantity}</span>
                      <button
                        onClick={() => updateQuantity(item.id, item.quantity + 1)}
                        className="w-6 h-6 rounded-full bg-[#ff4444] hover:bg-[#ff3333] flex items-center justify-center text-white transition-colors"
                      >
                        +
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Fixed Bottom - Proceed Button - Adjusted for BottomNav */}
      <div className="fixed bottom-[90px] left-0 right-0 z-40 px-4">
        <div ref={ctaRef} className="container mx-auto max-w-lg bg-gradient-to-t from-[#0a0a0a] to-[#141212]/90 backdrop-blur-xl border border-white/5 p-4 rounded-[32px] shadow-[0_-10px_40px_rgba(0,0,0,0.8)]">
          <div className="flex items-center justify-between mb-4 px-2">
            <div className="flex flex-col">
              <span className="text-[10px] font-black text-gray-500 uppercase tracking-[0.2em]">Grand Total</span>
              <span className="text-2xl font-display font-black text-white italic tracking-tighter">₹{totalPrice.toFixed(2)}</span>
            </div>
            <div className="text-right">
              <span className="text-[10px] font-black text-[#ff4444] uppercase tracking-widest bg-[#ff4444]/10 px-2 py-1 rounded-md border border-[#ff4444]/20">
                {items.length} {items.length === 1 ? 'Item' : 'Items'}
              </span>
            </div>
          </div>

          <Button
            onClick={() => navigate('/checkout')}
            className="w-full bg-[#ff4444] hover:bg-[#ff3333] text-white font-black h-16 rounded-2xl text-lg flex items-center justify-center gap-3 transition-all hover:scale-[1.02] shadow-2xl shadow-red-900/40 active:scale-[0.98] group"
          >
            <span className="uppercase italic tracking-tighter">Proceed to Checkout</span>
            <ArrowRight className="w-6 h-6 group-hover:translate-x-1 transition-transform" />
          </Button>
        </div>
      </div>
    </div>
  );
};

export default Cart;
