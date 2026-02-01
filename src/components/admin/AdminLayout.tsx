import { ReactNode, useState, useEffect } from 'react';
import { Bell, Clock, Menu } from 'lucide-react';
import AdminSidebar from './AdminSidebar';
import StoreStatusToggle from './StoreStatusToggle';
import SyncStatusIndicator from './SyncStatusIndicator';
import RecoveryOverlay from './RecoveryOverlay';
import { AdminNotifications } from './AdminNotifications';
import { Button } from '@/components/ui/button';
import {
  Sheet,
  SheetContent,
  SheetTrigger,
  SheetTitle,
  SheetDescription,
} from '@/components/ui/sheet';

interface AdminLayoutProps {
  children: ReactNode;
  title: string;
}

const AdminLayout = ({ children, title }: AdminLayoutProps) => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [showRecovery, setShowRecovery] = useState(false);

  useEffect(() => {
    const hasRecovered = sessionStorage.getItem('admin_recovered');
    if (!hasRecovered) {
      setShowRecovery(true);
      const timer = setTimeout(() => {
        sessionStorage.setItem('admin_recovered', 'true');
      }, 5000);
      return () => clearTimeout(timer);
    }
  }, []);

  const currentTime = new Date().toLocaleTimeString('en-US', {
    hour: 'numeric',
    minute: '2-digit',
    hour12: true,
  });

  return (
    <div className="min-h-screen bg-[#0a0a0a]">
      {showRecovery && <RecoveryOverlay />}

      {/* Desktop Sidebar - Breakthrough breakpoint at 1200px for larger tablets */}
      <div className="hidden min-[1200px]:block fixed left-0 top-0 bottom-0 z-50">
        <AdminSidebar className="w-[280px]" />
      </div>

      {/* Main Content */}
      <div className="min-[1200px]:pl-[280px] transition-all duration-300">
        {/* Top Header */}
        <header className="sticky top-0 z-40 bg-[#0a0a0a]/80 backdrop-blur-2xl border-b border-[#2a2a2a] h-16 md:h-24 flex items-center">
          <div className="w-full flex items-center justify-between px-4 md:px-8 gap-3 md:gap-6">

            {/* Left Side: Menu + Title */}
            <div className="flex items-center gap-2 md:gap-4 min-w-0 flex-1">
              {/* Mobile Menu Trigger */}
              <Sheet open={mobileMenuOpen} onOpenChange={setMobileMenuOpen}>
                <SheetTrigger asChild>
                  <Button variant="ghost" size="icon" className="min-[1200px]:hidden text-white hover:bg-[#1f1f1f] w-10 h-10 md:w-12 md:h-12 rounded-2xl shrink-0 border border-[#2a2a2a]">
                    <Menu className="w-5 h-5 md:w-6 md:h-6" />
                  </Button>
                </SheetTrigger>
                <SheetContent side="left" className="p-0 border-r border-[#2a2a2a] bg-[#181515] w-[280px]">
                  <SheetTitle className="sr-only">Admin Navigation</SheetTitle>
                  <SheetDescription className="sr-only">Navigation menu for admin dashboard</SheetDescription>
                  <AdminSidebar className="w-full border-none" onNavigate={() => setMobileMenuOpen(false)} />
                </SheetContent>
              </Sheet>

              <div className="flex flex-col min-w-0 overflow-hidden">
                <h1 className="font-display font-black text-xs md:text-2xl text-white uppercase italic tracking-tighter truncate">
                  {title}
                </h1>
                <p className="hidden md:block text-[10px] text-gray-500 font-bold tracking-[0.2em] uppercase mt-0.5">Secure Terminal Active</p>
              </div>
            </div>

            {/* Right Side: Responsive Status Stack */}
            <div className="flex items-center gap-1.5 md:gap-4 shrink-0">

              {/* Sync Status */}
              <SyncStatusIndicator />

              {/* Clock - Adaptive sizing */}
              <div className="hidden xs:flex items-center gap-2 bg-[#1f1f1f] rounded-xl px-2.5 md:px-4 py-1.5 md:py-2.5 text-[10px] md:text-xs text-gray-400 border border-[#2a2a2a] transition-all hover:border-white/10">
                <Clock className="w-3.5 h-3.5 text-[#ff4444]" />
                <span className="font-black tracking-widest uppercase">{currentTime}</span>
              </div>

              {/* Store Status Toggle */}
              <StoreStatusToggle />

              {/* Notifications */}
              <AdminNotifications />
            </div>
          </div>
        </header>

        {/* Page Content */}
        <main className="p-4 md:p-10 max-w-[1800px] mx-auto">
          {children}
        </main>
      </div>
    </div>
  );
};

export default AdminLayout;
