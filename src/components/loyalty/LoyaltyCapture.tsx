import React, { useState, useEffect, useRef } from 'react';
import { Flame, ArrowRight, Smartphone, User, CheckCircle2, Gift, Copy } from 'lucide-react';
import { useLoyalty } from '@/hooks/useLoyalty';
import { toast } from 'sonner';
import { gsap } from 'gsap';
import { useScaleIn, useCountUp } from '@/hooks/useGsapAnimations';

interface LoyaltyCaptureProps {
    onComplete: () => void;
    earnedPoints?: number;
}

const LoyaltyCapture = ({ onComplete, earnedPoints = 10 }: LoyaltyCaptureProps) => {
    const { registerCustomer, loading, customer } = useLoyalty();
    const [step, setStep] = useState(customer ? 'success' : 'capture');
    const [phone, setPhone] = useState('');
    const [name, setName] = useState('');
    const [optIn, setOptIn] = useState(true);

    const modalRef = useRef<HTMLDivElement>(null);
    const successRef = useScaleIn(0.6, 0.2);
    const pointsCountRef = useCountUp(earnedPoints, 2, 0.8);

    useEffect(() => {
        if (modalRef.current) {
            gsap.fromTo(modalRef.current,
                { scale: 0.8, opacity: 0, y: 50 },
                { scale: 1, opacity: 1, y: 0, duration: 0.6, ease: "back.out(1.7)" }
            );
        }
    }, [step]);

    const handleSave = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!phone || phone.length < 10) {
            toast.error('Please enter a valid mobile number');
            return;
        }

        try {
            await registerCustomer(phone, name, optIn);
            setStep('success');
            toast.success('Loyalty profile created!');
        } catch (err: any) {
            if (err.code === '23505') {
                toast.error('This number is already registered.');
            } else {
                toast.error('Failed to save profile. Please try again.');
            }
        }
    };

    const copyId = () => {
        if (customer?.titanz_id) {
            navigator.clipboard.writeText(customer.titanz_id);
            toast.success('Titanz ID copied!');
        }
    };

    return (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
            {step === 'capture' ? (
                <div
                    ref={modalRef}
                    className="bg-[#1a1616] border border-[#2a2626] rounded-[40px] p-8 max-w-sm w-full relative overflow-hidden"
                >
                    {/* Background Glow */}
                    <div className="absolute top-0 left-1/2 -translate-x-1/2 w-32 h-32 bg-[#ff4444] blur-[100px] opacity-10" />

                    {/* Icon Header */}
                    <div className="flex justify-center mb-6">
                        <div className="relative">
                            <div className="absolute inset-0 bg-red-500 blur-2xl opacity-20" />
                            <div className="bg-gradient-to-br from-[#ff4444] to-[#d63a3a] p-4 rounded-3xl relative">
                                <Flame className="w-8 h-8 text-white" />
                                <Gift className="absolute -top-1 -right-1 w-5 h-5 text-white bg-[#1a1616] rounded-full p-1 p-[2px] border-2 border-[#ff4444]" />
                            </div>
                        </div>
                    </div>

                    <h2 className="text-3xl font-black text-white text-center mb-2 tracking-tight">
                        Save Your <span className="text-[#ff4444]">Rewards</span>
                    </h2>
                    <p className="text-gray-400 text-center text-sm font-medium mb-8">
                        Earn points every time you order.<br />No password needed.
                    </p>

                    <form onSubmit={handleSave} className="space-y-4">
                        <div className="space-y-2">
                            <label className="text-[10px] font-bold text-gray-500 uppercase tracking-widest px-2">Your name (optional)</label>
                            <div className="relative">
                                <User className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-600" />
                                <input
                                    type="text"
                                    placeholder="Ex. Tony Stark"
                                    value={name}
                                    onChange={(e) => setName(e.target.value)}
                                    className="w-full bg-[#252020] border-none rounded-2xl h-14 pl-12 pr-4 text-white placeholder-gray-600 focus:ring-2 focus:ring-[#ff4444] transition-all"
                                />
                            </div>
                        </div>

                        <div className="space-y-2">
                            <label className="text-[10px] font-bold text-gray-500 uppercase tracking-widest px-2">Mobile number</label>
                            <div className="relative">
                                <Smartphone className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-600" />
                                <input
                                    type="tel"
                                    placeholder="(555) 000-0000"
                                    value={phone}
                                    onChange={(e) => setPhone(e.target.value)}
                                    className="w-full bg-[#252020] border-none rounded-2xl h-14 pl-12 pr-4 text-white placeholder-gray-600 focus:ring-2 focus:ring-[#ff4444] transition-all"
                                />
                            </div>
                        </div>

                        <div className="flex gap-3 px-1 py-2">
                            <button
                                type="button"
                                onClick={() => setOptIn(!optIn)}
                                className={`shrink-0 w-6 h-6 rounded-full border-2 flex items-center justify-center transition-all ${optIn ? 'bg-[#ff4444] border-[#ff4444]' : 'border-[#2a2626]'}`}
                            >
                                {optIn && <CheckCircle2 className="w-4 h-4 text-white" />}
                            </button>
                            <p className="text-[10px] text-gray-500 leading-relaxed font-medium">
                                Text me order updates & receipt. I agree to receive recurring automated marketing text messages at the phone number provided.
                            </p>
                        </div>

                        <button
                            type="submit"
                            disabled={loading}
                            className="w-full bg-gradient-to-r from-[#ff4444] to-[#f53d3d] text-white py-5 rounded-3xl font-black text-lg shadow-xl shadow-red-900/40 flex items-center justify-center gap-2 hover:scale-[1.02] active:scale-95 transition-all disabled:opacity-50"
                        >
                            {loading ? 'Processing...' : <>Save & Continue <ArrowRight className="w-5 h-5" /></>}
                        </button>
                    </form>

                    <button
                        onClick={onComplete}
                        className="w-full text-center text-gray-600 text-[11px] font-bold uppercase tracking-widest mt-6 hover:text-white transition-colors"
                    >
                        No thanks, continue without rewards
                    </button>
                </div>
            ) : (
                <div
                    ref={successRef}
                    className="bg-[#1a1616] border border-[#2a2626] rounded-[40px] p-8 max-w-sm w-full relative text-center"
                >
                    <div className="flex justify-center mb-6">
                        <div className="w-20 h-20 bg-green-500/10 rounded-full flex items-center justify-center border border-green-500/20">
                            <div className="w-14 h-14 bg-green-500 rounded-full flex items-center justify-center shadow-lg shadow-green-900/40">
                                <CheckCircle2 className="w-8 h-8 text-white" />
                            </div>
                        </div>
                    </div>

                    <h2 className="text-3xl font-black text-white mb-2 tracking-tight">Order Placed <span className="text-green-500">Successfully!</span></h2>
                    <p className="text-gray-400 text-sm font-medium mb-8 leading-relaxed">Your delicious fried chicken is being prepared. Order #8821.</p>

                    <div className="bg-[#252020] rounded-3xl p-6 border border-[#2a2626] mb-8 group hover:border-[#ff4444]/30 transition-all text-left">
                        <p className="text-[10px] font-bold text-gray-500 uppercase tracking-widest mb-3">Your Titanz Food ID</p>
                        <div className="flex items-center justify-between bg-[#1a1616] px-4 py-3 rounded-2xl border border-white/5 group-hover:bg-[#201c1c] transition-colors">
                            <code className="text-[#ff4444] font-black text-sm tracking-widest">{customer?.titanz_id}</code>
                            <button onClick={copyId} className="p-2 hover:bg-white/5 rounded-xl transition-colors">
                                <Copy className="w-4 h-4 text-gray-500" />
                            </button>
                        </div>

                        <div className="mt-6 space-y-3">
                            <div className="flex justify-between items-baseline">
                                <p className="text-xs text-gray-400 font-bold uppercase">You earned</p>
                                <p className="text-xl font-black text-[#ff9500]"><span ref={pointsCountRef}>0</span> points</p>
                            </div>

                            <div className="h-3 bg-[#1a1616] rounded-full overflow-hidden border border-white/5">
                                <div
                                    className="h-full bg-gradient-to-r from-[#ff9500] to-[#ff4444] rounded-full transition-all duration-1000"
                                    style={{ width: `${(earnedPoints / 50) * 100}%` }}
                                />
                            </div>
                            <div className="flex justify-between items-center text-[10px] font-bold text-gray-500 uppercase">
                                <span>Progress</span>
                                <span>{earnedPoints} / 50</span>
                            </div>
                        </div>

                        <div className="mt-6 flex items-center gap-3 p-3 bg-white/5 rounded-2xl">
                            <Gift className="w-4 h-4 text-[#ff4444]" />
                            <p className="text-[10px] text-gray-300 font-bold uppercase">Next free combo meal at 50 points</p>
                        </div>
                    </div>

                    <button
                        onClick={onComplete}
                        className="w-full bg-white text-black py-5 rounded-3xl font-black text-lg hover:bg-[#ff4444] hover:text-white transition-all shadow-xl shadow-black/40 flex items-center justify-center gap-2"
                    >
                        <Gift className="w-5 h-5" />
                        View My Rewards
                    </button>

                    <button
                        onClick={onComplete}
                        className="mt-6 text-gray-600 text-[11px] font-bold uppercase tracking-widest hover:text-white transition-colors"
                    >
                        Back to Home
                    </button>
                </div>
            )}
        </div>
    );
};

export default LoyaltyCapture;
