import { MenuItem } from '@/data/menuData';
import { Switch } from '@/components/ui/switch';
import { Button } from '@/components/ui/button';
import { Edit, Trash2, MoreVertical } from 'lucide-react';
import { cn } from '@/lib/utils';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';

interface MenuItemRowProps {
  item: MenuItem;
  isAvailable: boolean;
  onToggleAvailability: (id: string, available: boolean) => void;
  onEdit: (item: MenuItem) => void;
  onDelete: (id: string) => void;
}

const MenuItemRow = ({
  item,
  isAvailable,
  onToggleAvailability,
  onEdit,
  onDelete,
}: MenuItemRowProps) => {
  const getBadgeStyle = (badge?: string) => {
    switch (badge) {
      case 'best-seller':
        return 'bg-yellow-500 text-black';
      case 'hot':
        return 'bg-red-500 text-white';
      case 'spicy':
        return 'bg-orange-500 text-white';
      case 'new':
        return 'bg-green-500 text-white';
      default:
        return 'bg-gray-500 text-white';
    }
  };

  const getBadgeLabel = (badge?: string) => {
    switch (badge) {
      case 'best-seller':
        return '⭐ BEST SELLER';
      case 'hot':
        return '🔥 HOT';
      case 'spicy':
        return '🌶️ SPICY';
      case 'new':
        return '✨ NEW';
      default:
        return badge?.toUpperCase();
    }
  };

  return (
    <div className={cn(
      'group relative flex gap-4 bg-[#181515] rounded-xl p-4 transition-all border border-[#2a2a2a] hover:border-[#ff4444]/50 hover:shadow-lg hover:shadow-red-900/10',
      !isAvailable && 'opacity-60'
    )}>
      {/* Image with Badge */}
      <div className="relative w-24 h-24 rounded-lg overflow-hidden flex-shrink-0 bg-[#2a2a2a]">
        {item.badge && (
          <span className={cn(
            'absolute top-1.5 left-1.5 text-[10px] font-bold px-2 py-0.5 rounded z-10 shadow-lg',
            getBadgeStyle(item.badge)
          )}>
            {getBadgeLabel(item.badge)}
          </span>
        )}
        <img
          src={item.image}
          alt={item.name}
          className="w-full h-full object-cover"
          onError={(e) => {
            e.currentTarget.src = 'https://via.placeholder.com/150?text=No+Image';
          }}
        />
      </div>

      <div className="flex flex-col md:flex-row md:items-center flex-1 gap-3 md:gap-4 min-w-0">
        {/* Info */}
        <div className="flex-1 min-w-0">
          <h3 className="font-display font-bold text-white text-base md:text-lg mb-1">{item.name}</h3>
          <p className="text-sm text-gray-400 line-clamp-2 mb-2">{item.description}</p>

          <div className="flex flex-wrap gap-2 text-xs mt-3">
            {(!item.basePrepTime || item.basePrepTime === 0) && (
              <span className="bg-red-500/10 text-red-500 border border-red-500/20 px-2.5 py-1 rounded-full flex items-center gap-1.5 font-bold uppercase tracking-widest text-[9px]">
                <span className="w-1.5 h-1.5 bg-red-500 rounded-full animate-pulse" />
                Missing Prep Time
              </span>
            )}
            {item.variants && item.variants.length > 0 && (
              <span className="bg-[#2a2a2a] text-gray-300 px-2 py-1 rounded">
                {item.variants.length} Variant{item.variants.length > 1 ? 's' : ''}
              </span>
            )}
            {item.customizations && item.customizations.length > 0 && (
              <span className="bg-[#2a2a2a] text-gray-300 px-2 py-1 rounded">
                {item.customizations.length} Customization{item.customizations.length > 1 ? 's' : ''}
              </span>
            )}
          </div>
        </div>

        {/* Controls */}
        <div className="flex items-center gap-3 md:gap-4">
          {/* Price */}
          <div className="flex flex-col items-end min-w-[80px]">
            <div className="flex items-baseline gap-1">
              <span className="text-gray-500 text-sm">₹</span>
              {item.variants && item.variants.length > 0 ? (
                <span className="text-white font-bold text-lg">
                  {Math.min(...item.variants.map(v => v.price))} - {Math.max(...item.variants.map(v => v.price))}
                </span>
              ) : (
                <span className="text-white font-bold text-lg">
                  {item.price.toFixed(2)}
                </span>
              )}
            </div>
          </div>

          {/* Availability Toggle */}
          <div className="flex flex-col items-center gap-1.5">
            <Switch
              checked={isAvailable}
              onCheckedChange={(checked) => onToggleAvailability(item.id, checked)}
              className="data-[state=checked]:bg-[#22c55e] data-[state=unchecked]:bg-[#2a2a2a]"
            />
            <span className={cn(
              'text-[10px] font-bold uppercase tracking-wide',
              isAvailable ? 'text-[#22c55e]' : 'text-gray-500'
            )}>
              {isAvailable ? 'Available' : 'Sold Out'}
            </span>
          </div>

          {/* Action Buttons - Desktop */}
          <div className="hidden md:flex items-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
            <Button
              variant="outline"
              size="sm"
              onClick={() => onEdit(item)}
              className="border-[#2a2a2a] bg-[#0f0f0f] text-white hover:bg-[#2a2a2a] hover:text-white h-9"
            >
              <Edit className="w-4 h-4 mr-1.5" />
              Edit
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={() => onDelete(item.id)}
              className="border-red-500/30 bg-red-500/10 text-red-400 hover:bg-red-500/20 hover:text-red-300 h-9"
            >
              <Trash2 className="w-4 h-4 mr-1.5" />
              Delete
            </Button>
          </div>

          {/* Action Menu - Mobile */}
          <div className="md:hidden">
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button
                  variant="outline"
                  size="sm"
                  className="border-[#2a2a2a] bg-[#0f0f0f] text-white hover:bg-[#2a2a2a] h-10 w-10 p-0 rounded-lg"
                >
                  <MoreVertical className="w-5 h-5" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="bg-[#181515] border-[#2a2a2a]">
                <DropdownMenuItem
                  onClick={() => onEdit(item)}
                  className="text-white hover:bg-[#2a2a2a] cursor-pointer"
                >
                  <Edit className="w-4 h-4 mr-2" />
                  Edit Item
                </DropdownMenuItem>
                <DropdownMenuItem
                  onClick={() => onDelete(item.id)}
                  className="text-red-400 hover:bg-red-500/10 cursor-pointer"
                >
                  <Trash2 className="w-4 h-4 mr-2" />
                  Delete Item
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>
      </div>
    </div>
  );
};

export default MenuItemRow;
