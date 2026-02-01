
import { useEffect } from "react";
import { supabase } from "@/lib/supabase";
import { toast } from "sonner";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { CacheBuster } from "./components/CacheBuster";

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
import NotFound from "./pages/NotFound";

const queryClient = new QueryClient();

const AdminApp = () => {
    useEffect(() => {
        // Basic connection check
        const checkConnection = async () => {
            const { error } = await supabase.from('store_settings').select('id').limit(1);
            if (error) {
                console.error("Supabase connection error:", error);
                toast.error("Database Connection Failed");
            }
        };
        checkConnection();
    }, []);

    return (
        <QueryClientProvider client={queryClient}>
            <TooltipProvider>
                <Sonner position="top-right" duration={4000} closeButton />
                <BrowserRouter>
                    <CacheBuster />
                    <Routes>
                        {/* Admin Auth */}
                        <Route path="/admin/login" element={<AdminLogin />} />

                        {/* Redirect root /admin/ to /admin/live */}
                        <Route path="/admin" element={<Navigate to="/admin/live" replace />} />
                        <Route path="/" element={<Navigate to="/admin/live" replace />} />

                        {/* Protected Admin Routes */}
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
                </BrowserRouter>
            </TooltipProvider>
        </QueryClientProvider>
    );
};

export default AdminApp;
