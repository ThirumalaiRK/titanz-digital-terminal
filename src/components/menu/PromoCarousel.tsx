import { useRef, useEffect, useCallback } from 'react';
import useEmblaCarousel from 'embla-carousel-react';
import { usePromoBanners } from '@/hooks/usePromoBanners';
import { cn } from '@/lib/utils';
import { Loader2 } from 'lucide-react';

const PromoCarousel = () => {
    const { banners, loading } = usePromoBanners();
    const [emblaRef, emblaApi] = useEmblaCarousel({ loop: true });

    const autoplayRef = useRef<NodeJS.Timeout | null>(null);

    const startAutoplay = useCallback(() => {
        if (autoplayRef.current) clearInterval(autoplayRef.current);
        autoplayRef.current = setInterval(() => {
            if (emblaApi) emblaApi.scrollNext();
        }, 5000);
    }, [emblaApi]);

    const stopAutoplay = useCallback(() => {
        if (autoplayRef.current) clearInterval(autoplayRef.current);
    }, []);

    useEffect(() => {
        if (emblaApi) {
            startAutoplay();
            emblaApi.on('pointerDown', stopAutoplay);
            emblaApi.on('pointerUp', startAutoplay);
        }
        return () => stopAutoplay();
    }, [emblaApi, startAutoplay, stopAutoplay]);

    // Filter only active and non-expired banners for customer view
    const activeBanners = banners.filter(b => {
        if (!b.is_active) return false;
        if (b.expires_at && new Date(b.expires_at) < new Date()) return false;
        return true;
    });

    if (loading) {
        return (
            <div className="w-full h-48 bg-[#1a1a1a] rounded-2xl animate-pulse flex items-center justify-center">
                <Loader2 className="w-8 h-8 text-[#ff4444] animate-spin" />
            </div>
        );
    }

    if (activeBanners.length === 0) {
        // Fallback to default static banner if no promos are active
        return (
            <div className="relative bg-gradient-to-br from-[#8b3a1a] to-[#4a1a0a] rounded-2xl overflow-hidden h-48">
                <img src="/hero-chicken-bucket.jpg" alt="Promo" className="w-full h-full object-cover opacity-60" onError={(e) => e.currentTarget.src = 'https://images.unsplash.com/photo-1562967963-ed7b6f6f560e?q=80&w=2070&auto=format&fit=crop'} />
                <div className="absolute inset-0 flex flex-col justify-center px-6">
                    <span className="inline-block bg-[#ff4444] text-white text-xs font-bold uppercase px-3 py-1 rounded-full mb-2 w-fit">Promo</span>
                    <h2 className="font-display font-bold text-2xl md:text-3xl text-white">Family Feast Special 20% Off</h2>
                </div>
            </div>
        );
    }

    return (
        <div className="overflow-hidden rounded-2xl border border-white/5" ref={emblaRef}>
            <div className="flex">
                {activeBanners.map((banner) => (
                    <div key={banner.id} className="relative flex-[0_0_100%] min-w-0 h-48 md:h-64">
                        {/* Background Image */}
                        <div className="absolute inset-0">
                            <img
                                src={banner.image_url || 'https://images.unsplash.com/photo-1513639776629-7b611312e9b3?q=80&w=2068&auto=format&fit=crop'}
                                alt={banner.headline}
                                className="w-full h-full object-cover hover:scale-105 transition-transform duration-700"
                            />
                            {/* Overlay Gradient */}
                            <div className="absolute inset-0 bg-gradient-to-r from-black/80 via-black/40 to-transparent" />
                        </div>

                        {/* Content */}
                        <div className="absolute inset-0 flex flex-col justify-center px-8 md:px-12 z-10 w-full md:w-2/3">
                            {banner.promo_code && (
                                <div className="mb-3">
                                    <span className="inline-block bg-[#ff4444] text-white text-[10px] md:text-xs font-black uppercase px-3 py-1.5 rounded-lg tracking-widest shadow-lg shadow-red-900/20">
                                        PROMO: {banner.promo_code}
                                    </span>
                                </div>
                            )}

                            <h2 className="font-display font-black italic text-2xl md:text-4xl text-white mb-2 leading-tight drop-shadow-lg">
                                {banner.headline}
                            </h2>

                            {banner.subtext && (
                                <p className="text-gray-200 text-sm md:text-base font-medium max-w-lg drop-shadow-md">
                                    {banner.subtext}
                                </p>
                            )}
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
};

export default PromoCarousel;
