import { useState } from 'react';
import { X, Minus, Plus, Flame } from 'lucide-react';
import { MenuItem } from '@/data/menuData';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';

interface ProductModalProps {
  item: MenuItem | null;
  open: boolean;
  onClose: () => void;
  onAddToCart: (item: MenuItem, quantity: number, customizations: string[]) => void;
}

const ProductModal = ({ item, open, onClose, onAddToCart }: ProductModalProps) => {
  const [quantity, setQuantity] = useState(1);
  const [selectedCustomizations, setSelectedCustomizations] = useState<string[]>([]);

  if (!item) return null;

  const customizationTotal = selectedCustomizations.reduce((sum, name) => {
    const customization = item.customizations?.find((c) => c.name === name);
    return sum + (customization?.price || 0);
  }, 0);

  const totalPrice = (item.price + customizationTotal) * quantity;

  const handleCustomizationToggle = (name: string) => {
    setSelectedCustomizations((prev) =>
      prev.includes(name) ? prev.filter((n) => n !== name) : [...prev, name]
    );
  };

  const handleAddToCart = () => {
    onAddToCart(item, quantity, selectedCustomizations);
    setQuantity(1);
    setSelectedCustomizations([]);
    onClose();
  };

  const renderHeatLevel = (level?: number) => {
    if (!level) return null;
    return (
      <div className="flex items-center gap-1">
        <span className="text-xs text-muted-foreground uppercase tracking-wide mr-2">Heat Level</span>
        {[...Array(4)].map((_, i) => (
          <Flame
            key={i}
            className={`w-4 h-4 ${i < level ? 'text-primary fill-primary' : 'text-muted-foreground/30'
              }`}
          />
        ))}
      </div>
    );
  };

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-md p-0 overflow-hidden bg-card border-border">
        {/* Image */}
        <div className="relative aspect-video overflow-hidden">
          <img
            src={item.image}
            alt={item.name}
            className="w-full h-full object-cover"
          />
          <button
            onClick={onClose}
            className="absolute top-4 right-4 w-8 h-8 bg-background/80 backdrop-blur-sm rounded-full flex items-center justify-center hover:bg-background transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-6">
          <DialogHeader className="text-left p-0 mb-4">
            <div className="flex items-start justify-between gap-4">
              <DialogTitle className="font-display font-bold text-2xl">
                {item.name}
              </DialogTitle>
              <span className="bg-primary text-primary-foreground px-3 py-1 rounded-full font-bold text-sm">
                ₹{item.price.toFixed(2)}
              </span>
            </div>
          </DialogHeader>

          {item.heatLevel && (
            <div className="mb-4">{renderHeatLevel(item.heatLevel)}</div>
          )}

          <p className="text-muted-foreground mb-6">{item.description}</p>

          {/* Quantity */}
          <div className="flex items-center justify-between bg-secondary rounded-lg p-3 mb-6">
            <span className="font-medium">Quantity</span>
            <div className="flex items-center gap-4">
              <button
                onClick={() => setQuantity(Math.max(1, quantity - 1))}
                className="w-8 h-8 bg-muted rounded-full flex items-center justify-center hover:bg-muted/80 transition-colors"
                disabled={quantity <= 1}
              >
                <Minus className="w-4 h-4" />
              </button>
              <span className="font-bold w-6 text-center">{quantity}</span>
              <button
                onClick={() => setQuantity(quantity + 1)}
                className="w-8 h-8 bg-primary text-primary-foreground rounded-full flex items-center justify-center hover:bg-primary/90 transition-colors"
              >
                <Plus className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Customizations */}
          {item.customizations && item.customizations.length > 0 && (
            <div className="mb-6">
              <h4 className="font-bold mb-3">Customize It</h4>
              <div className="space-y-3">
                {item.customizations.map((customization) => (
                  <label
                    key={customization.name}
                    className="flex items-center justify-between cursor-pointer"
                  >
                    <div className="flex items-center gap-3">
                      <Checkbox
                        checked={selectedCustomizations.includes(customization.name)}
                        onCheckedChange={() => handleCustomizationToggle(customization.name)}
                        className="border-muted-foreground data-[state=checked]:bg-primary data-[state=checked]:border-primary"
                      />
                      <span>{customization.name}</span>
                    </div>
                    <span className="text-muted-foreground text-sm">
                      {customization.price > 0 ? `+₹${customization.price.toFixed(2)}` : 'Free'}
                    </span>
                  </label>
                ))}
              </div>
            </div>
          )}

          {/* Add to Cart Button */}
          <Button
            onClick={handleAddToCart}
            className="w-full btn-fire text-primary-foreground font-bold py-6 text-lg"
          >
            Add to Order
            <span className="ml-auto">₹{totalPrice.toFixed(2)}</span>
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default ProductModal;
