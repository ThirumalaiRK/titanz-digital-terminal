import { useState, useEffect } from 'react';
import { ShieldCheck, Cloud, RefreshCw, CheckCircle2 } from 'lucide-react';
import { cn } from '@/lib/utils';

const RecoveryOverlay = () => {
    const [isVisible, setIsVisible] = useState(true);
    const [step, setStep] = useState(0);
    const [isClosing, setIsClosing] = useState(false);

    useEffect(() => {
        // This only runs once per session logically, but for demo/UX purposes 
        // we can trigger it if needed.
        const steps = [
            "Establishing secure connection...",
            "Authenticating terminal...",
            "Syncing live order queue...",
            "Verifying menu integrity...",
            "All systems set."
        ];

        const timer = setInterval(() => {
            setStep(prev => {
                if (prev < steps.length - 1) return prev + 1;
                clearInterval(timer);

                // Wait a bit at the end then close
                setTimeout(() => {
                    setIsClosing(true);
                    setTimeout(() => setIsVisible(false), 800);
                }, 1500);

                return prev;
            });
        }, 800);

        return () => clearInterval(timer);
    }, []);

    if (!isVisible) return null;

    const messages = [
        "Establishing secure connection...",
        "Authenticating terminal...",
        "Syncing live order queue...",
        "Verifying menu integrity...",
        "All systems set."
    ];

    return (
        <div className={cn(
            "fixed inset-0 z-[100] bg-[#0a0a0a] flex flex-col items-center justify-center transition-all duration-700 p-6",
            isClosing ? "opacity-0 translate-y-[-20px] pointer-events-none" : "opacity-100"
        )}>
            <div className="relative mb-12">
                <div className="w-24 h-24 bg-[#ff4444]/10 rounded-[32px] flex items-center justify-center border border-[#ff4444]/20 shadow-2xl">
                    <img src="/pwa-icon.png" alt="Logo" className="w-16 h-16 object-contain animate-pulse" />
                </div>
                <div className="absolute -bottom-2 -right-2 bg-green-500 rounded-full p-1.5 border-4 border-[#0a0a0a]">
                    <ShieldCheck className="w-4 h-4 text-black" />
                </div>
            </div>

            <div className="text-center space-y-4 max-w-xs w-full">
                <h2 className="text-2xl font-black text-white italic uppercase font-display tracking-tight">
                    Restoring Vault
                </h2>
                <div className="space-y-3">
                    {messages.map((msg, i) => (
                        <div key={i} className={cn(
                            "flex items-center gap-3 transition-all duration-500",
                            i === step ? "opacity-100 translate-x-0" : i < step ? "opacity-40 -translate-y-1" : "opacity-0 translate-y-2"
                        )}>
                            <div className={cn(
                                "w-5 h-5 rounded-full flex items-center justify-center transition-colors shrink-0",
                                i < step ? "bg-green-500/20 text-green-500" : i === step ? "bg-[#ff4444]/20 text-[#ff4444] animate-pulse" : "bg-[#1a1a1a]"
                            )}>
                                {i < step ? <CheckCircle2 className="w-3.5 h-3.5" /> : <RefreshCw className={cn("w-3 h-3", i === step && "animate-spin")} />}
                            </div>
                            <p className={cn(
                                "text-xs font-bold uppercase tracking-widest",
                                i === step ? "text-white" : "text-gray-600"
                            )}>
                                {msg}
                            </p>
                        </div>
                    ))}
                </div>
            </div>

            {/* Progress Bar */}
            <div className="fixed bottom-12 left-1/2 -translate-x-1/2 w-48 h-1 bg-[#1a1a1a] rounded-full overflow-hidden">
                <div
                    className="h-full bg-gradient-to-r from-[#ff4444] to-orange-500 transition-all duration-700 ease-out"
                    style={{ width: `${((step + 1) / messages.length) * 100}%` }}
                />
            </div>

            <div className="fixed bottom-6 text-[10px] text-gray-700 font-bold uppercase tracking-[0.2em]">
                Secure Continuity Protocol Active
            </div>
        </div>
    );
};

export default RecoveryOverlay;
