import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  LayoutDashboard,
  ShoppingBag,
  Tag,
  UtensilsCrossed,
  Settings,
  LogOut,
  Bell,
  Plus,
  Clock,
  Zap,
  Pencil,
  Smartphone,
  ChevronDown
} from 'lucide-react';
import { Switch } from '@/components/ui/switch';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { cn } from '@/lib/utils';
import { menuItems } from '@/data/menuData';
import { toast } from 'sonner';

// Mock specials data
const initialSpecials = [
  {
    id: '1',
    menuItemId: 'inferno-wings',
    headline: 'Midnight Munchies Bucket',
    description: 'Spicy Wings (12pcs) + 2 Sodas',
    originalPrice: 24.00,
    promoPrice: 18.99,
    discountTag: '20% OFF',
    image: '/placeholder.svg',
    pushToHomepage: false,
    expiresAt: '02:00 AM',
    status: 'active' as const,
  },
  {
    id: '2',
    menuItemId: 'spicy-zinger',
    headline: 'The Classic Crusher',
    description: 'Buy 1 Get 1 Free on all sandwiches',
    originalPrice: 17.00,
    promoPrice: 8.50,
    discountTag: 'BOGO FREE',
    image: '/placeholder.svg',
    pushToHomepage: true,
    expiresAt: 'Until Sold Out',
    status: 'active' as const,
  },
  {
    id: '3',
    menuItemId: 'cajun-fries',
    headline: 'Fries Frenzy',
    description: 'Large Cajun Fries',
    originalPrice: 4.50,
    promoPrice: 2.99,
    discountTag: '30% OFF',
    image: '/placeholder.svg',
    pushToHomepage: false,
    expiresAt: '11:00 PM',
    status: 'paused' as const,
  },
];

const navItems = [
  { icon: LayoutDashboard, label: 'Dashboard', path: '/admin/analytics', badge: null },
  { icon: ShoppingBag, label: 'Orders', path: '/admin', badge: 12 },
  { icon: Tag, label: 'Specials', path: '/admin/specials', badge: null },
  { icon: UtensilsCrossed, label: 'Menu', path: '/admin/menu', badge: null },
];

const discountTags = ['10% OFF', '20% OFF', '30% OFF', '50% OFF', 'BOGO FREE', 'FREE ITEM'];

