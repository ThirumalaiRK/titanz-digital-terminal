import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Flame, Menu as MenuIcon, ShoppingCart, Star } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useCart } from '@/contexts/CartContext';
import { useFadeIn, useGenericGsap, useScaleIn } from '@/hooks/useGsapAnimations';
import gsap from 'gsap';

const Index = () => {
  const navigate = useNavigate();
  const { totalItems } = useCart();

  // Animation Refs
  const containerRef = useFadeIn(1, 0);
  const centralCircleRef = useScaleIn(1.2, 0.2);
  const titleRef = useGenericGsap((el) => {
    gsap.fromTo(el,
      { y: 50, opacity: 0 },
      { y: 0, opacity: 1, duration: 0.8, ease: 'power3.out', delay: 0.4 }
    );
  });
  const buttonsRef = useGenericGsap((el) => {
    gsap.fromTo(el,
      { y: 30, opacity: 0 },
      { y: 0, opacity: 1, duration: 0.8, ease: 'power3.out', delay: 0.6 }
    );
  });
  const trendingRef = useGenericGsap((el) => {
    gsap.fromTo(el,
      { y: 20, opacity: 0 },
      { y: 0, opacity: 1, duration: 0.8, ease: 'power3.out', delay: 0.8 }
    );
  });

  return (
    <div ref={containerRef} className="min-h-screen bg-[#0a0a0a] text-white overflow-hidden relative pb-24">
      {/* Background Gradient Mesh */}
      <div className="absolute inset-0 z-0 opacity-20 pointer-events-none">
        <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-red-900/40 rounded-full blur-[120px] -translate-y-1/2 translate-x-1/2"></div>
        <div className="absolute bottom-0 left-0 w-[500px] h-[500px] bg-[#ff4444]/10 rounded-full blur-[100px] translate-y-1/2 -translate-x-1/2"></div>
      </div>

      {/* Header */}
      <header className="fixed top-0 left-0 right-0 z-50 px-6 py-6 landscape:py-3 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <img
            src="/pwa-icon.png"
            alt="TITANZ"
            className="w-8 h-8 object-contain"
          />
          <span className="font-display font-bold text-xl tracking-wider">TITANZ</span>
        </div>
        <button className="p-2 hover:bg-white/10 rounded-full transition-colors">
          <MenuIcon className="w-6 h-6 text-white" />
        </button>
      </header>

      {/* Main Content */}
      <main className="relative z-10 flex flex-col landscape:flex-row items-center justify-center landscape:justify-around min-h-screen px-6 pt-20 landscape:pt-12 gap-8 landscape:gap-4">

        {/* Central Graphic */}
        <div ref={centralCircleRef} className="relative mb-12 landscape:mb-0">
          {/* Outer Glow */}
          <div className="absolute inset-0 bg-[#ff4444] blur-[60px] opacity-40 rounded-full"></div>

          {/* Main Circle */}
          <div className="w-64 h-64 md:w-80 md:h-80 landscape:w-56 landscape:h-56 rounded-full bg-gradient-to-b from-[#ff1a1a] via-[#cc0000] to-[#800000] flex flex-col items-center justify-center relative shadow-[0_0_50px_rgba(220,20,60,0.6)] border border-red-500/30">

            {/* Inner Highlight */}
            <div className="absolute top-4 inset-x-4 h-1/2 bg-white/10 rounded-full blur-xl"></div>

            {/* Central Logo */}
            <div className="mb-3 landscape:mb-1 drop-shadow-2xl filter z-10 transform hover:scale-105 transition-transform duration-500">
              <img
                src="/pwa-icon.png"
                alt="Titanz Logo"
                className="w-28 h-28 md:w-36 md:h-36 landscape:w-24 landscape:h-24 object-contain drop-shadow-[0_10px_10px_rgba(0,0,0,0.5)]"
              />
            </div>

            {/* Central Text inside Circle */}
            <div className="text-center z-10">
              <h2 className="font-display font-bold text-2xl md:text-3xl landscape:text-xl text-white tracking-widest drop-shadow-md">CENTRAL</h2>
              <p className="text-[10px] md:text-xs font-medium text-white/80 tracking-[0.2em] uppercase">Firey Bigorder</p>
            </div>
          </div>
        </div>

        {/* Right Side Info (Title & Buttons for Landscape) */}
        <div className="flex flex-col items-center landscape:items-start text-center landscape:text-left z-10">
          {/* Typography */}
          <div ref={titleRef} className="text-center landscape:text-left mb-10 landscape:mb-6 space-y-2">
            <h1 className="font-display font-black italic text-5xl md:text-6xl landscape:text-5xl tracking-tight leading-none">
              TITANZ FRIED <br />
              <span className="text-[#ff4444]">CHICKEN</span>
            </h1>
            <div className="flex items-center justify-center landscape:justify-start gap-3 text-xs md:text-sm text-gray-400 font-medium tracking-[0.3em] uppercase pt-4">
              <span>Crispy</span>
              <span className="w-1 h-1 bg-[#ff4444] rounded-full"></span>
              <span>Juicy</span>
              <span className="w-1 h-1 bg-[#ff4444] rounded-full"></span>
              <span>Legendary</span>
            </div>
          </div>

          {/* Action Buttons */}
          <div ref={buttonsRef} className="w-full max-w-sm space-y-4 mb-10">
            <Button
              onClick={() => navigate('/menu')}
              className="w-full bg-[#ff4444] hover:bg-[#ff3333] text-white font-bold text-lg h-14 rounded-full shadow-lg shadow-red-600/20 group relative overflow-hidden"
            >
              <span className="relative z-10 flex items-center justify-center gap-2">
                START FEAST <Flame className="w-5 h-5 fill-current" />
              </span>
            </Button>

            <Button
              onClick={() => navigate('/menu')}
              variant="outline"
              className="w-full border-2 border-[#333] hover:bg-white/5 bg-transparent text-white font-bold text-lg h-14 rounded-full"
            >
              VIEW MENU
            </Button>
          </div>

          {/* Trending Notification */}
          <div ref={trendingRef} className="w-full max-w-sm">
            <div className="bg-[#111] border border-[#222] rounded-3xl p-4 flex flex-col items-center justify-center text-center backdrop-blur-sm bg-opacity-80">
              <h3 className="text-[#ff4444] text-xs font-bold uppercase tracking-widest mb-1">Trending Now</h3>
              <p className="text-sm text-gray-300 font-medium">"The Inferno Wings just sold out!"</p>
            </div>
          </div>

        </div>

      </main>
    </div>
  );
};

export default Index;
