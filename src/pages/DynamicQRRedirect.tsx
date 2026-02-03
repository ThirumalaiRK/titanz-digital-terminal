import { useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { supabase } from '@/lib/supabase';
import { Loader2, AlertTriangle } from 'lucide-react';

const DynamicQRRedirect = () => {
    const { id } = useParams();
    const navigate = useNavigate();

    useEffect(() => {
        const resolveQR = async () => {
            if (!id) return;

            try {
                // 1. Fetch QR Data
                const { data, error } = await supabase
                    .from('qr_codes')
                    .select('*')
                    .eq('id', id)
                    .single();

                if (error || !data) {
                    console.error("QR Lookup Error:", error);
                    return; // Will show fallback UI
                }

                // 2. Increment Scan Count (Fire & Forget)
                await supabase.rpc('increment_qr_scan', { qr_id: id }); // Fallback to raw update if RPC specific missing
                // Or standard update:
                await supabase
                    .from('qr_codes')
                    .update({ scan_count: (data.scan_count || 0) + 1 })
                    .eq('id', id);

                // 3. Redirect
                // If internal route (starts with /), use navigate
                // If external (http), use window.location
                if (data.target_url.startsWith('/')) {
                    navigate(data.target_url, { replace: true });
                } else if (data.target_url.startsWith('http')) {
                    window.location.replace(data.target_url);
                } else {
                    // Fallback assume https
                    window.location.replace(`https://${data.target_url}`);
                }

            } catch (err) {
                console.error("Redirect Error:", err);
            }
        };

        resolveQR();
    }, [id, navigate]);

    return (
        <div className="fixed inset-0 bg-black flex flex-col items-center justify-center p-4 text-center">
            {/* Loading State */}
            <div className="animate-in fade-in zoom-in duration-300 flex flex-col items-center gap-6">
                <div className="relative">
                    <div className="w-16 h-16 rounded-full border-4 border-white/10 border-t-[#ff4444] animate-spin" />
                    <div className="absolute inset-0 flex items-center justify-center">
                        <div className="w-8 h-8 bg-white/10 rounded-full animate-pulse" />
                    </div>
                </div>
                <h2 className="text-white text-xl font-black italic uppercase tracking-tighter">TITANZ</h2>
                <p className="text-gray-500 text-xs font-bold uppercase tracking-widest animate-pulse">Redirecting you...</p>
            </div>
        </div>
    );
};

export default DynamicQRRedirect;
