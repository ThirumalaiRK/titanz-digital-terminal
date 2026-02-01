import { Clock, Phone } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Link } from 'react-router-dom';

interface StoreClosedBannerProps {
    onContactClick?: () => void;
}

const StoreClosedBanner = ({ onContactClick }: StoreClosedBannerProps) => {
    return (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-[#0a0a0a] scrollbar-hide">
            <div className="min-h-screen flex flex-col items-center justify-center p-6 pb-32">
                {/* Background Decor */}
                <div className="fixed inset-0 pointer-events-none overflow-hidden">
                    <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-[#ff4444]/5 rounded-full blur-[120px]" />
                    <div className="absolute bottom-[-10%] right-[-10%] w-[50%] h-[50%] bg-orange-500/5 rounded-full blur-[150px]" />
                </div>

                <div className="max-w-md w-full relative z-10">
                    {/* Branded Logo/Icon Section */}
                    <div className="flex justify-center mb-10">
                        <div className="relative group">
                            <div className="absolute -inset-4 bg-gradient-to-r from-[#ff4444] to-[#f59e0b] rounded-full blur-2xl opacity-20 group-hover:opacity-40 transition-opacity animate-pulse" />
                            <div className="relative w-28 h-28 md:w-32 md:h-32 bg-[#1a1a1a] border border-white/10 rounded-[40px] flex items-center justify-center shadow-2xl rotate-3 group-hover:rotate-0 transition-transform duration-500">
                                <img
                                    src="/pwa-icon.png"
                                    alt="Titanz"
                                    className="w-20 h-20 object-contain grayscale-[0.8] opacity-50"
                                />
                                <div className="absolute -bottom-2 -right-2 bg-[#ff4444] rounded-2xl p-2 shadow-xl border-4 border-[#0a0a0a]">
                                    <Clock className="w-5 h-5 text-white animate-pulse" />
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Main Content Card */}
                    <div className="text-center space-y-8 bg-[#151515]/80 backdrop-blur-xl rounded-[40px] p-8 md:p-10 border border-white/5 shadow-[0_32px_64px_-16px_rgba(0,0,0,0.6)]">
                        <div className="space-y-4">
                            <h1 className="text-3xl md:text-4xl font-black text-white italic uppercase tracking-tighter leading-tight">
                                We're Taking <br />
                                <span className="text-[#ff4444] drop-shadow-[0_0_15px_rgba(255,68,68,0.4)]">A Quick Break</span>
                            </h1>
                            <div className="flex items-center justify-center gap-2">
                                <span className="w-2 h-2 rounded-full bg-gray-600" />
                                <p className="text-xs font-black uppercase tracking-[0.3em] text-gray-500">
                                    Kitchen Currently Status: Offline
                                </p>
                                <span className="w-2 h-2 rounded-full bg-gray-600" />
                            </div>
                        </div>

                        <div className="space-y-4">
                            <p className="text-sm md:text-base text-gray-400 font-medium leading-relaxed">
                                Our chefs are recharging to serve you the legendary Titanz heat. We're not accepting orders right now.
                            </p>
                            <p className="text-xs text-gray-500 font-bold uppercase tracking-widest italic">
                                We'll be back sizzlin' soon.
                            </p>
                        </div>

                        {/* Info Rows */}
                        <div className="space-y-3 pt-4">
                            <div className="flex items-center gap-4 bg-black/40 p-4 rounded-2xl border border-white/5 hover:border-[#ff4444]/20 transition-colors">
                                <div className="w-10 h-10 bg-[#ff4444]/10 rounded-xl flex items-center justify-center shrink-0">
                                    <Clock className="w-5 h-5 text-[#ff4444]" />
                                </div>
                                <div className="text-left">
                                    <h3 className="text-white text-xs font-black uppercase tracking-widest">Restoring Flame</h3>
                                    <p className="text-[10px] text-gray-500 font-bold">Check back in a bit for latest specials.</p>
                                </div>
                            </div>

                            <div className="flex items-center gap-4 bg-black/40 p-4 rounded-2xl border border-white/5 hover:border-[#ff4444]/20 transition-colors">
                                <div className="w-10 h-10 bg-[#ff4444]/10 rounded-xl flex items-center justify-center shrink-0">
                                    <Phone className="w-5 h-5 text-[#ff4444]" />
                                </div>
                                <div className="text-left">
                                    <h3 className="text-white text-xs font-black uppercase tracking-widest">Support Line</h3>
                                    <p className="text-[10px] text-gray-500 font-bold">Need help with a previous order?</p>
                                </div>
                            </div>
                        </div>

                        {/* Action Area */}
                        <div className="pt-4">
                            <Link to="/loyalty">
                                <Button
                                    className="w-full h-14 bg-white hover:bg-gray-100 text-black font-black uppercase tracking-widest rounded-2xl shadow-xl transition-all hover:scale-[1.02] active:scale-98"
                                >
                                    View Loyalty Perks
                                </Button>
                            </Link>
                            <p className="mt-4 text-[10px] text-gray-600 font-bold uppercase tracking-widest leading-loose">
                                Pro Tip: Browse our gallery while you wait.
                            </p>
                        </div>
                    </div>

                    {/* Footer Branding */}
                    <div className="text-center mt-12 opacity-30">
                        <p className="text-[10px] font-black uppercase tracking-[0.5em] text-white">
                            STREET FOOD REDEFINED.
                        </p>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default StoreClosedBanner;
