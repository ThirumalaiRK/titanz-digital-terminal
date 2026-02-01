import { useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import {
  ClipboardList,
  History,
  UtensilsCrossed,
  BarChart3,
  Settings,
  Flame,
  ShoppingCart,
  Gift,
  X,
  Image,
  LogOut,
  Smartphone,
  QrCode
} from 'lucide-react';
import { toast } from 'sonner';
import { cn } from '@/lib/utils';
import { supabase } from '@/lib/supabase';
import { APP_VERSION } from '@/lib/version';

const navItems = [
  { icon: ClipboardList, label: 'Live Orders', path: '/admin/live' },
  { icon: History, label: 'Order History', path: '/admin/history' },
  { icon: UtensilsCrossed, label: 'Menu Items', path: '/admin/menu' },
  { icon: BarChart3, label: 'Analytics', path: '/admin/analytics' },
  { icon: Gift, label: 'Loyalty', path: '/admin/loyalty' },
  { icon: Image, label: 'Promos', path: '/admin/promos' },
  { icon: QrCode, label: 'Total QR', path: '/admin/qr' },
  { icon: Smartphone, label: 'Devices', path: '/admin/devices' },
];

interface AdminSidebarProps {
  className?: string;
  onNavigate?: () => void;
}

const AdminSidebar = ({ className, onNavigate }: AdminSidebarProps) => {
  const location = useLocation();
  const [storeOnline, setStoreOnline] = useState(true);
  const [storeName, setStoreName] = useState('Chicken Co.');

  useEffect(() => {
    const fetchStatus = async () => {
      const { data } = await supabase
        .from('store_settings')
        .select('is_store_online, store_name')
        .single();

      if (data) {
        setStoreOnline(data.is_store_online);
        setStoreName(data.store_name || 'TITANZ');
      }
    };
    fetchStatus();

    const channel = supabase
      .channel('store_status_changes')
      .on('postgres_changes', {
        event: 'UPDATE',
        schema: 'public',
        table: 'store_settings'
      }, (payload) => {
        setStoreOnline(payload.new.is_store_online);
        if (payload.new.store_name) setStoreName(payload.new.store_name);
      })
      .subscribe();

    return () => { supabase.removeChannel(channel); };
  }, []);

  return (
    <aside className={cn("w-64 bg-[#0d0a0a] border-r border-white/5 flex flex-col h-full shadow-[20px_0_40px_rgba(0,0,0,0.4)] transition-all duration-500", className)}>
      {/* Logo / Brand Module */}
      <div className="p-8 landscape:p-4 border-b border-white/5 flex flex-col gap-4 bg-gradient-to-br from-[#ff4444]/10 via-transparent to-transparent shrink-0">
        <Link to="/admin" className="flex items-center gap-4 group" onClick={onNavigate}>
          <div className="relative">
            <div className="absolute inset-0 bg-[#ff4444] blur-xl opacity-20 group-hover:opacity-40 transition-opacity" />
            <div className="w-12 h-12 landscape:w-10 landscape:h-10 bg-[#1a1717] rounded-2xl flex items-center justify-center shadow-2xl transition-all duration-500 group-hover:scale-110 group-hover:rotate-3 border border-white/10 p-2 relative z-10">
              <img src="/pwa-icon.png" alt="Logo" className="w-full h-full object-contain brightness-125" />
            </div>
          </div>
          <div className="flex flex-col">
            <span className="font-display font-black text-xl text-white tracking-tighter uppercase italic leading-none">{storeName}</span>
            <span className="text-[9px] text-[#ff4444] font-black tracking-[0.2em] uppercase mt-1 opacity-80">Digital Core</span>
          </div>
        </Link>
      </div>

      {/* Navigation - Scrollable Content */}
      <nav className="flex-1 px-4 py-8 landscape:p-4 overflow-y-auto no-scrollbar space-y-10">
        <div>
          <p className="text-[10px] text-gray-600 font-black uppercase tracking-[0.3em] mb-6 px-4">Main Navigation</p>
          <ul className="space-y-2">
            {navItems.map((item) => {
              const isActive = location.pathname === item.path || (item.path === '/admin/live' && (location.pathname === '/admin' || location.pathname === '/admin/'));
              return (
                <li key={item.path}>
                  <Link
                    to={item.path}
                    onClick={onNavigate}
                    className={cn(
                      'flex items-center gap-4 px-4 py-3.5 rounded-2xl font-black text-xs transition-all duration-300 group relative overflow-hidden uppercase tracking-widest italic',
                      isActive
                        ? 'text-white translate-x-1'
                        : 'text-gray-500 hover:text-white hover:bg-white/[0.03]'
                    )}
                  >
                    {isActive && (
                      <>
                        <div className="absolute inset-0 bg-gradient-to-r from-[#ff4444] to-[#d43535]" />
                        <div className="absolute inset-0 bg-gradient-to-t from-black/20 to-transparent" />
                        <div className="absolute right-0 top-0 bottom-0 w-1.5 bg-white/20" />
                      </>
                    )}
                    <item.icon className={cn("w-4 h-4 transition-all relative z-10", isActive ? "text-white scale-110" : "text-gray-600 group-hover:text-white group-hover:scale-110")} />
                    <span className="relative z-10">{item.label}</span>
                  </Link>
                </li>
              );
            })}
          </ul>
        </div>

        <div>
          <p className="text-[10px] text-gray-600 font-black uppercase tracking-[0.3em] mb-6 px-4">System</p>
          <ul className="space-y-2">
            <li>
              <Link
                to="/admin/settings"
                onClick={onNavigate}
                className={cn(
                  "flex items-center gap-4 px-4 py-3.5 rounded-2xl font-black text-xs transition-all duration-300 group uppercase tracking-widest italic",
                  location.pathname.startsWith('/admin/settings')
                    ? 'bg-white text-black shadow-xl shadow-white/5 translate-x-1'
                    : 'text-gray-500 hover:text-white hover:bg-white/[0.03]'
                )}
              >
                <Settings className={cn("w-4 h-4 transition-all", location.pathname.startsWith('/admin/settings') ? 'text-black scale-110' : 'text-gray-600 group-hover:text-white group-hover:scale-110')} />
                <span>Settings</span>
              </Link>
            </li>
          </ul>
        </div>
      </nav>

      {/* Bottom Footer Module */}
      <div className="p-6 landscape:p-4 border-t border-white/5 space-y-6 bg-gradient-to-t from-black/40 to-transparent shrink-0">
        {/* Terminal Status Module */}
        <div className="bg-[#141212] rounded-[24px] p-4 border border-white/5 relative overflow-hidden group transition-all hover:border-[#ff4444]/30 shadow-2xl">
          <div className={cn(
            "absolute inset-0 opacity-[0.05] transition-all duration-700 blur-2xl",
            storeOnline ? "bg-green-500 animate-pulse" : "bg-red-500 animate-pulse"
          )} />
          <div className="flex items-center justify-between relative z-10">
            <div className="flex items-center gap-3">
              <div className={cn(
                "w-10 h-10 rounded-2xl flex items-center justify-center transition-all duration-500",
                storeOnline
                  ? "bg-green-500/10 text-green-500 shadow-[0_0_20px_rgba(34,197,94,0.2)]"
                  : "bg-red-500/10 text-red-500 shadow-[0_0_20px_rgba(239,68,68,0.2)]"
              )}>
                <Flame className={cn("w-5 h-5", storeOnline && "animate-pulse")} fill="currentColor" />
              </div>
              <div className="flex flex-col">
                <span className="font-black text-[10px] text-gray-500 uppercase tracking-widest">Protocol</span>
                <span className={cn(
                  'text-[11px] font-black uppercase tracking-[0.2em] italic',
                  storeOnline ? 'text-green-500' : 'text-red-500'
                )}>
                  {storeOnline ? 'Active' : 'Standby'}
                </span>
              </div>
            </div>
            <div className={cn(
              "w-2 h-2 rounded-full",
              storeOnline ? "bg-green-500 shadow-[0_0_10px_#22c55e]" : "bg-red-500 shadow-[0_0_10px_#ef4444]"
            )} />
          </div>
        </div>

        {/* Enhanced Logout */}
        <button
          onClick={async () => {
            const confirmed = window.confirm("Terminate administrative session?");
            if (!confirmed) return;
            await supabase.auth.signOut();
            toast.info("Session Terminated", { icon: <X className="w-4 h-4 text-red-500" /> });
            window.location.href = '/admin/login';
          }}
          className="w-full flex items-center justify-between px-6 py-4 rounded-2xl font-black text-[10px] text-gray-500 hover:text-red-500 hover:bg-red-500/5 transition-all group uppercase tracking-[0.3em] italic border border-transparent hover:border-red-500/10"
        >
          <div className="flex items-center gap-4">
            <LogOut className="w-4 h-4 group-hover:-translate-x-1 transition-transform" />
            <span>End Session</span>
          </div>
          <p className="text-[8px] opacity-0 group-hover:opacity-40 transition-opacity">V-{APP_VERSION}</p>
        </button>
      </div>
    </aside>
  );
};

export default AdminSidebar;
