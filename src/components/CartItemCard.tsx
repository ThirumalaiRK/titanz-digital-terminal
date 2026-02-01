import { Minus, Plus, Trash2 } from 'lucide-react';
import { CartItem } from '@/contexts/CartContext';

interface CartItemCardProps {
  item: CartItem;
  onUpdateQuantity: (id: string, quantity: number) => void;
  onRemove: (id: string) => void;
}

const CartItemCard = ({ item, onUpdateQuantity, onRemove }: CartItemCardProps) => {
  return (
    <div className="flex gap-4 bg-card rounded-xl p-4 border border-border">
      {/* Image */}
      <div className="w-20 h-20 rounded-lg overflow-hidden flex-shrink-0 bg-secondary">
        <img
          src={item.image}
          alt={item.name}
          className="w-full h-full object-cover"
        />
      </div>

      {/* Content */}
      <div className="flex-1 min-w-0">
        <div className="flex items-start justify-between gap-2">
          <div>
            <h3 className="font-semibold">{item.name}</h3>
            {item.customizations && item.customizations.length > 0 && (
              <p className="text-xs text-muted-foreground mt-0.5">
                {item.customizations.join(' • ')}
              </p>
            )}
          </div>
          <button
            onClick={() => onRemove(item.id)}
            className="text-muted-foreground hover:text-destructive transition-colors"
          >
            <Trash2 className="w-4 h-4" />
          </button>
        </div>

        <div className="flex items-center justify-between mt-3">
          <span className="text-accent font-bold">
            ${(item.price * item.quantity).toFixed(2)}
          </span>

          <div className="flex items-center gap-2">
            <button
              onClick={() => onUpdateQuantity(item.id, item.quantity - 1)}
              className="w-7 h-7 bg-secondary rounded-full flex items-center justify-center hover:bg-secondary/80 transition-colors"
            >
              <Minus className="w-3 h-3" />
            </button>
            <span className="font-semibold w-6 text-center">{item.quantity}</span>
            <button
              onClick={() => onUpdateQuantity(item.id, item.quantity + 1)}
              className="w-7 h-7 bg-primary text-primary-foreground rounded-full flex items-center justify-center hover:bg-primary/90 transition-colors"
            >
              <Plus className="w-3 h-3" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CartItemCard;
