import { useNavigate } from 'react-router-dom';
import { useState, useEffect } from 'react';
import { supabase } from '@/lib/supabase';
import { Menu, Flame, Camera, Music, Globe, AlertTriangle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useFadeIn, useScaleIn } from '@/hooks/useGsapAnimations';
import CustomerHeader from '@/components/CustomerHeader';

const Welcome = () => {
    const navigate = useNavigate();
    const [isStoreOnline, setIsStoreOnline] = useState(true);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchStoreStatus = async () => {
            const { data } = await supabase
                .from('store_settings')
                .select('is_store_online')
                .single();
            if (data) {
                setIsStoreOnline(data.is_store_online);
            }
            setLoading(false);
        };
        fetchStoreStatus();
    }, []);

    // GSAP Animation Refs
    const logoRef = useScaleIn(1, 0.3);
    const titleRef = useFadeIn(0.8, 0.5);
    const taglineRef = useFadeIn(0.8, 0.7);
    const ctaRef = useFadeIn(0.8, 0.9);
    const trendingRef = useFadeIn(0.8, 1.1);
    const socialRef = useFadeIn(0.8, 1.3);

    return (
        <div className="min-h-screen bg-[#0a0a0a] relative overflow-hidden">
            {/* Ambient Glow Effects */}
            <div className="absolute top-1/4 left-1/2 -translate-x-1/2 w-96 h-96 bg-[#ff4444]/20 rounded-full blur-[150px]" />
            <div className="absolute bottom-1/4 left-1/2 -translate-x-1/2 w-64 h-64 bg-[#ff6644]/10 rounded-full blur-[120px]" />

            {/* Diagonal Pattern Background */}
            <div className="absolute inset-0 opacity-10">
                <div className="w-full h-full" style={{
                    backgroundImage: 'repeating-linear-gradient(45deg, transparent, transparent 35px, rgba(255,68,68,0.1) 35px, rgba(255,68,68,0.1) 70px)',
                }} />
            </div>

            {/* Header */}
            <CustomerHeader transparent />

            {/* Main Content - Increased bottom padding for breathing room */}
            <div className="relative z-10 flex flex-col items-center justify-center min-h-[calc(100vh-88px)] px-6 pb-20">
                {/* Logo Circle */}
                <div ref={logoRef} className="mb-6 relative group">
                    {/* Outer Rotating Ring (Loop Animation) */}
                    <div className="absolute -inset-4 rounded-full border-2 border-transparent border-t-[#ff4444] border-r-[#ff4444]/30 w-72 h-72 animate-[spin_8s_linear_infinite] opacity-80" />

                    {/* Inner Rotating Ring (Counter-Clockwise) */}
                    <div className="absolute -inset-1 rounded-full border border-transparent border-b-[#ff8844] border-l-[#ff8844]/30 w-[16.5rem] h-[16.5rem] animate-[spin_6s_linear_infinite_reverse] opacity-60" />

                    {/* Pulsing Glow Background */}
                    <div className="absolute inset-0 rounded-full bg-[#ff4444]/20 blur-3xl animate-pulse" />

                    {/* Main Logo Container */}
                    <div className="relative w-64 h-64 rounded-full bg-gradient-to-br from-[#1a1a1a] to-[#0a0a0a] border border-[#333] flex items-center justify-center shadow-2xl overflow-hidden group-hover:scale-105 transition-transform duration-500">
                        {/* Background Gradient Mesh */}
                        <div className="absolute inset-0 bg-gradient-to-tr from-[#ff4444]/10 to-transparent opacity-50" />

                        {/* Logo Image - Translated slightly down for optical balance */}
                        <img
                            src="/pwa-icon.png"
                            alt="TITANZ CENTRAL"
                            className="w-48 h-48 object-contain drop-shadow-[0_0_15px_rgba(255,68,68,0.5)] z-10 animate-float translate-y-1"
                        />
                    </div>
                </div>

                {/* Title - Tighter vertical stack with scaling font to prevent cutoff */}
                <div ref={titleRef} className="text-center mb-8 relative w-full px-2">
                    {/* Text Glow Behind */}
                    <div className="absolute inset-0 blur-2xl bg-[#ff4444]/15 -z-10" />
                    <h1 className="font-display font-black text-[12vw] sm:text-[3.5rem] leading-[0.9] tracking-tight uppercase italic flex flex-col items-center gap-0 w-full">
                        <span className="text-white drop-shadow-xl w-full">TITANZ</span>
                        <span className="text-gradient-fire drop-shadow-[0_4px_10px_rgba(255,68,68,0.5)] w-full">CHICKEN</span>
                    </h1>
                </div>

                {/* Tagline - Flex centered, single line, responsive text */}
                <div ref={taglineRef} className="mb-12 w-full flex justify-center">
                    <div className="flex items-center justify-center gap-2 sm:gap-3 text-white/60 text-[10px] sm:text-xs font-bold tracking-[0.2em] sm:tracking-[0.4em] uppercase bg-black/40 backdrop-blur-md px-4 sm:px-6 py-2 rounded-full border border-white/5 whitespace-nowrap max-w-full overflow-hidden">
                        <span className="w-1.5 h-1.5 rounded-full bg-[#ff4444] animate-pulse shrink-0" />
                        <span className="pt-[1px] truncate">CRISPY · JUICY · LEGENDARY</span>
                        <span className="w-1.5 h-1.5 rounded-full bg-[#ff4444] animate-pulse shrink-0" />
                    </div>
                </div>

                {/* CTA Buttons - Reduced height, aligned icons */}
                <div ref={ctaRef} className="w-full max-w-xs space-y-4 mb-10">
                    {!isStoreOnline ? (
                        <div className="bg-red-500/10 border border-red-500/30 rounded-2xl p-6 text-center animate-in fade-in zoom-in duration-500">
                            <div className="w-12 h-12 bg-red-500/20 rounded-full flex items-center justify-center mx-auto mb-3">
                                <AlertTriangle className="w-6 h-6 text-red-500" />
                            </div>
                            <h3 className="text-white font-black italic uppercase italic tracking-tighter text-lg">Currently Closed</h3>
                            <p className="text-gray-500 text-[10px] font-bold uppercase tracking-widest mt-1">We're not accepting orders right now. Check back soon!</p>
                        </div>
                    ) : (
                        <Button
                            onClick={() => navigate('/menu')}
                            className="w-full btn-fire text-white font-display font-bold italic tracking-wide h-13 py-0 rounded-xl text-xl shadow-[0_0_30px_rgba(255,68,68,0.4)] hover:shadow-[0_0_50px_rgba(255,68,68,0.6)] border border-[#ff4444]/50 group relative overflow-hidden"
                        >
                            <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent translate-x-[-200%] group-hover:animate-[shimmer_1.5s_infinite]" />
                            <span className="relative flex items-center justify-center gap-2">
                                START FEAST <Flame className="w-5 h-5 fill-current animate-pulse mb-0.5" />
                            </span>
                        </Button>
                    )}
                    <Button
                        onClick={() => navigate('/menu')}
                        variant="outline"
                        className="w-full bg-white/5 backdrop-blur-sm border-[#333] hover:bg-white/10 hover:border-white/20 text-white font-display tracking-widest h-12 rounded-xl transition-all uppercase text-sm"
                    >
                        VIEW FULL MENU
                    </Button>
                </div>

                {/* Trending Now - Vertically centered inner elements */}
                <div ref={trendingRef} className="w-full max-w-sm mb-8">
                    <div className="card-glow rounded-xl p-4 text-center relative overflow-hidden group flex flex-col items-center justify-center">
                        <div className="absolute right-4 top-1/2 -translate-y-1/2 opacity-10 group-hover:opacity-20 transition-opacity">
                            <Flame className="w-12 h-12 text-[#ff4444] transform rotate-12" />
                        </div>
                        <div className="text-[#ff8844] text-[10px] font-black uppercase tracking-widest mb-1 flex justify-center items-center gap-2">
                            <span className="w-1 h-1 rounded-full bg-[#ff8844]" /> TRENDING NOW <span className="w-1 h-1 rounded-full bg-[#ff8844]" />
                        </div>
                        <div className="text-white text-sm font-medium italic relative z-10">
                            "The <span className="text-[#ff4444]">Inferno Wings</span> just sold out!"
                        </div>
                    </div>
                </div>

                {/* Social Icons - Bottom aligned */}
                <div ref={socialRef} className="flex items-center gap-6 mb-8">
                    {[Camera, Music, Globe].map((Icon, idx) => (
                        <button key={idx} className="w-12 h-12 rounded-full bg-[#1a1a1a] border border-[#333] hover:border-[#ff4444] hover:bg-[#ff4444]/10 hover:shadow-[0_0_15px_rgba(255,68,68,0.3)] flex items-center justify-center transition-all duration-300 group">
                            <Icon className="w-5 h-5 text-gray-500 group-hover:text-[#ff4444] transition-colors" />
                        </button>
                    ))}
                </div>

                {/* Footer Text */}
                <div className="text-center opacity-50">
                    <p className="text-[10px] tracking-[0.3em] font-display text-white">
                        STREET FOOD REDEFINED. EST. 2024.
                    </p>
                </div>
            </div>
        </div>
    );
};

export default Welcome;
