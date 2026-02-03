import { useEffect } from "react";
import { supabase } from "@/lib/supabase";
import { toast } from "sonner";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { CartProvider } from "@/contexts/CartContext";
import Welcome from "./pages/Welcome";
import Index from "./pages/Index";
import Menu from "./pages/Menu";
import Cart from "./pages/Cart";
import Checkout from "./pages/Checkout";
import Payment from "./pages/Payment";
import OrderTracking from "./pages/OrderTracking";
import ThankYou from "./pages/ThankYou";
import Loyalty from "./pages/Loyalty";
import Orders from "./pages/Orders";
import NotFound from "./pages/NotFound";
import AnimationShowcase from "./pages/AnimationShowcase";
import DynamicQRRedirect from "./pages/DynamicQRRedirect";

// Admin pages
import AdminLogin from "./pages/admin/AdminLogin";
import RequireAdmin from "./components/admin/RequireAdmin";
import AdminLiveOrders from "./pages/admin/AdminLiveOrders";
import AdminOrderHistory from "./pages/admin/AdminOrderHistory";
import AdminMenuItems from "./pages/admin/AdminMenuItems";
import AdminAnalytics from "./pages/admin/AdminAnalytics";
import AdminSettings from "@/pages/admin/AdminSettings";
import AdminSpecials from "./pages/admin/AdminSpecials";
import AdminLoyalty from "./pages/admin/AdminLoyalty";
import AdminLoyaltyScanner from "./pages/admin/AdminLoyaltyScanner";
import AdminPromoManager from "./pages/admin/AdminPromoManager";
import AdminDevices from "./pages/admin/AdminDevices";
import AdminQRGenerator from "./pages/admin/AdminQRGenerator";
import BottomNav from "./components/BottomNav";
import { CacheBuster } from "./components/CacheBuster";
import { PWAInstallPrompt } from "@/components/PWAInstallPrompt";

const queryClient = new QueryClient();

const App = () => {
  useEffect(() => {
    const checkConnection = async () => {
      const { error } = await supabase.from('store_settings').select('id').limit(1);
      if (error) {
        console.error("Supabase connection error:", error);
        toast.error("Database Connection Failed", {
          description: "Could not connect to Supabase. Check .env configuration.",
          duration: 5000,
        });
      } else {
        console.log("Supabase connected successfully");
      }
    };

    checkConnection();
  }, []);

  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <CartProvider>
          <PWAInstallPrompt />
          <Sonner position="top-center" visibleToasts={1} duration={3000} closeButton swipeDirections={['left', 'right', 'top']} />
          <BrowserRouter future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
            <CacheBuster />
            <Routes>
              {/* Customer Routes */}
              <Route path="/" element={<Welcome />} />
              <Route path="/home" element={<Index />} />
              <Route path="/menu" element={<Menu />} />
              <Route path="/cart" element={<Cart />} />
              <Route path="/checkout" element={<Checkout />} />
              <Route path="/payment" element={<Payment />} />
              <Route path="/order-tracking" element={<OrderTracking />} />
              <Route path="/thank-you" element={<ThankYou />} />
              <Route path="/loyalty" element={<Loyalty />} />
              <Route path="/orders" element={<Orders />} />
              <Route path="/animations" element={<AnimationShowcase />} />

              {/* Dynamic QR Handler */}
              <Route path="/q/:id" element={<DynamicQRRedirect />} />

              {/* Admin Auth */}
              <Route path="/admin/login" element={<AdminLogin />} />

              {/* Protected Admin Routes */}
              <Route path="/admin" element={<Navigate to="/admin/live" replace />} />
              <Route path="/admin/live" element={<RequireAdmin><AdminLiveOrders /></RequireAdmin>} />
              <Route path="/admin/history" element={<RequireAdmin><AdminOrderHistory /></RequireAdmin>} />
              <Route path="/admin/menu" element={<RequireAdmin><AdminMenuItems /></RequireAdmin>} />
              <Route path="/admin/analytics" element={<RequireAdmin><AdminAnalytics /></RequireAdmin>} />
              <Route path="/admin/settings" element={<RequireAdmin><AdminSettings /></RequireAdmin>} />
              <Route path="/admin/specials" element={<RequireAdmin><AdminSpecials /></RequireAdmin>} />
              <Route path="/admin/loyalty" element={<RequireAdmin><AdminLoyalty /></RequireAdmin>} />
              <Route path="/admin/loyalty/scanner" element={<RequireAdmin><AdminLoyaltyScanner /></RequireAdmin>} />
              <Route path="/admin/promos" element={<RequireAdmin><AdminPromoManager /></RequireAdmin>} />
              <Route path="/admin/devices" element={<RequireAdmin><AdminDevices /></RequireAdmin>} />
              <Route path="/admin/qr" element={<RequireAdmin><AdminQRGenerator /></RequireAdmin>} />

              {/* Catch-all */}
              <Route path="*" element={<NotFound />} />
            </Routes>
            <BottomNav />
          </BrowserRouter>
        </CartProvider>
      </TooltipProvider>
    </QueryClientProvider>
  );
};

export default App;
