import { Link, useNavigate } from 'react-router-dom';
import { ShoppingCart } from 'lucide-react';
import { useCart } from '@/contexts/CartContext';
import { Button } from '@/components/ui/button';

const FloatingCartButton = () => {
  const { totalItems, totalPrice } = useCart();
  const navigate = useNavigate();

  if (totalItems === 0) return null;

  return (
    <div className="fixed bottom-6 left-4 right-4 z-40 md:left-1/2 md:-translate-x-1/2 md:max-w-md">
      <Button
        onClick={() => navigate('/cart')}
        className="w-full btn-fire text-primary-foreground py-6 px-6 flex items-center justify-between text-lg font-semibold shadow-glow-red"
      >
        <div className="flex items-center gap-3">
          <span className="w-8 h-8 bg-primary-foreground/20 rounded-full flex items-center justify-center text-sm font-bold">
            {totalItems}
          </span>
          <span>View order</span>
        </div>
        <span>${totalPrice.toFixed(2)} →</span>
      </Button>
    </div>
  );
};

export default FloatingCartButton;
