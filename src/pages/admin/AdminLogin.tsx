
import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { supabase } from '@/lib/supabase';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { toast } from 'sonner';
import { Flame, Lock, Loader2, ShieldCheck, AlertCircle } from 'lucide-react';
import { useFadeIn, useScaleIn } from '@/hooks/useGsapAnimations';

const AdminLogin = () => {
    const navigate = useNavigate();
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [loading, setLoading] = useState(false);
    const [isRegistering, setIsRegistering] = useState(false);

    const logoRef = useScaleIn(0.5, 0.1);
    const formRef = useFadeIn(0.6, 0.3);

    const handleAuth = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);

        try {
            if (isRegistering) {
                const { data, error } = await supabase.auth.signUp({
                    email,
                    password,
                    options: {
                        data: { full_name: 'Titanz Admin' }
                    }
                });
                if (error) throw error;
                if (data.user && !data.session) {
                    toast.info("Verification Required", { description: "Please check your email to confirm your account." });
                } else if (data.session) {
                    toast.success("Welcome Aboard", { description: "Admin account created successfully." });
                    navigate('/admin');
                }
            } else {
                const { data, error } = await supabase.auth.signInWithPassword({
                    email,
                    password
                });

                if (error) {
                    if (error.message.includes("Invalid login")) throw new Error("Incorrect credentials. If you haven't registered, please switch to Register mode.");
                    throw error;
                }

                if (data.session) {
                    toast.success('Access Granted', { description: 'Welcome back, Commander.' });
                    navigate('/admin');
                }
            }
        } catch (error: any) {
            console.error('Auth error:', error);
            toast.error('Access Denied', { description: error.message });
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen bg-[#0a0a0a] flex items-center justify-center p-4 relative overflow-hidden">
            {/* Background Ambience */}
            <div className="absolute top-0 left-0 w-full h-full overflow-hidden pointer-events-none">
                <div className="absolute top-[-20%] left-[-10%] w-[600px] h-[600px] bg-[#ff4444]/10 rounded-full blur-[100px]" />
                <div className="absolute bottom-[-20%] right-[-10%] w-[500px] h-[500px] bg-red-900/10 rounded-full blur-[100px]" />
            </div>

            <div className="w-full max-w-md relative z-10">
                <div ref={logoRef} className="text-center mb-10">
                    <div className="w-24 h-24 bg-[#1a1616] border border-white/10 rounded-3xl flex items-center justify-center mx-auto mb-6 shadow-2xl relative group">
                        <div className="absolute inset-0 bg-[#ff4444]/20 blur-xl rounded-3xl opacity-0 group-hover:opacity-100 transition-opacity duration-700" />
                        <img
                            src="/pwa-icon.png"
                            alt="Titanz"
                            className="w-14 h-14 object-contain relative z-10 drop-shadow-xl"
                        />
                    </div>
                    <h1 className="text-4xl font-black text-white italic tracking-tighter uppercase font-display mb-2">Titanz Command</h1>
                    <div className="flex items-center justify-center gap-2 text-[#ff4444]">
                        <ShieldCheck className="w-4 h-4" />
                        <span className="text-xs font-bold uppercase tracking-[0.2em]">Secure Access Terminal</span>
                    </div>
                </div>

                <div ref={formRef} className="bg-[#141212]/80 backdrop-blur-xl border border-white/10 p-8 rounded-[40px] shadow-2xl relative overflow-hidden">
                    <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-transparent via-[#ff4444] to-transparent opacity-50" />

                    <form onSubmit={handleAuth} className="space-y-6">
                        <div className="space-y-2">
                            <label className="text-[10px] font-black text-gray-500 uppercase tracking-widest ml-3">Operator ID</label>
                            <div className="relative">
                                <Input
                                    type="email"
                                    placeholder="admin@titanz.com"
                                    value={email}
                                    onChange={(e) => setEmail(e.target.value)}
                                    className="bg-[#0a0a0a] border-white/5 h-14 rounded-2xl pl-5 text-white placeholder-gray-700 font-medium focus:border-[#ff4444]/50 focus:ring-0 transition-all"
                                    required
                                />
                            </div>
                        </div>

                        <div className="space-y-2">
                            <label className="text-[10px] font-black text-gray-500 uppercase tracking-widest ml-3">Passcode</label>
                            <div className="relative">
                                <Input
                                    type="password"
                                    placeholder="••••••••••••"
                                    value={password}
                                    onChange={(e) => setPassword(e.target.value)}
                                    className="bg-[#0a0a0a] border-white/5 h-14 rounded-2xl pl-5 text-white placeholder-gray-700 font-medium focus:border-[#ff4444]/50 focus:ring-0 transition-all"
                                    required
                                />
                                <Lock className="absolute right-5 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-700" />
                            </div>
                        </div>

                        <Button
                            type="submit"
                            disabled={loading}
                            className="w-full bg-[#ff4444] hover:bg-[#d63a3a] text-white h-14 rounded-2xl font-black uppercase italic tracking-wider shadow-lg shadow-red-900/20 active:scale-[0.98] transition-all"
                        >
                            {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : (isRegistering ? 'INITIALIZE NEW ID' : 'AUTHENTICATE SYSTEM')}
                        </Button>

                        <div className="relative flex items-center justify-center mt-6">
                            <div className="absolute inset-0 flex items-center">
                                <span className="w-full border-t border-white/10" />
                            </div>
                            <div className="relative flex justify-center text-xs uppercase">
                                <span className="bg-[#141212] px-2 text-gray-500 font-bold tracking-widest">
                                    {isRegistering ? "Already have an ID?" : "New Operator?"}
                                </span>
                            </div>
                        </div>

                        <Button
                            type="button"
                            onClick={() => setIsRegistering(!isRegistering)}
                            variant="outline"
                            className="w-full h-12 rounded-2xl border-white/10 bg-white/5 hover:bg-white/10 hover:text-white text-gray-400 font-bold uppercase tracking-wider text-xs transition-all"
                        >
                            {isRegistering ? "Return to Login" : "Create Admin ID"}
                        </Button>
                    </form>

                    <div className="mt-8 text-center">
                        <div className="inline-flex items-center gap-2 px-4 py-2 bg-white/5 rounded-full">
                            <AlertCircle className="w-3 h-3 text-gray-500" />
                            <span className="text-[10px] text-gray-500 font-medium">Restricted Personnel Only</span>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default AdminLogin;
