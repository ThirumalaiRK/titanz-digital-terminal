
import { useState, useEffect } from 'react';
import { Smartphone, Plus, X, Share } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { secureStorage } from '@/lib/encryption';

export const PWAInstallPrompt = () => {
    const [isVisible, setIsVisible] = useState(false);
    const [deferredPrompt, setDeferredPrompt] = useState<any>(null);
    const [platform, setPlatform] = useState<'ios' | 'android' | 'other'>('other');

    useEffect(() => {
        // Detect Platform
        const userAgent = window.navigator.userAgent.toLowerCase();
        if (/iphone|ipad|ipod/.test(userAgent)) {
            setPlatform('ios');
        } else if (/android/.test(userAgent)) {
            setPlatform('android');
        }

        // Handle Android/Chrome Install Prompt
        const handleBeforeInstallPrompt = (e: any) => {
            e.preventDefault();
            setDeferredPrompt(e);

            // Show prompt after a short delay or specific condition
            const hasDismissed = secureStorage.getItem('pwa_prompt_dismissed');
            if (!hasDismissed) {
                setTimeout(() => setIsVisible(true), 5000);
            }
        };

        // Handle iOS "Add to Home" specific check
        // (iOS doesn't support 'beforeinstallprompt')
        const isStandalone = (window.navigator as any).standalone || window.matchMedia('(display-mode: standalone)').matches;
        if (!isStandalone && /iphone|ipad|ipod/.test(userAgent)) {
            const hasDismissed = secureStorage.getItem('pwa_prompt_dismissed');
            if (!hasDismissed) {
                setTimeout(() => setIsVisible(true), 10000);
            }
        }

        window.addEventListener('beforeinstallprompt', handleBeforeInstallPrompt);

        return () => window.removeEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
    }, []);

    const handleInstall = async () => {
        if (!deferredPrompt) return;

        deferredPrompt.prompt();
        const { outcome } = await deferredPrompt.userChoice;

        if (outcome === 'accepted') {
            console.log('User accepted the PWA install');
            setIsVisible(false);
        }
        setDeferredPrompt(null);
    };

    const dismissPrompt = () => {
        setIsVisible(false);
        secureStorage.setItem('pwa_prompt_dismissed', 'true');
    };

    if (!isVisible) return null;

    return (
        <div className="fixed bottom-24 left-4 right-4 z-[100] animate-in slide-in-from-bottom-10 duration-700">
            <div className="bg-[#1a1616] border border-white/10 rounded-[32px] p-6 shadow-2xl relative overflow-hidden">
                {/* Background Decor */}
                <div className="absolute top-0 right-0 w-32 h-32 bg-[#ff4444]/5 blur-3xl rounded-full" />

                <button
                    onClick={dismissPrompt}
                    className="absolute top-4 right-4 p-2 text-gray-500 hover:text-white"
                >
                    <X className="w-4 h-4" />
                </button>

                <div className="flex items-start gap-4">
                    <div className="w-14 h-14 bg-gradient-to-br from-[#ff4444] to-[#ff2222] rounded-2xl flex items-center justify-center shadow-lg shadow-red-900/40 shrink-0">
                        <Smartphone className="w-7 h-7 text-white" />
                    </div>

                    <div className="flex-1">
                        <h3 className="font-display font-black text-lg text-white italic leading-tight uppercase tracking-tighter">
                            Install Titanz App
                        </h3>
                        <p className="text-[11px] text-gray-400 font-bold uppercase tracking-wider mt-1 leading-relaxed">
                            {platform === 'ios'
                                ? "Tap 'Share' and then 'Add to Home Screen' for the fastest ordering experience."
                                : "Add Titanz to your home screen for instant access and secret discounts."}
                        </p>

                        <div className="mt-4 flex gap-3">
                            {platform === 'ios' ? (
                                <div className="flex items-center gap-2 bg-white/5 px-4 py-2 rounded-xl text-[10px] font-black uppercase text-white border border-white/5">
                                    <Share className="w-3 h-3 text-[#ff4444]" /> FOLLOW INSTRUCTIONS
                                </div>
                            ) : (
                                <Button
                                    onClick={handleInstall}
                                    className="bg-[#ff4444] hover:bg-[#ff3333] text-white rounded-xl h-9 px-6 text-[10px] font-black uppercase tracking-widest italic"
                                >
                                    <Plus className="w-3 h-3 mr-2" /> INSTALL NOW
                                </Button>
                            )}
                            <button
                                onClick={dismissPrompt}
                                className="text-[10px] font-black uppercase tracking-widest text-gray-500 hover:text-white px-2"
                            >
                                LATER
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};
