import { Plus, Flame } from 'lucide-react';
import { MenuItem } from '@/data/menuData';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { useHoverScale } from '@/hooks/useGsapAnimations';

interface MenuCardProps {
  item: MenuItem;
  onAddToCart: (item: MenuItem) => void;
  onViewDetails: (item: MenuItem) => void;
}

const MenuCard = ({ item, onAddToCart, onViewDetails }: MenuCardProps) => {
  const cardRef = useHoverScale(1.03);
  const getBadgeClass = (badge?: string) => {
    switch (badge) {
      case 'hot':
        return 'bg-primary text-primary-foreground';
      case 'best-seller':
        return 'bg-accent text-accent-foreground';
      case 'new':
        return 'bg-green-600 text-white';
      case 'spicy':
        return 'bg-primary text-primary-foreground';
      default:
        return '';
    }
  };

  const renderHeatLevel = (level?: number) => {
    if (!level) return null;
    return (
      <div className="flex items-center gap-0.5">
        {[...Array(4)].map((_, i) => (
          <Flame
            key={i}
            className={`w-3 h-3 ${i < level ? 'text-primary fill-primary' : 'text-muted-foreground/30'
              }`}
          />
        ))}
      </div>
    );
  };

  return (
    <div
      ref={cardRef}
      className="group relative bg-card rounded-xl overflow-hidden border border-border hover:border-border/60 transition-all duration-300 cursor-pointer card-glow"
      onClick={() => onViewDetails(item)}
    >
      {/* Image */}
      <div className="relative aspect-square overflow-hidden">
        <img
          src={item.image}
          alt={item.name}
          loading="lazy"
          decoding="async"
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
          style={{ filter: item.isAvailable === false ? 'grayscale(1) opacity(0.5)' : 'none' }}
        />

        {/* Badge */}
        {item.badge && (
          <span
            className={`absolute top-3 left-3 px-2 py-1 text-xs font-bold uppercase rounded-full ${getBadgeClass(
              item.badge
            )}`}
          >
            {item.badge === 'best-seller' ? 'Best Seller' : item.badge}
          </span>
        )}
      </div>

      {/* Content */}
      <div className="p-4">
        <div className="flex items-start justify-between gap-2 mb-2">
          <h3 className="font-display font-bold text-lg leading-tight">{item.name}</h3>
          <span className="text-accent font-bold whitespace-nowrap">₹{item.price.toFixed(2)}</span>
        </div>

        {item.heatLevel && (
          <div className="mb-2">{renderHeatLevel(item.heatLevel)}</div>
        )}

        <p className="text-sm text-muted-foreground line-clamp-2 mb-4">
          {item.description}
        </p>

        <Button
          onClick={(e) => {
            e.stopPropagation();
            if (item.isAvailable !== false) onAddToCart(item);
          }}
          disabled={item.isAvailable === false}
          className={cn(
            "w-full font-semibold",
            item.isAvailable === false
              ? "bg-gray-800 text-gray-500 border-gray-700 cursor-not-allowed"
              : "btn-fire text-primary-foreground"
          )}
        >
          {item.isAvailable === false ? 'Out of Stock' : 'Add to Order'}
        </Button>
      </div>
    </div>
  );
};

export default MenuCard;