const AdminSpecials = () => {
  const [specials, setSpecials] = useState(initialSpecials);
  const [activeFilter, setActiveFilter] = useState<'all' | 'scheduled' | 'expired'>('all');

  // Editor state
  const [selectedMenuItem, setSelectedMenuItem] = useState(menuItems[0]?.id || '');
  const [headline, setHeadline] = useState('Midnight Munchies');
  const [promoPrice, setPromoPrice] = useState('18.99');
  const [discountTag, setDiscountTag] = useState('20% OFF');
  const [expiryTime, setExpiryTime] = useState('Today, 02:00 AM');

  const selectedItem = menuItems.find(item => item.id === selectedMenuItem);

  const handleToggleHomepage = (id: string, value: boolean) => {
    setSpecials(prev =>
      prev.map(s => s.id === id ? { ...s, pushToHomepage: value } : s)
    );
    toast.success(value ? 'Pushed to homepage' : 'Removed from homepage');
  };

  const handlePublish = () => {
    toast.success('Special published!', { description: 'Now visible to customers' });
  };

  const handleSaveDraft = () => {
    toast.success('Draft saved');
  };

  const filteredSpecials = specials.filter(s => {
    if (activeFilter === 'all') return true;
    if (activeFilter === 'scheduled') return s.status === 'active';
    if (activeFilter === 'expired') return s.status === 'paused';
    return true;
  });

  return (
    <div className="min-h-screen bg-background flex">
      {/* Sidebar */}
      <aside className="fixed left-0 top-0 bottom-0 w-56 bg-card border-r border-border flex flex-col z-50">
        {/* Logo */}
        <div className="p-5 border-b border-border">
          <Link to="/admin" className="flex items-center gap-3">
            <div className="w-10 h-10 bg-amber-900/50 rounded-full flex items-center justify-center">
              <span className="text-xl">🍗</span>
            </div>
            <div>
              <span className="font-display font-bold text-sm">Chicken Cart</span>
              <p className="text-[10px] text-muted-foreground">Admin Dashboard</p>
            </div>
          </Link>
        </div>

        {/* Navigation */}
        <nav className="flex-1 p-3">
          <ul className="space-y-1">
            {navItems.map((item) => {
              const isActive = item.path === '/admin/specials';
              return (
                <li key={item.path}>
                  <Link
                    to={item.path}
                    className={cn(
                      'flex items-center justify-between px-3 py-2.5 rounded-lg text-sm font-medium transition-all',
                      isActive
                        ? 'bg-primary/20 text-primary'
                        : 'text-muted-foreground hover:bg-secondary hover:text-foreground'
                    )}
                  >
                    <div className="flex items-center gap-3">
                      <item.icon className="w-4 h-4" />
                      <span>{item.label}</span>
                    </div>
                    {item.badge && (
                      <span className="w-5 h-5 bg-primary text-primary-foreground text-xs rounded-full flex items-center justify-center">
                        {item.badge}
                      </span>
                    )}
                  </Link>
                </li>
              );
            })}
          </ul>

          <div className="mt-8">
            <Link
              to="/admin/settings"
              className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm text-muted-foreground hover:bg-secondary hover:text-foreground transition-all"
            >
              <Settings className="w-4 h-4" />
              <span>Settings</span>
            </Link>
          </div>
        </nav>

        {/* User */}
        <div className="p-3 border-t border-border">
          <div className="flex items-center justify-between px-3 py-2">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-full bg-secondary overflow-hidden">
                <img
                  src="https://api.dicebear.com/7.x/avataaars/svg?seed=marcus"
                  alt="User"
                  className="w-full h-full object-cover"
                />
              </div>
              <div>
                <p className="text-sm font-medium">Marcus G.</p>
                <p className="text-[10px] text-muted-foreground">Owner</p>
              </div>
            </div>
            <button className="text-muted-foreground hover:text-foreground">
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="ml-56 flex-1">
        {/* Top Header */}
        <header className="sticky top-0 z-40 bg-background/95 backdrop-blur-md border-b border-border">
          <div className="flex items-center justify-between px-6 py-4">
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <span>Dashboard</span>
              <span>›</span>
              <span className="text-foreground">Specials Manager</span>
            </div>
            <div className="flex items-center gap-3">
              <span className="flex items-center gap-2 bg-green-500/20 text-green-500 text-xs font-medium px-3 py-1.5 rounded-full">
                <span className="w-2 h-2 bg-green-500 rounded-full" />
                STORE LIVE
              </span>
              <button className="w-10 h-10 bg-card border border-border rounded-full flex items-center justify-center relative">
                <Bell className="w-5 h-5 text-muted-foreground" />
              </button>
            </div>
          </div>
        </header>

        <div className="flex">
          {/* Specials List */}
          <div className="flex-1 p-6">
            {/* Page Header */}
            <div className="flex items-start justify-between mb-8">
              <div>
                <h1 className="font-display font-bold text-3xl mb-2">Daily Specials Manager</h1>
                <p className="text-muted-foreground">
                  Create buzz with limited-time offers. Push deals instantly to the customer homepage.
                </p>
              </div>
              <Button className="btn-fire gap-2 text-primary-foreground">
                <Plus className="w-4 h-4" />
                Create New Special
              </Button>
            </div>

            {/* Active Specials Header */}
            <div className="flex items-center justify-between mb-6">
              <div className="flex items-center gap-2">
                <Zap className="w-5 h-5 text-accent" />
                <h2 className="font-display font-bold text-xl">Active Specials</h2>
              </div>
              <div className="flex bg-card rounded-lg border border-border overflow-hidden">
                {(['all', 'scheduled', 'expired'] as const).map((filter) => (
                  <button
                    key={filter}
                    onClick={() => setActiveFilter(filter)}
                    className={cn(
                      'px-4 py-2 text-sm font-medium capitalize transition-colors',
                      activeFilter === filter
                        ? 'bg-secondary text-foreground'
                        : 'text-muted-foreground hover:text-foreground'
                    )}
                  >
                    {filter}
                  </button>
                ))}
              </div>
            </div>

            {/* Specials Grid */}
            <div className="grid grid-cols-2 gap-4">
              {filteredSpecials.map((special) => (
                <div key={special.id} className="bg-card rounded-xl border border-border overflow-hidden">
                  {/* Image */}
                  <div className="relative h-48 bg-secondary">
                    <img
                      src={menuItems.find(m => m.id === special.menuItemId)?.image || special.image}
                      alt={special.headline}
                      className="w-full h-full object-cover"
                    />
                    <span className={cn(
                      'absolute top-3 left-3 text-xs font-bold px-3 py-1 rounded',
                      special.status === 'paused'
                        ? 'bg-muted text-muted-foreground'
                        : special.discountTag === 'BOGO FREE'
                          ? 'bg-card text-foreground border border-border'
                          : 'bg-primary text-primary-foreground'
                    )}>
                      {special.status === 'paused' ? 'PAUSED' : special.discountTag}
                    </span>
                  </div>

                  {/* Content */}
                  <div className="p-4">
                    <h3 className="font-semibold text-lg mb-1">{special.headline}</h3>
                    <p className="text-sm text-muted-foreground mb-3">{special.description}</p>

                    {/* Pricing */}
                    <div className="flex items-baseline gap-2 mb-4">
                      <span className="text-2xl font-bold">₹{special.promoPrice.toFixed(2)}</span>
                      <span className="text-sm text-muted-foreground line-through">
                        ₹{special.originalPrice.toFixed(2)}
                      </span>
                      {special.discountTag === 'BOGO FREE' && (
                        <span className="text-sm text-green-500 font-medium">
                          Save ₹{(special.originalPrice - special.promoPrice).toFixed(2)}
                        </span>
                      )}
                    </div>

                    {/* Controls */}
                    <div className="flex items-center justify-between pt-3 border-t border-border">
                      <div className="flex items-center gap-2">
                        <span className="text-xs text-muted-foreground uppercase">Push to Homepage</span>
                        <Switch
                          checked={special.pushToHomepage}
                          onCheckedChange={(checked) => handleToggleHomepage(special.id, checked)}
                          className="data-[state=checked]:bg-primary"
                        />
                      </div>
                      <div className="flex items-center gap-1 text-xs text-muted-foreground">
                        <Clock className="w-3 h-3" />
                        <span>{special.expiresAt}</span>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Right Panel - Editor */}
          <div className="w-80 border-l border-border p-6 space-y-6">
            {/* Special of the Day */}
            <div className="bg-card rounded-xl border border-border p-5">
              <div className="flex items-center gap-3 mb-5">
                <div className="w-10 h-10 bg-primary/20 rounded-lg flex items-center justify-center">
                  <Pencil className="w-5 h-5 text-primary" />
                </div>
                <div>
                  <h3 className="font-semibold">Special of the Day</h3>
                  <p className="text-xs text-muted-foreground">Configure today's featured item</p>
                </div>
              </div>

              {/* Menu Item Selector */}
              <div className="space-y-4">
                <div>
                  <label className="text-xs font-medium text-muted-foreground uppercase tracking-wider mb-2 block">
                    Select Menu Item
                  </label>
                  <Select value={selectedMenuItem} onValueChange={setSelectedMenuItem}>
                    <SelectTrigger className="w-full bg-secondary border-border">
                      <SelectValue placeholder="Select an item" />
                    </SelectTrigger>
                    <SelectContent className="bg-card border-border">
                      {menuItems.map((item) => (
                        <SelectItem key={item.id} value={item.id}>
                          {item.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                {/* Headline */}
                <div>
                  <label className="text-xs font-medium text-muted-foreground uppercase tracking-wider mb-2 block">
                    Catchy Headline
                  </label>
                  <Input
                    value={headline}
                    onChange={(e) => setHeadline(e.target.value)}
                    placeholder="e.g., Midnight Munchies"
                    className="bg-secondary border-border"
                  />
                </div>

                {/* Promo Price & Discount */}
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="text-xs font-medium text-muted-foreground uppercase tracking-wider mb-2 block">
                      Promo Price
                    </label>
                    <div className="relative">
                      <span className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground">₹</span>
                      <Input
                        value={promoPrice}
                        onChange={(e) => setPromoPrice(e.target.value)}
                        className="pl-7 bg-secondary border-border"
                      />
                    </div>
                  </div>
                  <div>
                    <label className="text-xs font-medium text-muted-foreground uppercase tracking-wider mb-2 block">
                      Discount Tag
                    </label>
                    <Select value={discountTag} onValueChange={setDiscountTag}>
                      <SelectTrigger className="w-full bg-secondary border-border">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent className="bg-card border-border">
                        {discountTags.map((tag) => (
                          <SelectItem key={tag} value={tag}>
                            {tag}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                {/* Auto-Expire Schedule */}
                <div>
                  <label className="text-xs font-medium text-muted-foreground uppercase tracking-wider mb-2 block">
                    Auto-Expire Schedule
                  </label>
                  <div className="flex items-center justify-between bg-secondary rounded-lg border border-border p-3">
                    <div className="flex items-center gap-3">
                      <Clock className="w-4 h-4 text-muted-foreground" />
                      <div>
                        <p className="text-sm font-medium">{expiryTime}</p>
                        <p className="text-xs text-muted-foreground">Expires in 4h 32m</p>
                      </div>
                    </div>
                    <button className="text-muted-foreground hover:text-foreground">
                      <Pencil className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                {/* Preview Image */}
                <div className="flex items-center gap-3 bg-secondary rounded-lg border border-border p-3">
                  <div className="w-12 h-12 rounded-lg overflow-hidden bg-muted">
                    {selectedItem && (
                      <img
                        src={selectedItem.image}
                        alt={selectedItem.name}
                        className="w-full h-full object-cover"
                      />
                    )}
                  </div>
                  <div className="flex-1">
                    <p className="text-sm font-medium">Preview Image</p>
                    <button className="text-xs text-primary hover:underline">Change Photo</button>
                  </div>
                </div>

                {/* Action Buttons */}
                <div className="flex items-center gap-3 pt-2">
                  <Button variant="outline" className="flex-1 border-border" onClick={handleSaveDraft}>
                    Save Draft
                  </Button>
                  <Button className="flex-1 btn-fire text-primary-foreground gap-2" onClick={handlePublish}>
                    Publish Live
                    <Zap className="w-4 h-4" />
                  </Button>
                </div>
              </div>
            </div>

            {/* Mobile Preview Note */}
            <div className="bg-card rounded-xl border border-border p-4">
              <div className="flex items-start gap-3">
                <Smartphone className="w-5 h-5 text-muted-foreground flex-shrink-0 mt-0.5" />
                <div>
                  <h4 className="font-medium text-sm mb-1">Mobile Preview</h4>
                  <p className="text-xs text-muted-foreground">
                    This special will appear at the top of the mobile menu for all nearby users.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
};

export default AdminSpecials;
